import { useState } from 'react';
import { uploadProductImage } from '../services/productsApi';

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  async function upload(file) {
    setUploading(true);
    setError(null);
    try {
      const url = await uploadProductImage(file);
      return url;
    } catch (err) {
      setError(err.message || 'No se pudo subir la imagen.');
      throw err;
    } finally {
      setUploading(false);
    }
  }

  return { upload, uploading, error };
}
