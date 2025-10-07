import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Vehicle = {
  id?: string;
  name: string;
  type: string;
};

type VehicleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  vehicle?: Vehicle | null;
};

export const VehicleDialog = ({ open, onOpenChange, onSuccess, vehicle }: VehicleDialogProps) => {
  const [currentVehicle, setCurrentVehicle] = useState<Vehicle>({ name: '', type: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (vehicle) {
      setCurrentVehicle(vehicle);
    } else {
      setCurrentVehicle({ name: '', type: '' });
    }
  }, [vehicle, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCurrentVehicle(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!currentVehicle.name || !currentVehicle.type) {
      toast.error("Todos los campos son obligatorios.");
      return;
    }
    setLoading(true);

    let error;
    if (currentVehicle.id) {
      ({ error } = await supabase.from('vehicles').update({ name: currentVehicle.name, type: currentVehicle.type }).eq('id', currentVehicle.id));
    } else {
      ({ error } = await supabase.from('vehicles').insert({ name: currentVehicle.name, type: currentVehicle.type }));
    }

    if (error) {
      toast.error("Error al guardar el vehículo.");
    } else {
      toast.success(`Vehículo ${currentVehicle.id ? 'actualizado' : 'creado'}.`);
      onSuccess();
      onOpenChange(false);
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{vehicle ? "Editar Vehículo" : "Nuevo Vehículo"}</DialogTitle>
          <DialogDescription>
            Añade o modifica los detalles del vehículo.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre / Matrícula</Label>
            <Input id="name" name="name" value={currentVehicle.name} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Tipo</Label>
            <Input id="type" name="type" value={currentVehicle.type} onChange={handleChange} placeholder="Ej: CAMION, JUMPER..." />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={loading}>{loading ? "Guardando..." : "Guardar"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
