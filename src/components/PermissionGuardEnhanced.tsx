// src/components/PermissionGuardEnhanced.tsx

import { useSupabase } from '@/hooks/use-supabase' // <-- CORREGIDO: useAuth cambiado a useSupabase
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Navigate, Outlet } from 'react-router-dom'
import LoadingSkeleton from '@/components/ui/loading-skeleton'
import { ROLES, Role } from '@/types'

const PermissionGuardEnhanced = ({ requiredRole }: { requiredRole: Role }) => {
  const { user, loading: userLoading, error: userError } = useSupabase() // <-- CORREGIDO: useAuth cambiado a useSupabase
  const [userRole, setUserRole] = useState<Role | null>(null)
  const [loadingRole, setLoadingRole] = useState(true)
  const [roleError, setRoleError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserRole = async () => {
      if (user) {
        try {
          setLoadingRole(true)
          const { data, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('auth_user_id', user.id)
            .single()

          if (error) {
            console.error('Error loading profile role:', error)
            throw new Error('Error al cargar el rol del perfil.')
          }

          if (data) {
            setUserRole(data.role as Role)
          } else {
            throw new Error('No se encontró el perfil para el usuario.')
          }
        } catch (err: any) {
          setRoleError(err.message)
        } finally {
          setLoadingRole(false)
        }
      } else if (!userLoading) {
        // If there's no user and we are not loading, no role can be fetched.
        setLoadingRole(false)
      }
    }

    fetchUserRole()
  }, [user, userLoading])

  if (userLoading || loadingRole) {
    return <LoadingSkeleton />
  }

  if (userError || roleError) {
    console.error('Permission Guard Error:', userError || roleError)
    return <Navigate to="/auth" replace />
  }

  if (!user || !userRole) {
    return <Navigate to="/auth" replace />
  }

  const hasPermission =
    userRole === ROLES.ADMIN ||
    (userRole === ROLES.RESPONSABLE &&
      (requiredRole === ROLES.RESPONSABLE || requiredRole === ROLES.OPERARIO)) ||
    (userRole === ROLES.OPERARIO && requiredRole === ROLES.OPERARIO)

  if (!hasPermission) {
    return <Navigate to="/admin" replace />
  }

  return <Outlet />
}

export default PermissionGuardEnhanced
