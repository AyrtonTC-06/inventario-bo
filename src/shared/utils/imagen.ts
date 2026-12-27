/** Reduce una imagen elegida por el usuario a JPEG (máx. `lado` px) y devuelve un data URL. */
export async function comprimirImagen(archivo: File, lado = 1000, calidad = 0.85): Promise<string> {
  if (!archivo.type.startsWith("image/")) throw new Error("El archivo debe ser una imagen.");
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, lado / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", calidad);
}

/** Convierte un data URL (p. ej. el resultado de recortar) en un File listo para enviar como multipart. */
export async function dataUrlAArchivo(dataUrl: string, nombre: string): Promise<File> {
  const blob = await (await fetch(dataUrl)).blob();
  return new File([blob], nombre, { type: blob.type });
}
