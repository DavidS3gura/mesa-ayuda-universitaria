import { ReactNode } from "react";
import { Link } from "wouter";
import { BookOpen, AlertTriangle } from "lucide-react";
import { useIncidents } from "@/hooks/use-admin";

export function PublicLayout({ children }: { children: ReactNode }) {
  const { data: incidents } = useIncidents();
  const activeIncidents = incidents?.filter(i => i.active) || [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {activeIncidents.length > 0 && (
        <div className="bg-destructive text-destructive-foreground px-4 py-3 text-sm font-medium flex items-center justify-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          <span>Estamos presentando intermitencias en algunos servicios. Nuestro equipo está trabajando en ello.</span>
        </div>
      )}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
            <div className="bg-primary/10 p-2 rounded-lg">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="font-display font-bold text-lg text-foreground tracking-tight">UniHelp<span className="text-primary">Desk</span></span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-slate-600 hover:text-primary transition-colors">
              Centro de Ayuda
            </Link>
            <Link href="/login" className="text-sm font-medium text-primary bg-primary/10 px-4 py-2 rounded-full hover:bg-primary/20 transition-colors">
              Acceso Agentes
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
      <footer className="bg-white border-t border-slate-200 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} Universidad Help Desk. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}
