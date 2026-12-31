import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabaseClient';

/**
 * Se suscribe a cualquier cambio (insert/update/delete) en la tabla
 * indicada y ejecuta `onChange()` cada vez que pasa algo — para que
 * la pantalla se actualice sola, sin recargar.
 */
export function useRealtimeTable(table, onChange) {
  const callbackRef = useRef(onChange);
  callbackRef.current = onChange;

  useEffect(() => {
    const channelName = `${table}-realtime-` + Math.random().toString(36).slice(2);
    const channel = supabase
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        callbackRef.current();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table]);
}
