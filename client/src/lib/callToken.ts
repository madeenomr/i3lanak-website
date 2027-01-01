import { brand } from "@shared/brand.config";
import { useEffect, useState } from "react";

const KEY = `${brand.shortName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-call-token`;
const EVENT = "saved-call-token";

export function getSavedCallToken(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveCallToken(token: string | null) {
  try {
    if (token) localStorage.setItem(KEY, token);
    else localStorage.removeItem(KEY);
  } catch {
    // storage unavailable
  }
  window.dispatchEvent(new Event(EVENT));
}

/** The private status link of the visitor's latest call request, if any. */
export function useSavedCallToken() {
  const [token, setToken] = useState<string | null>(() => getSavedCallToken());
  useEffect(() => {
    const sync = () => setToken(getSavedCallToken());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return token;
}
