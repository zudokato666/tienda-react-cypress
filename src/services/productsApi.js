import { supabase } from './supabaseClient';
import { resizeImageToSquare } from '../utils/imageResize';

const TABLE = 'products';

/**
 * Catálogo público: solo productos visibles.
 */
export async function getVisibleProducts() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('visible', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

/**
 * Dashboard de admin: todos los productos (visibles y ocultos).
 * Requiere sesión activa; si no hay sesión, RLS bloqueará la lectura completa
 * y esta función devolverá un error que el componente debe manejar.
 */
export async function getAllProductsForAdmin() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createProduct(product) {
  const { data, error } = await supabase.from(TABLE).insert([product]).select().single();
  if (error) throw error;
  return data;
}

export async function updateProduct(id, changes) {
  const { data, error } = await supabase
    .from(TABLE)
    .update(changes)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

export async function toggleVisibility(id, visible) {
  return updateProduct(id, { visible });
}

/**
 * Lee el ancho y alto reales de una imagen antes de subirla.
 */
function getImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen.'));
    };
    img.src = url;
  });
}

// Tamaño fijo al que se ajusta TODA foto de producto (cuadrada), para
// que el catálogo se vea consistente sin importar lo que suba el admin.
const MIN_SOURCE_DIMENSION = 400; // por debajo de esto, se vería borrosa al agrandarla

/**
 * Sube una imagen a Cloudinary (plan gratuito, 25GB/mes) y devuelve su URL
 * pública. Antes de subirla: valida tipo y peso, y la RECORTA/REDIMENSIONA
 * automáticamente a un cuadrado fijo de 1000×1000px — así todas las
 * fotos de producto quedan del mismo tamaño en el catálogo, sin
 * importar qué tamaño suba el administrador.
 *
 * Usa un "unsigned upload preset" de Cloudinary: la imagen se sube
 * directo desde el navegador sin exponer el API secret. La base de
 * datos (Supabase) solo guarda la URL resultante en la columna `images`.
 */
export async function uploadProductImage(file) {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Solo se permiten imágenes JPG, PNG o WEBP.');
  }
  if (file.size > MAX_SIZE) {
    throw new Error('La imagen no puede pesar más de 5MB.');
  }

  const { width, height } = await getImageDimensions(file);
  if (width < MIN_SOURCE_DIMENSION || height < MIN_SOURCE_DIMENSION) {
    throw new Error(
      `La imagen es muy pequeña (${width}×${height}px). Debe medir al menos ${MIN_SOURCE_DIMENSION}×${MIN_SOURCE_DIMENSION}px para no verse borrosa.`
    );
  }

  // DEMO: la foto no se sube a ningún servidor. Se reduce a 600 px y se guarda
  // en el navegador como data URL (en la tienda real se sube a Cloudinary).
  const resized = await resizeImageToSquare(file, 600, 0.8);
  return await new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result);
    lector.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    lector.readAsDataURL(resized);
  });
}
