from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import asyncio
import os
import re
import logging
import smtplib
import ssl
from email.message import EmailMessage
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from typing import Annotated, Optional, Literal

import bcrypt
import jwt
from bson import ObjectId
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Form, File, UploadFile, Body
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
from pymongo import ASCENDING, DESCENDING, IndexModel
from pydantic import BaseModel, Field, ConfigDict, BeforeValidator, field_validator, ValidationError

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
reports_fs = AsyncIOMotorGridFSBucket(db, bucket_name="reports")
MAX_FILES = 5
MAX_FILE_BYTES = 10 * 1024 * 1024
ALLOWED_TYPES = {".pdf": "application/pdf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"}
JWT_ALGORITHM = "HS256"
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

INDEXES: dict[str, list[IndexModel]] = {
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier")],
    "enquiries": [
        IndexModel([("created_at", DESCENDING)], name="created_desc"),
        IndexModel([("status", ASCENDING)], name="status"),
    ],
    "directory": [IndexModel([("kind", ASCENDING), ("order", ASCENDING)], name="kind_order")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="ignore")
    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude={"id"})
        data.pop("_id", None)
        return data


STATUSES = ("new", "contacted", "plan_sent", "visa", "completed", "closed")
Status = Literal["new", "contacted", "plan_sent", "visa", "completed", "closed"]


class Enquiry(BaseDocument):
    name: str
    country: str
    whatsapp: str
    email: str = ""
    treatment: str
    message: str = ""
    has_reports: bool = False
    source_page: str = ""
    lang: str = "en"
    consent: bool = False
    files: list[dict] = Field(default_factory=list)
    email_status: str = ""
    status: Status = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class EnquiryIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    country: str = Field(min_length=2, max_length=80)
    whatsapp: str = Field(min_length=6, max_length=30)
    email: str = Field(default="", max_length=160)
    treatment: str = Field(min_length=2, max_length=120)
    message: str = Field(default="", max_length=3000)
    has_reports: bool = False
    source_page: str = Field(default="", max_length=200)
    lang: Literal["en", "ar"] = "en"
    consent: bool
    website: str = ""  # honeypot

    @field_validator("whatsapp")
    @classmethod
    def phone_ok(cls, v):
        if not re.fullmatch(r"[+\d][\d\s\-()]{5,29}", v.strip()):
            raise ValueError("Please enter a valid phone / WhatsApp number")
        return v.strip()

    @field_validator("email")
    @classmethod
    def email_ok(cls, v):
        v = v.strip().lower()
        if v and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", v):
            raise ValueError("Please enter a valid email")
        return v


# ---------------------------------------------------------------------------
# Directory: partner hospitals, doctors and treatment costs shown on the site.
# Public GET returns published entries only; changes need the admin login.
# ---------------------------------------------------------------------------
TreatmentId = Literal["cardiac", "orthopaedics", "oncology", "fertility", "transplant", "neuro", "cosmetic", "dental"]
DirectoryKind = Literal["hospitals", "doctors", "costs"]
IMAGE_RE = re.compile(r"https://[^\s\"'<>]{1,392}|/(?!/)[^\s\"'<>]{0,399}")


class Localized(BaseModel):
    model_config = ConfigDict(extra="ignore")
    en: str = Field(default="", max_length=800)
    ar: str = Field(default="", max_length=800)


class DirectoryBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    published: bool = True
    order: int = Field(default=0, ge=0, le=10000)


def _image(v: str) -> str:
    v = (v or "").strip()
    if v and not IMAGE_RE.fullmatch(v):
        raise ValueError("Image must be an https:// link or a path starting with /")
    return v


class HospitalIn(DirectoryBase):
    name: str = Field(min_length=2, max_length=160)
    city: str = Field(default="", max_length=80)
    accreditation: list[Annotated[str, Field(max_length=40)]] = Field(default_factory=list, max_length=6)
    beds: str = Field(default="", max_length=20)
    since: str = Field(default="", max_length=20)
    specialities: list[TreatmentId] = Field(default_factory=list, max_length=8)
    logo: str = Field(default="", max_length=400)
    about: Localized = Field(default_factory=Localized)

    @field_validator("logo")
    @classmethod
    def logo_ok(cls, v: str) -> str:
        return _image(v)


