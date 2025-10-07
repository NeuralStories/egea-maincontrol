export type Profile = {
  id: string;
  auth_user_id?: string | null;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  role: 'admin' | 'responsable' | 'operario';
  avatar_url?: string | null;
  // El campo 'status' ahora se calcula dinámicamente, por lo que puede ser opcional o añadido en el frontend.
  status?: 'activo' | 'baja' | 'vacaciones';
};

export type Vehicle = {
  id: string;
  name: string;
  type: string;
  license_plate?: string | null;
  capacity?: number;
  is_active?: boolean;
};

export type TaskData = {
  site?: string;
  description?: string;
  [key: string]: string | number | null;
};

export type Task = {
  id: string;
  created_at: string;
  start_date: string;
  end_date: string;
  order: number;
  state: 'urgente' | 'pendiente' | 'a la espera' | 'en fabricacion' | 'terminado';
  location: 'en la isla' | 'fuera';
  data: TaskData;
  responsible_profile_id: string | null;
  
  // Relaciones anidadas que vienen de Supabase
  responsible?: Profile | null;
  assigned_users: Profile[];
  assigned_vehicles: Vehicle[];
  
  // Campos aplanados para conveniencia en el frontend
  site?: string;
  description?: string;

  // Estos campos vienen de las tablas de unión y pueden no estar siempre presentes
  task_profiles?: { profiles: Profile }[];
  task_vehicles?: { vehicles: Vehicle }[];
};