import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { User, Car } from 'lucide-react';
import { Task } from '@/types';

dayjs.locale('es');

const useSharedPlan = (accessToken: string | undefined) => {
    return useQuery({
        queryKey: ['shared_plan', accessToken],
        queryFn: async () => {
            if (!accessToken) return null;

            const { data: plan, error: planError } = await supabase
                .from('shared_plans')
                .select('plan_date')
                .eq('access_token', accessToken)
                .single();
            
            if (planError || !plan) throw new Error("Plan no encontrado o el enlace ha caducado.");

            const dateString = plan.plan_date;
            const { data, error } = await supabase
                .from('screen_data')
                .select(`*, responsible_profile_id(full_name, status), task_profiles(profiles(id, full_name, status)), task_vehicles(vehicles(id, name, type))`)
                .lte('start_date', dateString)
                .gte('end_date', dateString)
                .order('state', { ascending: false })
                .order('end_date', { ascending: true });
            
            if (error) throw new Error("Error al cargar las tareas del plan.");
            
            return {
                planDate: dateString,
                tasks: data.map((task: Task) => ({
                    ...task,
                    site: task.data?.site || 'N/A',
                    description: task.data?.description || 'N/A',
                    assigned_users: task.task_profiles.map((tp: { profiles: Profile }) => tp.profiles),
                    assigned_vehicles: task.task_vehicles.map((tv: { vehicles: Vehicle }) => tv.vehicles),
                    responsible: task.responsible_profile_id
                })) as Task[]
            };
        },
        enabled: !!accessToken,
        retry: false,
    });
};

export default function SharedPlanPage() {
    const { token } = useParams<{ token: string }>();
    const { data: plan, isLoading, isError, error } = useSharedPlan(token);

    if (isLoading) {
        return <div className="p-8 text-center">Cargando planificación...</div>
    }

    if (isError) {
        return <div className="p-8 text-center text-red-500">Error: {error.message}</div>
    }

    return (
        <div className="min-h-screen bg-muted/20 p-4 sm:p-8">
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Planificación de Trabajo</CardTitle>
                            <CardDescription className="text-lg font-semibold capitalize">
                                {dayjs(plan?.planDate).format('dddd, D [de] MMMM [de] YYYY')}
                            </CardDescription>
                        </div>
                         <img src="/logo-placeholder.jpg.png" alt="Logo EGEA" className="w-20" />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Sitio</TableHead>
                                <TableHead>Descripción</TableHead>
                                <TableHead>Asignaciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {plan?.tasks.map((task: Task) => (
                                <TableRow key={task.id}>
                                    <TableCell className="font-medium">{task.site}</TableCell>
                                    <TableCell>{task.description}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {task.assigned_users.map((user: Profile) => {
                                                const statusBgColor =
                                                    user.status === 'activo' ? 'bg-green-50/50 dark:bg-green-950/10 text-green-600 dark:text-green-400 ring-1 ring-green-500/20' :
                                                    user.status === 'vacaciones' ? 'bg-orange-50/50 dark:bg-orange-950/10 text-orange-600 dark:text-orange-400 ring-1 ring-orange-500/20' :
                                                    user.status === 'baja' ? 'bg-red-50/50 dark:bg-red-950/10 text-red-600 dark:text-red-400 ring-1 ring-red-500/20' : 'bg-gray-50/50 dark:bg-gray-950/10 text-gray-600 dark:text-gray-400 ring-1 ring-gray-500/20';

                                                return (
                                                    <div key={user.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm ${statusBgColor}`}>
                                                        <User className="h-4 w-4" />
                                                        {user.full_name}
                                                    </div>
                                                );
                                            })}
                                            {task.assigned_vehicles.map((vehicle: Vehicle) => {
                                                const vehicleBgColor =
                                                    vehicle.type?.toLowerCase().includes('jumper') ? 'bg-blue-50/50 dark:bg-blue-950/10 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20' :
                                                    vehicle.type?.toLowerCase().includes('camión') || vehicle.type?.toLowerCase().includes('camion') ? 'bg-yellow-50/50 dark:bg-yellow-950/10 text-yellow-600 dark:text-yellow-400 ring-1 ring-yellow-500/20' :
                                                    'bg-gray-50/50 dark:bg-gray-950/10 text-gray-600 dark:text-gray-400 ring-1 ring-gray-500/20';

                                                return (
                                                    <div key={vehicle.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm ${vehicleBgColor}`}>
                                                        <Car className="h-4 w-4" />
                                                        {vehicle.name}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};