class DoctorIn(DirectoryBase):
    name: str = Field(min_length=2, max_length=120)
    title: Localized = Field(default_factory=Localized)
    speciality: TreatmentId
    hospitalId: str = Field(default="", max_length=60)
    experience: str = Field(default="", max_length=20)
    qualifications: str = Field(default="", max_length=200)
    languages: str = Field(default="", max_length=120)
    photo: str = Field(default="", max_length=400)

    @field_validator("photo")
    @classmethod
    def photo_ok(cls, v: str) -> str:
        return _image(v)


class CostIn(DirectoryBase):
    treatment: TreatmentId
    procedure: Localized
    priceFromUsd: str = Field(default="", max_length=20)
    stayIndia: str = Field(default="", max_length=20)
    stayHospital: str = Field(default="", max_length=20)

    @field_validator("procedure")
    @classmethod
    def procedure_named(cls, v: Localized):
        if not v.en.strip():
            raise ValueError("Give the procedure an English name")
        return v


DIRECTORY_MODELS: dict[str, type[DirectoryBase]] = {"hospitals": HospitalIn, "doctors": DoctorIn, "costs": CostIn}


class StatusIn(BaseModel):
    status: Status


class LoginIn(BaseModel):
    email: str
    password: str


def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode(), h.encode())


def make_token(user_id: str, email: str, kind: str, delta: timedelta) -> str:
    payload = {"sub": user_id, "email": email, "type": kind, "exp": datetime.now(timezone.utc) + delta}
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, user_id: str, email: str):
    response.set_cookie("access_token", make_token(user_id, email, "access", timedelta(minutes=60)),
                        httponly=True, secure=True, samesite="none", max_age=3600, path="/")
    response.set_cookie("refresh_token", make_token(user_id, email, "refresh", timedelta(days=7)),
                        httponly=True, secure=True, samesite="none", max_age=604800, path="/")


def public_user(u: dict) -> dict:
    return {"id": str(u["_id"]), "email": u["email"], "name": u.get("name", ""), "role": u.get("role", "")}


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    auth = request.headers.get("Authorization", "")
    if not token and auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    if payload.get("type") != "access":
        raise HTTPException(401, "Invalid token type")
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
    if not user or user.get("role") != "admin":
        raise HTTPException(401, "User not found")
    return public_user(user)


def send_enquiry_email(enq: "Enquiry", attachments: list) -> str:
    host, to = os.environ.get("SMTP_HOST"), os.environ.get("ENQUIRY_TO")
    if not host or not to:
        logger.warning("SMTP not configured; enquiry saved without email")
        return "not_configured"
    msg = EmailMessage()
    msg["Subject"] = f"New patient enquiry: {enq.name} ({enq.country}) - {enq.treatment}"
    msg["From"] = os.environ.get("SMTP_FROM") or os.environ.get("SMTP_USER")
    msg["To"] = to
    if enq.email:
        msg["Reply-To"] = enq.email
    lines = [f"{k}: {v}" for k, v in [("Name", enq.name), ("Country", enq.country), ("WhatsApp / phone", enq.whatsapp),
             ("Email", enq.email or "-"), ("Treatment", enq.treatment), ("Language", enq.lang), ("Page", enq.source_page),
             ("Consent to share with chosen hospitals", "Yes"), ("Attachments", len(attachments)), ("Received", enq.created_at)]]
    msg.set_content("\n".join(lines) + f"\n\nMessage:\n{enq.message or '-'}\n")
    for fname, ctype, data in attachments:
        maintype, subtype = ctype.split("/")
        msg.add_attachment(data, maintype=maintype, subtype=subtype, filename=fname)
    port = int(os.environ.get("SMTP_PORT") or 587)
    try:
        if os.environ.get("SMTP_SECURITY", "starttls") == "ssl":
            server = smtplib.SMTP_SSL(host, port, context=ssl.create_default_context(), timeout=20)
        else:
            server = smtplib.SMTP(host, port, timeout=20)
            if os.environ.get("SMTP_SECURITY", "starttls") != "none":
                server.starttls(context=ssl.create_default_context())
        with server:
            if os.environ.get("SMTP_USER"):
                server.login(os.environ["SMTP_USER"], os.environ.get("SMTP_PASSWORD", ""))
            server.send_message(msg)
        return "sent"
    except Exception as exc:
        logger.error("Enquiry email failed: %s", exc)
        return "failed"


