import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useDashboardStats } from "@/hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Ticket, CheckCircle2, CircleDashed } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

export default function Dashboard() {
  const { data, isLoading } = useDashboardStats();

  if (isLoading) return (
    <DashboardLayout>
      <div className="flex justify-center items-center h-96"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    </DashboardLayout>
  );

  const stats = data || { totalTicketsWeek: 0, openVsResolved: { open: 0, resolved: 0 } };
  
  const chartData = [
    { name: 'Abiertos / En Progreso', value: stats.openVsResolved.open, color: '#3b82f6' },
    { name: 'Resueltos', value: stats.openVsResolved.resolved, color: '#22c55e' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900">Dashboard General</h1>
          <p className="text-slate-500">Métricas y rendimiento del Help Desk.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-none shadow-md bg-gradient-to-br from-indigo-500 to-primary text-white">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-indigo-100 font-medium mb-1">Tickets esta semana</p>
                  <h3 className="text-4xl font-bold">{stats.totalTicketsWeek}</h3>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <Ticket className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 font-medium mb-1">Tickets Activos</p>
                  <h3 className="text-4xl font-bold text-slate-900">{stats.openVsResolved.open}</h3>
                </div>
                <div className="bg-blue-50 p-3 rounded-xl">
                  <CircleDashed className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-500 font-medium mb-1">Tickets Resueltos</p>
                  <h3 className="text-4xl font-bold text-slate-900">{stats.openVsResolved.resolved}</h3>
                </div>
                <div className="bg-green-50 p-3 rounded-xl">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle>Estado de Tickets</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
