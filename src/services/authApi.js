import { supabase } from './supabaseClient';

export async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

/**
 * Registro con correo + contraseña. Supabase envía automáticamente el
 * correo de verificación con el código de 6 dígitos (usando el SMTP de
 * Gmail que configuramos) — el usuario NO queda con sesión activa hasta
 * que confirme el código con verifyEmailCode().
 */
export async function signUpWithEmail(email, password, fullName, acceptedPrivacyPolicy) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        accepted_privacy_policy: acceptedPrivacyPolicy,
        accepted_privacy_policy_at: acceptedPrivacyPolicy ? new Date().toISOString() : null,
      },
    },
  });
  if (error) throw error;
  return data;
}

/**
 * Confirma el código de 6 dígitos que llegó al correo. Si es válido,
 * Supabase ya deja la sesión iniciada automáticamente.
 */
export async function verifyEmailCode(email, token) {
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'signup',
  });
  if (error) throw error;
  return data.session;
}

/**
 * Reenvía un nuevo código de verificación al correo (invalida el anterior).
 */
export async function resendEmailCode(email) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
  });
  if (error) throw error;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

/**
 * Se suscribe a cambios de sesión (login/logout, expiración de token, etc.)
 * y devuelve la función para cancelar la suscripción.
 */
export function onAuthChange(callback) {
  const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => subscription.subscription.unsubscribe();
}

/**
 * Envía el correo de "¿Olvidaste tu contraseña?" con un link para
 * restablecerla. Usa la misma plantilla "Reset password" de Supabase
 * (con el mismo SMTP de Gmail ya configurado).
 */
export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/restablecer-contrasena`,
  });
  if (error) throw error;
}

/**
 * Establece la nueva contraseña. Solo funciona si el usuario llegó
 * desde el link del correo de recuperación (Supabase ya deja una
 * sesión temporal activa en ese caso).
 */
export async function confirmPasswordReset(newPassword) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
