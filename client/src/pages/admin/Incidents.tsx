import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useIncidents, useUpdateIncident, useCategories } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertOctagon, Activity } from "lucide-react";
import { format } from "date-fns";
import { useState, useEffect } from "react";

export default function Incidents() {
  const { data: incidents, isLoading } = useIncidents();
  const { data: categories } = useCategories();
  const updateIncident = useUpdateIncident(0); // dynamic id used below

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900">Incidentes Masivos</h1>
          <p className="text-slate-500">Notifica a los usuarios sobre caídas o problemas generales.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            <p className="text-slate-500">Cargando...</p>
          ) : incidents?.map(incident => {
            const cat = categories?.find(c => c.id === incident.categoryId);
            return (
              <IncidentCard 
                key={incident.id} 
                incident={incident} 
                categoryName={cat?.name || "General"}
                updateIncident={(id, data) => updateIncident.mutateAsync({ ...data, id })} 
              />
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}

function IncidentCard({ incident, categoryName, updateIncident }: any) {
  const [note, setNote] = useState(incident.note || "");
  const [active, setActive] = useState(incident.active);

  const handleToggle = async (checked: boolean) => {
    setActive(checked);
    await updateIncident(incident.id, { active: checked, note });
  };

  const handleNoteSave = async () => {
    await updateIncident(incident.id, { active, note });
  };

  return (
    <Card className={`border-none shadow-sm transition-all ${active ? 'ring-2 ring-destructive ring-offset-2' : ''}`}>
      <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg flex items-center gap-2">
            {active ? <AlertOctagon className="h-5 w-5 text-destructive" /> : <Activity className="h-5 w-5 text-slate-400" />}
            Incidente: {categoryName}
          </CardTitle>
          <p className="text-xs text-slate-500 mt-1">Iniciado: {format(new Date(incident.startedAt), 'PP p')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-sm font-medium">{active ? 'Activo' : 'Inactivo'}</Label>
          <Switch checked={active} onCheckedChange={handleToggle} />
        </div>
      </CardHeader>
      <CardContent className="p-5 space-y-4">
        {active && (
          <Badge variant="destructive" className="mb-2">Aviso Público Activado</Badge>
        )}
        <div className="space-y-2">
          <Label>Mensaje Público (opcional)</Label>
          <Textarea 
            placeholder="Ej: Estamos experimentando problemas..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onBlur={handleNoteSave}
            className="resize-none"
          />
        </div>
      </CardContent>
    </Card>
  );
}
