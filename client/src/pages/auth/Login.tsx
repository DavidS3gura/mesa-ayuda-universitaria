import { useState } from "react";
import { useLogin } from "@/hooks/use-auth-mutations";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { BookOpen, Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const loginMutation = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2850')] bg-cover bg-center opacity-5"></div>
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8 hover:opacity-80">
          <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-2xl text-slate-900 tracking-tight">UniHelp<span className="text-primary">Desk</span></span>
        </Link>
        
        <Card className="border-0 shadow-2xl shadow-black/5 rounded-2xl overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-primary to-blue-400"></div>
          <CardHeader className="space-y-1 text-center pt-8 pb-6">
            <CardTitle className="text-2xl font-display font-bold">Acceso a Portal</CardTitle>
            <CardDescription className="text-base">
              Ingresa tus credenciales de agente o administrador
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Correo Institucional</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="nombre@universidad.edu"
                  className="py-6"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input 
                  id="password" 
                  type="password" 
                  className="py-6"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required 
                />
              </div>
            </CardContent>
            <CardFooter className="pt-2 pb-8 px-6">
              <Button type="submit" className="w-full py-6 text-lg rounded-xl" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                {loginMutation.isPending ? "Iniciando sesión..." : "Iniciar Sesión"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
