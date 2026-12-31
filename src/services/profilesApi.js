import { supabase } from './supabaseClient';

export async function getMyProfile() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (error) throw error;
  return data;
}

export async function updateMyProfile(changes) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('No hay sesión activa.');

  const { data, error } = await supabase
    .from('profiles')
    .update(changes)
    .eq('id', user.id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function changeMyPassword(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}

/**
 * Solo para Admin Principal / Admin: lista todos los perfiles registrados.
 */
export async function listAllProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/**
 * Solo para Admin Principal / Admin: otorga/quita permisos individuales
 * a un usuario con rol "empleado". La política RLS solo permite esto
 * si la fila objetivo ya es (y sigue siendo) "empleado".
 */
export async function updateEmployeePermissions(userId, permissions) {
  const { data, error } = await supabase
    .from('profiles')
    .update(permissions)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
/**
 * Solo para Admin Principal: cambia el rol de otro usuario.
 * La política RLS en Supabase bloquea esto si quien llama no es
 * admin_principal, o si se intenta asignar el rol "admin_principal"
 * a alguien más — esta función es solo la interfaz cómoda desde el
 * código; la seguridad real vive en la base de datos.
 */
export async function changeUserRole(userId, role) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