app = FastAPI()
api = APIRouter(prefix="/api")


@api.get("/")
async def root():
    return {"message": "HealthCoCare API"}


@api.post("/auth/login")
async def login(body: LoginIn, request: Request, response: Response):
    email = body.email.strip().lower()
    ident = f"{request.client.host if request.client else 'x'}:{email}"
    att = await db.login_attempts.find_one({"identifier": ident})
    now = datetime.now(timezone.utc)
    if att and att.get("count", 0) >= 5 and att.get("locked_until") and datetime.fromisoformat(att["locked_until"]) > now:
        raise HTTPException(429, "Too many attempts. Try again in 15 minutes.")
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        count = (att.get("count", 0) if att else 0) + 1
        upd = {"count": count}
        if count >= 5:
            upd["locked_until"] = (now + timedelta(minutes=15)).isoformat()
        await db.login_attempts.update_one({"identifier": ident}, {"$set": upd}, upsert=True)
        raise HTTPException(401, "Invalid email or password")
    await db.login_attempts.delete_many({"identifier": ident})
    set_auth_cookies(response, str(user["_id"]), email)
    return public_user(user)


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/", secure=True, samesite="none")
    response.delete_cookie("refresh_token", path="/", secure=True, samesite="none")
    return {"ok": True}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


@api.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(401, "No refresh token")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid refresh token")
    if payload.get("type") != "refresh":
        raise HTTPException(401, "Invalid token type")
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
    if not user:
        raise HTTPException(401, "User not found")
    set_auth_cookies(response, str(user["_id"]), user["email"])
    return public_user(user)


@api.post("/enquiries", status_code=201)
async def create_enquiry(
    name: str = Form(...), country: str = Form(...), whatsapp: str = Form(...), treatment: str = Form(...),
    email: str = Form(""), message: str = Form(""), source_page: str = Form(""), lang: str = Form("en"),
    consent: str = Form(""), website: str = Form(""), files: list[UploadFile] = File(default=[]),
):
    try:
        body = EnquiryIn(name=name, country=country, whatsapp=whatsapp, treatment=treatment, email=email, message=message,
                         source_page=source_page, lang=lang if lang in ("en", "ar") else "en", consent=consent == "true", website=website)
    except ValidationError as exc:
        raise HTTPException(422, [{"msg": e["msg"], "loc": e["loc"]} for e in exc.errors()])
    if body.website:
        return {"ok": True}
    if not body.consent:
        raise HTTPException(422, "Consent is required to send your enquiry.")
    files = [f for f in files if f.filename]
    if len(files) > MAX_FILES:
        raise HTTPException(422, f"You can attach up to {MAX_FILES} files.")
    payloads = []
    for f in files:
        ext = os.path.splitext(f.filename.lower())[1]
        if ext not in ALLOWED_TYPES:
            raise HTTPException(422, "Only PDF, JPG and PNG files are allowed.")
        data = await f.read(MAX_FILE_BYTES + 1)
        if len(data) > MAX_FILE_BYTES:
            raise HTTPException(422, "Each file must be 10 MB or smaller.")
        payloads.append((os.path.basename(f.filename)[:150], ALLOWED_TYPES[ext], data))
    meta = []
    for fname, ctype, data in payloads:
        fid = await reports_fs.upload_from_stream(fname, data, metadata={"content_type": ctype})
        meta.append({"id": str(fid), "filename": fname, "size": len(data), "content_type": ctype})
    enq = Enquiry(**body.model_dump(exclude={"website", "has_reports"}), has_reports=bool(meta), files=meta)
    res = await db.enquiries.insert_one(enq.to_mongo())
    status = await asyncio.to_thread(send_enquiry_email, enq, payloads)
    await db.enquiries.update_one({"_id": res.inserted_id}, {"$set": {"email_status": status}})
    return {"ok": True, "id": str(res.inserted_id), "email": status}


