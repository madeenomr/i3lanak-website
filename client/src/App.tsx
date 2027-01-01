import { MotionConfig } from "framer-motion";
import { Route, Switch } from "wouter";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import AdminPage from "./pages/admin/AdminPage";
import Home from "./pages/Home";
import ProjectPage from "./pages/ProjectPage";
import RequestStatus from "./pages/RequestStatus";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/work/:slug" component={ProjectPage} />
      <Route path="/r/:token" component={RequestStatus} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <MotionConfig reducedMotion="user">
          <TooltipProvider>
            <Toaster position="top-center" />
            <Router />
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
