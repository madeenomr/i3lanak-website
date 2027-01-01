import { useEffect, useState } from "react";
import { saveCallToken, useSavedCallToken } from "@/lib/callToken";
import { trpc } from "@/lib/trpc";

export function useMediaQuery(query: string) {
  const get = () => (typeof window !== "undefined" ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/** The visitor's own open call request (from the token saved on this device). */
export function useMyCall() {
  const token = useSavedCallToken();
  const q = trpc.calls.status.useQuery({ token: token ?? "" }, { enabled: Boolean(token), staleTime: 15_000 });
  const call = q.data;
  const open = call && (call.status === "requested" || call.status === "confirmed");
  useEffect(() => {
    if (!token || q.isLoading || q.isError) return;
    if (!call || !open) saveCallToken(null);
  }, [token, call, open, q.isLoading, q.isError]);
  return { token, call: open ? call : null };
}
