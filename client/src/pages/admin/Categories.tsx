import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useCategories, useCreateCategory, useDeleteCategory } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { FolderTree, Trash2, Plus } from "lucide-react";

export default function Categories() {
  const { data: categories, isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();
  const [newCatName, setNewCatName] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await createCategory.mutateAsync({ name: newCatName });
    setNewCatName("");
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900">Categorías</h1>
          <p className="text-slate-500">Organiza los tickets por áreas de servicio.</p>
        </div>

        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="flex gap-4 mb-8">
              <Input 
                placeholder="Nombre de nueva categoría..." 
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" disabled={!newCatName.trim() || createCategory.isPending}>
                <Plus className="h-4 w-4 mr-2" /> Agregar
              </Button>
            </form>

            <div className="space-y-3">
              {isLoading ? (
                <p className="text-slate-500">Cargando...</p>
              ) : categories?.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No hay categorías configuradas.</p>
              ) : (
                categories?.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <FolderTree className="h-5 w-5 text-slate-400" />
                      <span className="font-medium text-slate-700">{cat.name}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        if(confirm("¿Eliminar categoría?")) deleteCategory.mutate(cat.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
