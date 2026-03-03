import { useState } from "react";
import { useParams } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useTicketByCode, useAddPublicMessage } from "@/hooks/use-public";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { Loader2, Send, Clock, User, ShieldAlert } from "lucide-react";

export default function TicketTracker() {
  const { code } = useParams();
  const { data, isLoading, error } = useTicketByCode(code || "");
  const addMessage = useAddPublicMessage(code || "");
  const [message, setMessage] = useState("");

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    await addMessage.mutateAsync({ body: message });
    setMessage("");
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'OPEN': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'IN_PROGRESS': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'RESOLVED': return 'bg-green-100 text-green-800 border-green-200';
      case 'ESCALATED': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  if (isLoading) return (
    <PublicLayout>
      <div className="flex justify-center items-center h-96"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    </PublicLayout>
  );

  if (error || !data) return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto mt-20 text-center">
        <ShieldAlert className="h-16 w-16 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold">Ticket no encontrado</h2>
        <p className="text-slate-500 mt-2">El código proporcionado no es válido o el ticket ya no existe.</p>
      </div>
    </PublicLayout>
  );

  const { ticket, messages } = data;

  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Main Chat Area */}
          <div className="flex-1 space-y-6">
            <h1 className="text-3xl font-display font-bold tracking-tight">Seguimiento de Ticket</h1>
            
            <div className="space-y-6">
              {messages.map((msg) => (
                <Card key={msg.id} className={`border-none shadow-sm ${msg.senderType === 'PUBLIC' ? 'bg-primary/5 ml-8' : 'bg-white mr-8'}`}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center ${msg.senderType === 'PUBLIC' ? 'bg-primary/20 text-primary' : 'bg-slate-100 text-slate-600'}`}>
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{msg.senderType === 'PUBLIC' ? ticket.requesterName : 'Agente de Soporte'}</p>
                        <p className="text-xs text-slate-400">{format(new Date(msg.createdAt!), 'PP p')}</p>
                      </div>
                    </div>
                    <p className="text-slate-700 whitespace-pre-wrap">{msg.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {ticket.status !== 'RESOLVED' && (
              <Card className="shadow-md border-slate-200">
                <CardContent className="p-4">
                  <Textarea 
                    placeholder="Escribe un mensaje al soporte..." 
                    className="min-h-[100px] border-slate-200 resize-none mb-3"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button 
                      onClick={handleSendMessage} 
                      disabled={!message.trim() || addMessage.isPending}
                    >
                      {addMessage.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                      Enviar Respuesta
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {ticket.status === 'RESOLVED' && (
              <div className="bg-green-50 text-green-800 p-4 rounded-xl border border-green-200 text-center font-medium">
                Este ticket ha sido marcado como resuelto. Si el problema persiste, por favor crea un nuevo ticket.
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-full md:w-80 space-y-6">
            <Card className="shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Detalles del Ticket</CardTitle>
                <CardDescription className="font-mono text-xs">#{ticket.publicCode}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-slate-500 mb-1">Estado</p>
                  <Badge variant="outline" className={getStatusColor(ticket.status)}>
                    {ticket.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Fecha de Creación</p>
                  <div className="flex items-center text-slate-700 font-medium">
                    <Clock className="h-4 w-4 mr-2 text-slate-400" />
                    {format(new Date(ticket.createdAt!), 'PP')}
                  </div>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Solicitante</p>
                  <p className="text-slate-700 font-medium">{ticket.requesterName}</p>
                  <p className="text-slate-500">{ticket.requesterEmail}</p>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </PublicLayout>
  );
}
