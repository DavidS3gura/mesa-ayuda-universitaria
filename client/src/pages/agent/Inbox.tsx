import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useTickets } from "@/hooks/use-agent";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { Clock, Search, FilterX } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Inbox() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  
  const { data: tickets, isLoading } = useTickets(statusFilter ? { status: statusFilter } : undefined);

  const filteredTickets = tickets?.filter(t => 
    t.publicCode.includes(search) || 
    t.requesterName.toLowerCase().includes(search.toLowerCase()) ||
    t.requesterEmail.toLowerCase().includes(search.toLowerCase())
  );

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'URGENT': return 'bg-red-500 text-white';
      case 'HIGH': return 'bg-amber-500 text-white';
      case 'NORMAL': return 'bg-blue-500 text-white';
      case 'LOW': return 'bg-slate-400 text-white';
      default: return 'bg-slate-400 text-white';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900">Bandeja de Entrada</h1>
            <p className="text-slate-500">Gestiona y resuelve los tickets asignados o pendientes.</p>
          </div>
        </div>

        <Card className="border-slate-200 shadow-sm">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 bg-slate-50/50 rounded-t-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Buscar por código, nombre o email..." 
                className="pl-9 bg-white"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-white">
                  <SelectValue placeholder="Todos los estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todos los estados</SelectItem>
                  <SelectItem value="OPEN">Abierto</SelectItem>
                  <SelectItem value="IN_PROGRESS">En Progreso</SelectItem>
                  <SelectItem value="RESOLVED">Resuelto</SelectItem>
                  <SelectItem value="ESCALATED">Escalado</SelectItem>
                </SelectContent>
              </Select>
              {statusFilter && statusFilter !== "ALL" && (
                <Button variant="ghost" size="icon" onClick={() => setStatusFilter("")}>
                  <FilterX className="h-4 w-4 text-slate-500" />
                </Button>
              )}
            </div>
          </div>
          
          <div className="divide-y divide-slate-100">
            {isLoading ? (
              <div className="p-12 text-center text-slate-500">Cargando tickets...</div>
            ) : filteredTickets?.length === 0 ? (
              <div className="p-12 text-center text-slate-500">No se encontraron tickets.</div>
            ) : (
              filteredTickets?.map(ticket => (
                <Link key={ticket.id} href={`/agent/ticket/${ticket.id}`}>
                  <div className="p-4 sm:p-6 hover:bg-slate-50 transition-colors cursor-pointer flex flex-col sm:flex-row gap-4 sm:items-center">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono text-xs font-bold text-slate-500">#{ticket.publicCode}</span>
                        <Badge variant="outline" className={getPriorityColor(ticket.priority)}>
                          {ticket.priority}
                        </Badge>
                        {ticket.incidentFlag && (
                          <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200 hover:bg-red-100">Posible Incidente</Badge>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 truncate">
                        {ticket.summaryAi || `Ticket de ${ticket.requesterName}`}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                        <span className="truncate">{ticket.requesterName} ({ticket.requesterEmail})</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(ticket.createdAt!), 'MMM d, h:mm a')}
                        </span>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                      <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                      {ticket.assignedToUserId ? (
                        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-md">Asignado</span>
                      ) : (
                        <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-200">Sin asignar</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
