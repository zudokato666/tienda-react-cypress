// DEMO: esta copia no se conecta a Supabase. Usa un cliente de demostración
// que guarda los datos en el navegador de quien visita (ver ./demo/clienteDemo.js).
// En un proyecto real de cliente, aquí va createClient(URL, ANON_KEY) de @supabase/supabase-js.
import { clienteDemo } from './demo/clienteDemo';

export const supabase = clienteDemo;
