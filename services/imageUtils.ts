/**
 * Reads a file and returns a Data URL.
 */
export const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Loads an image from a source URL.
 */
export const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};

/**
 * Prepares the outpainting canvas.
 * It creates a canvas of target dimensions, fills it with a neutral color (or white),
 * and places the source image in the center.
 * Returns the Base64 representation (without prefix) and MIME type.
 */
export const prepareCanvasForOutpainting = async (
  file: File,
  targetWidth: number,
  targetHeight: number
): Promise<{ base64: string; mimeType: string }> => {
  const dataUrl = await readFileAsDataURL(file);
  const img = await loadImage(dataUrl);

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Could not get canvas context');

  // Fill with white/neutral background to help the model understand "blank canvas"
  // In a real outpainting model, we might send a mask. For Gemini 2.5 Flash Image,
  // providing a white padded image and asking it to "fill the white space" works well.
  ctx.fillStyle = '#FFFFFF'; 
  ctx.fillRect(0, 0, targetWidth, targetHeight);

  // Center the image
  const x = (targetWidth - img.width) / 2;
  const y = (targetHeight - img.height) / 2;

  // Draw original image
  ctx.drawImage(img, x, y);

  // Convert to Base64 (remove prefix for Gemini API)
  const resultDataUrl = canvas.toDataURL('image/png');
  const base64 = resultDataUrl.split(',')[1];

  return { base64, mimeType: 'image/png' };
};
