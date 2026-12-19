import { HeartPulse, Bone, Ribbon, Baby, HandHeart, Brain, Sparkles, Smile } from "lucide-react";

export const IMG = {
  hero: "/images/consult-family.jpg",
  atrium: "/images/hospital-atrium.jpg",
  conversation: "/images/doctor-conversation.jpg",
  recovery: "/images/recovery-family.jpg",
  arrival: "/images/arrival.jpg",
};

export const TREATMENT_META = {
  cardiac: { icon: HeartPulse, img: "conversation" },
  orthopaedics: { icon: Bone, img: "recovery" },
  oncology: { icon: Ribbon, img: "hero" },
  fertility: { icon: Baby, img: "conversation" },
  transplant: { icon: HandHeart, img: "recovery" },
  neuro: { icon: Brain, img: "hero" },
  cosmetic: { icon: Sparkles, img: "atrium" },
  dental: { icon: Smile, img: "conversation" },
};

export const TREATMENT_IDS = Object.keys(TREATMENT_META);
export const COUNTRY_KEYS = ["Bangladesh", "Nepal", "Myanmar", "Gulf Countries", "Africa", "Canada", "Australia", "USA", "Other"];
export const PAGES = ["/", "/treatments", "/hospitals", "/doctors", "/costs", "/how-it-works", "/about", "/contact", "/privacy", "/terms"];
