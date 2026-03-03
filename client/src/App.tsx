import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./lib/auth";
import NotFound from "@/pages/not-found";
import { Loader2 } from "lucide-react";

// Pages
import Home from "./pages/public/Home";
import TicketTracker from "./pages/public/TicketTracker";
import Login from "./pages/auth/Login";
import AgentInbox from "./pages/agent/Inbox";
import TicketDetail from "./pages/agent/TicketDetail";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminKb from "./pages/admin/KnowledgeBase";
import AdminCategories from "./pages/admin/Categories";
import AdminIncidents from "./pages/admin/Incidents";

function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles: string[] }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (!allowedRoles.includes(user.role)) {
    setLocation("/");
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/ticket/:code" component={TicketTracker} />
      <Route path="/login" component={Login} />

      {/* Agent Routes */}
      <Route path="/agent">
        {() => <ProtectedRoute component={AgentInbox} allowedRoles={['AGENT', 'ADMIN']} />}
      </Route>
      <Route path="/agent/ticket/:id">
        {() => <ProtectedRoute component={TicketDetail} allowedRoles={['AGENT', 'ADMIN']} />}
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/dashboard">
        {() => <ProtectedRoute component={AdminDashboard} allowedRoles={['ADMIN']} />}
      </Route>
      <Route path="/admin/kb">
        {() => <ProtectedRoute component={AdminKb} allowedRoles={['ADMIN']} />}
      </Route>
      <Route path="/admin/categories">
        {() => <ProtectedRoute component={AdminCategories} allowedRoles={['ADMIN']} />}
      </Route>
      <Route path="/admin/incidents">
        {() => <ProtectedRoute component={AdminIncidents} allowedRoles={['ADMIN']} />}
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
