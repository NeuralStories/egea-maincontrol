import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { TemplateDialog } from "./TemplateDialog";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type Field = {
  name: string;
  label: string;
  type: "text" | "number" | "date";
};

type Template = {
  id: string;
  name: string;
  template_type: string;
  category?: string;
  fields: Field[];
};

export const TemplateList = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from("templates")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTemplates((data || []) as Template[]);
    } catch (error) {
      toast.error("Error al cargar plantillas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta plantilla?")) return;

    try {
      const { error } = await supabase.from("templates").delete().eq("id", id);
      if (error) throw error;
      toast.success("Plantilla eliminada");
      loadTemplates();
    } catch (error) {
      toast.error("Error al eliminar plantilla");
    }
  };

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingTemplate(null);
    loadTemplates();
  };

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Plantillas</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Plantilla
          </Button>
        </div>
      </div>

      <Accordion type="single" collapsible className="w-full">
        {templates.map((template) => (
          <AccordionItem value={template.id} key={template.id}>
            <AccordionTrigger>
              <div className="flex justify-between items-center w-full pr-4">
                <div className="flex flex-col items-start">
                  <span className="text-lg font-semibold">{template.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{template.template_type}</span>
                    {template.category && (
                      <Badge variant="secondary" className="text-xs">
                        {template.category}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => { e.stopPropagation(); handleEdit(template); }}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive/70 hover:text-destructive"
                    onClick={(e) => { e.stopPropagation(); handleDelete(template.id); }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="pl-2 pr-2 pb-2">
                <p className="text-sm text-muted-foreground mb-2">
                  {template.fields.length} campos definidos:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  {template.fields.map((field, index) => (
                    <li key={index} className="text-sm">
                      <span className="font-medium">{field.label || field.name}</span> ({field.type})
                    </li>
                  ))}
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {templates.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No hay plantillas. Crea una nueva para comenzar.
        </div>
      )}

      <TemplateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onClose={handleCloseDialog}
        template={editingTemplate}
        fromTaskData={null}
      />
    </div>
  );
};