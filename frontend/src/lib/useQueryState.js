import { useSearchParams } from "react-router-dom";

// Keeps filter values in the address (e.g. /hospitals?city=Delhi), so filtered lists can be shared and linked to.
export function useQueryState(keys) {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(keys.map((k) => [k, params.get(k) || ""]));
  const set = (k) => (v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };
  const clear = () => {
    const next = new URLSearchParams(params);
    keys.forEach((k) => next.delete(k));
    setParams(next, { replace: true });
  };
  const active = keys.some((k) => values[k]);
  return { values, set, clear, active };
}
