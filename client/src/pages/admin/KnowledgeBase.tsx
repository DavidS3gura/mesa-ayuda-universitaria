import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useKbArticles, useCreateKb, useDeleteKb } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, FileText } from "lucide-react";
import { format } from "date-fns";

export default function KnowledgeBase() {
  const { data: articles, isLoading } = useKbArticles();
  const createKb = useCreateKb();
  const deleteKb = useDeleteKb();

  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [tags, setTags] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createKb.mutateAsync({ title, contentMd, tags, isActive: true });
    setIsOpen(false);
    setTitle("");
    setContentMd("");
    setTags("");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900">Base de Conocimiento</h1>
            <p className="text-slate-500">Gestiona los artículos de auto-ayuda para los usuarios.</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> Nuevo Artículo</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Crear Artículo</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label>Título</Label>
                  <Input value={title} onChange={e => setTitle(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Contenido (Markdown)</Label>
                  <Textarea 
                    className="min-h-[250px] font-mono text-sm" 
                    value={contentMd} 
                    onChange={e => setContentMd(e.target.value)} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Etiquetas (separadas por coma)</Label>
                  <Input value={tags} onChange={e => setTags(e.target.value)} />
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createKb.isPending}>
                    {createKb.isPending ? "Guardando..." : "Guardar Artículo"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <p className="text-slate-500 col-span-full">Cargando artículos...</p>
          ) : articles?.length === 0 ? (
            <p className="text-slate-500 col-span-full text-center py-12 bg-white rounded-xl border border-slate-200">
              No hay artículos creados.
            </p>
          ) : (
            articles?.map(article => (
              <Card key={article.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive hover:bg-destructive/10 -mt-2 -mr-2"
                      onClick={() => {
                        if(confirm("¿Eliminar artículo?")) deleteKb.mutate(article.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardTitle className="text-lg mt-3 leading-tight">{article.title}</CardTitle>
                  <CardDescription>Actualizado: {format(new Date(article.updatedAt!), 'PP')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-500 line-clamp-3 mb-4">
                    {article.contentMd.substring(0, 150)}...
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {article.tags?.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                      <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
