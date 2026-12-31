import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabaseClient';

/**
 * Se suscribe a cualquier cambio (nuevo pedido, cambio de estado, etc.)
 * en la tabla "orders" y ejecuta `onChange()` cada vez que pasa algo —
 * así la pantalla se actualiza sola, sin que el usuario tenga que
 * recargar la página.
 */
export function useOrdersRealtime(onChange) {
  const callbackRef = useRef(onChange);
  callbackRef.current = onChange;

  useEffect(() => {
    const channelName = 'orders-realtime-' + Math.random().toString(36).slice(2);
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        callbackRef.current(payload);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);
}
