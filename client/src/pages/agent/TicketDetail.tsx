import { useState } from "react";
import { useParams } from "wouter";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTicket, useUpdateTicket, useAddAgentMessage } from "@/hooks/use-agent";
import { useAuth } from "@/lib/auth";
import { useCategories } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { Loader2, Send, Bot, ShieldAlert, User, ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function TicketDetail() {
  const { id } = useParams();
  const ticketId = parseInt(id || "0");
  const { user } = useAuth();
  
  const { data, isLoading } = useTicket(ticketId);
  const updateTicket = useUpdateTicket(ticketId);
  const addMessage = useAddAgentMessage(ticketId);
  const { data: categories } = useCategories();

  const [message, setMessage] = useState("");
  const [isInternal, setIsInternal] = useState(false);

  if (isLoading || !data) return (
    <DashboardLayout>
      <div className="flex justify-center items-center h-96"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    </DashboardLayout>
  );

  const { ticket, messages } = data;

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    await addMessage.mutateAsync({ body: message, internalNote: isInternal });
    setMessage("");
    setIsInternal(false);
  };

  const handleStatusChange = (status: string) => updateTicket.mutate({ status });
  const handlePriorityChange = (priority: string) => updateTicket.mutate({ priority });
  const handleCategoryChange = (categoryId: string) => updateTicket.mutate({ categoryId: parseInt(categoryId) });
  const handleAssignToMe = () => {
    if (user) updateTicket.mutate({ assignedToUserId: user.id });
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <Link href="/agent" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary transition-colors">
          <ChevronLeft className="h-4 w-4 mr-1" /> Volver a la Bandeja
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Content: Messages */}
        <div className="flex-1 space-y-6">
          <Card className="border-none shadow-sm">
            <div className="p-6 border-b border-slate-100 bg-white rounded-t-xl flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">{ticket.summaryAi || "Ticket sin resumen"}</h1>
                <p className="text-slate-500 flex items-center gap-2">
                  <span>De: <strong>{ticket.requesterName}</strong> ({ticket.requesterEmail})</span>
                  <span>•</span>
                  <span>{format(new Date(ticket.createdAt!), 'PP p')}</span>
                </p>
              </div>
              <Badge variant="outline" className="font-mono bg-slate-50">#{ticket.publicCode}</Badge>
            </div>
            
            {ticket.classificationAiJson && (
              <div className="bg-indigo-50/50 p-4 border-b border-indigo-100 flex items-start gap-3">
                <Bot className="h-5 w-5 text-indigo-600 mt-0.5" />
                <div className="text-sm text-indigo-900">
                  <p className="font-semibold mb-1">Análisis de IA:</p>
                  <pre className="whitespace-pre-wrap font-sans text-indigo-800">
                    {JSON.stringify(ticket.classificationAiJson, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            <div className="p-6 bg-slate-50/50 space-y-6">
              {messages.map((msg) => {
                const isInternal = msg.internalNote;
                const isSystem = msg.senderType === 'SYSTEM';
                const isPublic = msg.senderType === 'PUBLIC';

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center my-4">
                      <span className="text-xs font-medium px-3 py-1 bg-slate-200 text-slate-600 rounded-full">
                        {msg.body}
                      </span>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className={`flex gap-4 ${isPublic ? 'flex-row' : 'flex-row-reverse'}`}>
                    <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center mt-1 ${
                      isPublic ? 'bg-blue-100 text-blue-700' : 'bg-primary text-primary-foreground'
                    }`}>
                      <User className="h-4 w-4" />
                    </div>
                    <div className={`max-w-[80%] ${isPublic ? 'text-left' : 'text-right'}`}>
                      <div className={`inline-block p-4 rounded-2xl shadow-sm text-left ${
                        isInternal ? 'bg-amber-50 border border-amber-200 text-amber-900' :
                        isPublic ? 'bg-white border border-slate-100 text-slate-800' : 
                        'bg-primary text-primary-foreground'
                      }`}>
                        {isInternal && (
                          <div className="flex items-center gap-1 text-amber-600 mb-2 text-xs font-bold uppercase tracking-wider">
                            <ShieldAlert className="h-3 w-3" /> Nota Interna
                          </div>
                        )}
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.body}</p>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{format(new Date(msg.createdAt!), 'p')}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-6 border-t border-slate-100 bg-white rounded-b-xl">
              <div className="mb-4 flex items-center gap-2">
                <Switch id="internal" checked={isInternal} onCheckedChange={setIsInternal} />
                <Label htmlFor="internal" className="cursor-pointer font-medium text-slate-600">Nota Interna (Oculta al usuario)</Label>
              </div>
              <Textarea 
                placeholder={isInternal ? "Escribe una nota interna para otros agentes..." : "Responde al usuario..."}
                className={`min-h-[120px] resize-none mb-4 ${isInternal ? 'bg-amber-50 focus-visible:ring-amber-400 border-amber-200' : ''}`}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="flex justify-between items-center">
                <p className="text-xs text-slate-500">
                  {isInternal ? "Las notas internas son amarillas y solo visibles por agentes." : "El usuario recibirá una notificación con esta respuesta."}
                </p>
                <Button 
                  onClick={handleSendMessage} 
                  disabled={!message.trim() || addMessage.isPending}
                  className={isInternal ? "bg-amber-500 hover:bg-amber-600 text-white" : ""}
                >
                  {addMessage.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                  {isInternal ? "Guardar Nota" : "Enviar Respuesta"}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar: Properties */}
        <div className="w-full lg:w-80 space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg">Propiedades</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estado</Label>
                <Select value={ticket.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPEN">Abierto</SelectItem>
                    <SelectItem value="IN_PROGRESS">En Progreso</SelectItem>
                    <SelectItem value="RESOLVED">Resuelto</SelectItem>
                    <SelectItem value="ESCALATED">Escalado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Prioridad</Label>
                <Select value={ticket.priority} onValueChange={handlePriorityChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Baja</SelectItem>
                    <SelectItem value="NORMAL">Normal</SelectItem>
                    <SelectItem value="HIGH">Alta</SelectItem>
                    <SelectItem value="URGENT">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Categoría</Label>
                <Select 
                  value={ticket.categoryId?.toString() || ""} 
                  onValueChange={handleCategoryChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sin asignar" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map(c => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Asignado a</Label>
                {ticket.assignedToUserId ? (
                  <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-700">Usuario ID: {ticket.assignedToUserId}</span>
                  </div>
                ) : (
                  <Button variant="outline" className="w-full text-primary border-primary/20 hover:bg-primary/5" onClick={handleAssignToMe}>
                    Asignarme a mí
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
