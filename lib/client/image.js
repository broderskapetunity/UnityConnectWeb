"use client";

const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/**
 * Leser en bildefil og skalerer den ned til maks `maxSize` px på lengste side
 * som JPEG. Brukes før opplasting, så mobilbilder på 5–10 MB ikke stopper på
 * Vercels grense for request-størrelse.
 */
export async function imageFileToDataUrl(file, maxSize = 800, quality = 0.85) {
  const original = await readAsDataUrl(file);
  const img = await loadImage(original);

  const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // gjennomsiktig PNG → hvit bakgrunn i stedet for svart
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL("image/jpeg", quality);
}