@api.get("/enquiries/{enq_id}/files/{file_id}")
async def download_report(enq_id: str, file_id: str, _: dict = Depends(get_current_user)):
    if not (ObjectId.is_valid(enq_id) and ObjectId.is_valid(file_id)):
        raise HTTPException(404, "Not found")
    doc = await db.enquiries.find_one({"_id": ObjectId(enq_id), "files.id": file_id})
    if not doc:
        raise HTTPException(404, "Not found")
    info = next(f for f in doc["files"] if f["id"] == file_id)
    stream = await reports_fs.open_download_stream(ObjectId(file_id))
    data = await stream.read()
    return Response(content=data, media_type=info["content_type"],
                    headers={"Content-Disposition": f'attachment; filename="{info["filename"]}"'})


@api.get("/enquiries")
async def list_enquiries(_: dict = Depends(get_current_user)):
    docs = await db.enquiries.find({}).sort("created_at", -1).to_list(2000)
    items = [Enquiry.from_mongo(d).model_dump() for d in docs]
    stats = {s: sum(1 for i in items if i["status"] == s) for s in STATUSES}
    return {"items": items, "total": len(items), "stats": stats}


@api.patch("/enquiries/{enq_id}")
async def update_enquiry(enq_id: str, body: StatusIn, _: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(enq_id):
        raise HTTPException(404, "Not found")
    doc = await db.enquiries.find_one_and_update({"_id": ObjectId(enq_id)}, {"$set": {"status": body.status}}, return_document=True)
    if not doc:
        raise HTTPException(404, "Not found")
    return Enquiry.from_mongo(doc).model_dump()


def directory_out(doc: dict) -> dict:
    out = {k: v for k, v in doc.items() if k not in ("_id", "kind")}
    out["id"] = str(doc["_id"])
    return out


def directory_body(kind: str, body: dict) -> dict:
    try:
        return DIRECTORY_MODELS[kind].model_validate(body).model_dump()
    except ValidationError as exc:
        raise HTTPException(422, [{"msg": e["msg"], "loc": e["loc"]} for e in exc.errors()])


@api.get("/directory/{kind}")
async def list_directory(kind: DirectoryKind):
    docs = await db.directory.find({"kind": kind, "published": True}).sort([("order", 1), ("_id", 1)]).to_list(1000)
    return [directory_out(d) for d in docs]


@api.get("/admin/directory/{kind}")
async def admin_list_directory(kind: DirectoryKind, _: dict = Depends(get_current_user)):
    docs = await db.directory.find({"kind": kind}).sort([("order", 1), ("_id", 1)]).to_list(1000)
    return [directory_out(d) for d in docs]


@api.post("/directory/{kind}", status_code=201)
async def create_directory_item(kind: DirectoryKind, body: dict = Body(...), _: dict = Depends(get_current_user)):
    data = directory_body(kind, body)
    now = datetime.now(timezone.utc).isoformat()
    res = await db.directory.insert_one({**data, "kind": kind, "created_at": now, "updated_at": now})
    return directory_out(await db.directory.find_one({"_id": res.inserted_id}))


@api.put("/directory/{kind}/{item_id}")
async def update_directory_item(kind: DirectoryKind, item_id: str, body: dict = Body(...), _: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(item_id):
        raise HTTPException(404, "Not found")
    data = directory_body(kind, body)
    doc = await db.directory.find_one_and_update(
        {"_id": ObjectId(item_id), "kind": kind},
        {"$set": {**data, "updated_at": datetime.now(timezone.utc).isoformat()}},
        return_document=True,
    )
    if not doc:
        raise HTTPException(404, "Not found")
    return directory_out(doc)


@api.delete("/directory/{kind}/{item_id}")
async def delete_directory_item(kind: DirectoryKind, item_id: str, _: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(item_id):
        raise HTTPException(404, "Not found")
    res = await db.directory.delete_one({"_id": ObjectId(item_id), "kind": kind})
    if res.deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ['CORS_ORIGINS'].split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


async def seed_admin():
    email = os.environ["ADMIN_EMAIL"].lower()
    if await db.users.find_one({"email": email}) is None:
        await db.users.insert_one({"email": email, "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]),
                                   "name": "Admin", "role": "admin", "created_at": datetime.now(timezone.utc).isoformat()})


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_admin()


@app.on_event("shutdown")
async def shutdown():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
