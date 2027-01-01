import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// GitHub Pages returns 404.html for nested SPA routes. Restore the requested route
// before the router starts so /admin and /product/:slug work on a direct visit.
try {
  const pending = sessionStorage.getItem("i3lanak-spa-path");
  if (pending) {
    sessionStorage.removeItem("i3lanak-spa-path");
    const base = import.meta.env.BASE_URL || "/";
    const route = pending.startsWith("/") ? pending : `/${pending}`;
    window.history.replaceState(null, "", `${base.replace(/\/$/, "")}${route}`);
  }
} catch {
  // If storage is unavailable, the home page still works; links remain usable.
}

createRoot(document.getElementById("root")!).render(<App />);
