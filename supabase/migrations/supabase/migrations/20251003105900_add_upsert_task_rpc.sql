-- Tarea 3.1: Crear función RPC para insertar o actualizar tareas y sus relaciones
CREATE OR REPLACE FUNCTION upsert_task(
    task_id_in uuid,
    due_date_in date,
    site_in text,
    description_in text,
    user_ids uuid[],
    vehicle_ids uuid[]
)
RETURNS uuid AS $$
DECLARE
    new_task_id uuid;
BEGIN
    -- Insertar o actualizar la tarea en la tabla screen_data
    IF task_id_in IS NULL THEN
        -- Insertar nueva tarea si no se proporciona ID
        INSERT INTO public.screen_data (due_date, data, status, state)
        VALUES (due_date_in, jsonb_build_object('site', site_in, 'description', description_in), 'pendiente', 'normal')
        RETURNING id INTO new_task_id;
    ELSE
        -- Actualizar tarea existente
        UPDATE public.screen_data
        SET
            due_date = due_date_in,
            data = jsonb_build_object('site', site_in, 'description', description_in)
        WHERE id = task_id_in
        RETURNING id INTO new_task_id;
    END IF;

    -- Gestionar relaciones con operarios (profiles)
    -- Primero, eliminar relaciones existentes para esta tarea
    DELETE FROM public.task_profiles WHERE task_id = new_task_id;
    -- Luego, insertar las nuevas relaciones si se proporcionaron IDs de usuario
    IF array_length(user_ids, 1) > 0 THEN
        INSERT INTO public.task_profiles (task_id, profile_id)
        SELECT new_task_id, unnest(user_ids);
    END IF;

    -- Gestionar relaciones con vehículos
    DELETE FROM public.task_vehicles WHERE task_id = new_task_id;
    IF array_length(vehicle_ids, 1) > 0 THEN
        INSERT INTO public.task_vehicles (task_id, vehicle_id)
        SELECT new_task_id, unnest(vehicle_ids);
    END IF;

    RETURN new_task_id;
END;
$$ LANGUAGE plpgsql;

-- Habilitar RLS para la nueva función y dar permisos
ALTER FUNCTION public.upsert_task(uuid, date, text, text, uuid[], uuid[]) OWNER TO postgres;
GRANT EXECUTE ON FUNCTION public.upsert_task(uuid, date, text, text, uuid[], uuid[]) TO authenticated;