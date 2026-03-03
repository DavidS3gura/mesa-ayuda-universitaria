import { useState } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useAssist, useCreateTicket } from "@/hooks/use-public";
import { useCategories } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Search, Sparkles, CheckCircle2, XCircle, ArrowRight, BookOpen, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [issue, setIssue] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"idle" | "loading" | "suggestions" | "ticket_form">("idle");
  
  const [, setLocation] = useLocation();
  const assistMutation = useAssist();
  const createTicketMutation = useCreateTicket();
  const { data: categories } = useCategories();

  const handleSearch = async () => {
    if (!issue.trim()) return;
    setStep("loading");
    try {
      await assistMutation.mutateAsync({ issue });
      setStep("suggestions");
    } catch (e) {
      setStep("ticket_form");
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !issue) return;
    
    try {
      const catId = assistMutation.data?.classification?.categoryId;
      const ticket = await createTicketMutation.mutateAsync({
        issue,
        requesterName: name,
        requesterEmail: email,
        categoryId: catId ? parseInt(catId) : undefined
      });
      setLocation(`/ticket/${ticket.publicCode}`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <PublicLayout>
      <div className="relative overflow-hidden bg-slate-950 pb-32 pt-20 sm:pt-32 border-b border-slate-800">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=2850')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl sm:text-6xl font-display font-bold text-white tracking-tight mb-6 animate-fade-in">
            ¿Cómo podemos ayudarte hoy?
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl mx-auto animate-fade-in" style={{animationDelay: '100ms'}}>
            Describe tu problema o pregunta. Nuestro asistente de IA buscará la mejor solución o te conectará con un agente.
          </p>
          
          <div className="relative max-w-3xl mx-auto bg-white p-2 rounded-2xl shadow-2xl shadow-black/20 animate-slide-up" style={{animationDelay: '200ms'}}>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  className="w-full pl-12 py-6 text-lg border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none placeholder:text-slate-400"
                  placeholder="Ej: No puedo acceder a mi correo institucional..."
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  disabled={step === "loading"}
                />
              </div>
              <Button 
                onClick={handleSearch} 
                disabled={!issue.trim() || step === "loading"}
                className="h-auto px-8 rounded-xl font-medium bg-primary hover:bg-primary/90 text-primary-foreground transition-all"
              >
                {step === "loading" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5 mr-2" />}
                {step === "loading" ? "Analizando..." : "Buscar solución"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-16 relative z-10 pb-20">
        {step === "suggestions" && assistMutation.data && (
          <div className="space-y-6 animate-fade-in">
            <Card className="border-none shadow-xl shadow-black/5 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 border-b border-indigo-100">
                <div className="flex items-center gap-3 text-indigo-700 font-medium mb-2">
                  <Sparkles className="h-5 w-5" />
                  <span>Sugerencia de Inteligencia Artificial</span>
                </div>
                <div className="text-lg text-slate-800 font-medium">
                  <div className="text-base prose prose-sm max-w-none">
                    <ReactMarkdown>{assistMutation.data.suggestedAnswer}</ReactMarkdown>
                  </div>
                </div>
              </div>
              
              {assistMutation.data.articles && assistMutation.data.articles.length > 0 && (
                <div className="p-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Artículos Relacionados</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {assistMutation.data.articles.map(article => (
                      <div key={article.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:shadow-md transition-all cursor-pointer group">
                        <div className="flex items-start gap-3">
                          <BookOpen className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-slate-900 group-hover:text-primary transition-colors">{article.title}</h4>
                            <p className="text-sm text-slate-500 mt-1 line-clamp-2">{article.contentMd.substring(0, 100)}...</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-slate-600 font-medium">¿Esto resolvió tu problema?</p>
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button 
                    variant="outline" 
                    className="flex-1 sm:flex-none border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800"
                    onClick={() => {
                      setIssue("");
                      setStep("idle");
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" /> Sí, gracias
                  </Button>
                  <Button 
                    variant="default"
                    className="flex-1 sm:flex-none"
                    onClick={() => setStep("ticket_form")}
                  >
                    <XCircle className="h-4 w-4 mr-2" /> No, crear ticket
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {step === "ticket_form" && (
          <Card className="border-none shadow-xl shadow-black/5 animate-slide-up">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-2xl">Crear un Ticket de Soporte</CardTitle>
              <CardDescription>
                Nuestros agentes revisarán tu caso y te contactarán pronto.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleCreateTicket}>
              <CardContent className="space-y-6 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="issue">Descripción del problema</Label>
                  <Textarea 
                    id="issue"
                    className="min-h-[120px] resize-none text-base p-4"
                    value={issue}
                    onChange={e => setIssue(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre completo</Label>
                    <Input 
                      id="name" 
                      className="py-6"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Correo electrónico</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      className="py-6"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required 
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50 border-t border-slate-100 rounded-b-xl py-6 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setStep("idle")}>Cancelar</Button>
                <Button type="submit" disabled={createTicketMutation.isPending} className="px-8">
                  {createTicketMutation.isPending ? "Creando..." : "Enviar Ticket"}
                  {!createTicketMutation.isPending && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}

        {step === "idle" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
            <Card className="bg-white/50 border-slate-200 hover:shadow-lg transition-all hover:-translate-y-1">
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Base de Conocimiento</h3>
                <p className="text-sm text-slate-500">Encuentra guías y tutoriales para resolver problemas comunes.</p>
              </CardContent>
            </Card>
            <Card className="bg-white/50 border-slate-200 hover:shadow-lg transition-all hover:-translate-y-1">
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Resolución con IA</h3>
                <p className="text-sm text-slate-500">Nuestro asistente virtual disponible 24/7 para respuestas inmediatas.</p>
              </CardContent>
            </Card>
            <Card className="bg-white/50 border-slate-200 hover:shadow-lg transition-all hover:-translate-y-1">
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                  <Search className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Seguimiento</h3>
                <p className="text-sm text-slate-500">Revisa el estado de tus tickets existentes fácilmente.</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
