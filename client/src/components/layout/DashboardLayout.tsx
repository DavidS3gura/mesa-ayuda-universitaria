import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@/hooks/use-auth-mutations";
import { 
  Inbox, LayoutDashboard, Book, FolderTree, AlertOctagon, 
  LogOut, UserCircle, Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user } = useAuth();
  const logout = useLogout();

  const isAgent = user?.role === "AGENT" || user?.role === "ADMIN";
  const isAdmin = user?.role === "ADMIN";

  const navItems = [
    { href: "/agent", label: "Bandeja de Entrada", icon: Inbox, show: isAgent },
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, show: isAdmin },
    { href: "/admin/kb", label: "Base de Conocimiento", icon: Book, show: isAdmin },
    { href: "/admin/categories", label: "Categorías", icon: FolderTree, show: isAdmin },
    { href: "/admin/incidents", label: "Incidentes Masivos", icon: AlertOctagon, show: isAdmin },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2 text-primary font-display font-bold text-xl tracking-tight">
          UniHelp<span className="text-white">Desk</span>
        </Link>
      </div>
      <div className="flex-1 px-4 space-y-2">
        {navItems.filter(i => i.show).map(item => (
          <Link 
            key={item.href} 
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              location === item.href 
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
      </div>
      <div className="p-4 mt-auto border-t border-white/10">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="bg-primary/20 p-2 rounded-full">
            <UserCircle className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user?.name}</p>
            <p className="text-xs text-slate-400">{user?.role}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-400 hover:text-white hover:bg-white/5 gap-3 rounded-xl h-12"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          <LogOut className="h-5 w-5" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-72 bg-slate-950 text-slate-200 border-r border-slate-800">
        <NavContent />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 h-16 flex items-center px-4 justify-between sticky top-0 z-30">
          <Link href="/" className="font-display font-bold text-lg text-foreground tracking-tight">
            UniHelp<span className="text-primary">Desk</span>
          </Link>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 bg-slate-950 border-r-slate-800 text-slate-200 w-72">
              <NavContent />
            </SheetContent>
          </Sheet>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
