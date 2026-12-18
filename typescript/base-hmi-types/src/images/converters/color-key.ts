import type { HmiColor } from "../../screens/base/HmiColor.js";

/** Only change exact matches in the decoded source, before any resizing or filtering. */
export async function applyColorKey(uri: string, key: HmiColor): Promise<string> {
  if (typeof createImageBitmap !== "function" || typeof OffscreenCanvas === "undefined") return uri;
  const header = /^data:(image\/(?:bmp|x-ms-bmp|png|gif|webp|jpeg));base64,/i.exec(uri);
  if (!header) return uri;

  let image: ImageBitmap | undefined;
  try {
    const bytes = Uint8Array.from(atob(uri.slice(header[0].length)), c => c.charCodeAt(0));
    image = await createImageBitmap(new Blob([bytes], { type: header[1] }), { colorSpaceConversion: "none" });
    if (image.width * image.height > 16777216) return uri;
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext("2d");
    if (!context) return uri;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height);
    const data = pixels.data;
    let changed = false;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] === key.red && data[i + 1] === key.green && data[i + 2] === key.blue && data[i + 3]) {
        data[i + 3] = 0;
        changed = true;
      }
    }
    if (!changed) return uri;
    context.putImageData(pixels, 0, 0);
    const result = await canvas.convertToBlob({ type: "image/png" });
    const png = new Uint8Array(await result.arrayBuffer());
    let binary = "";
    for (let i = 0; i < png.length; i += 16384) {
      binary += String.fromCharCode(...png.subarray(i, i + 16384));
    }
    return "data:image/png;base64," + btoa(binary);
  } catch {
    // Preserve the original image when the host cannot decode the raster format.
    return uri;
  } finally {
    image?.close();
  }
}
