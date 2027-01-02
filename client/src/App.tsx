import { useEffect } from "react";
import { Route, Router, Switch } from "wouter";
import Home from "@/pages/Home";
import ProductDetail from "@/pages/ProductDetail";
import AdminPage from "@/pages/admin/AdminPage";
import NotFound from "@/pages/NotFound";

const routerBase = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

export default function App() {
  useEffect(() => {
    const prerenderedContent = document.getElementById("seo-prerender");
    if (prerenderedContent) prerenderedContent.hidden = true;
  }, []);

  return (
    <Router base={routerBase}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/product/:slug" component={ProductDetail} />
        <Route path="/admin" component={AdminPage} />
        <Route component={NotFound} />
      </Switch>
    </Router>
  );
}
