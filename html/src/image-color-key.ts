type KeyedImage = { source: string; key: string; policy: string; pending: boolean };
type ProcessedImage = { uri: string; status: "applied" | "unavailable" };
const images = new WeakMap<HTMLImageElement, KeyedImage>();
const conversions = new Map<string, { bytes: number; result: Promise<ProcessedImage> }>();
const conversionBudget = 64 * 1024 * 1024;
let conversionBytes = 0;

function update(image: HTMLImageElement): void {
  const previous = images.get(image);
  const source = image.dataset.hmiImageSrc;
  const key = image.dataset.hmiImageColorKey;
  if (!source || !key || !/^\d{1,3},\d{1,3},\d{1,3}$/.test(key) || key.split(",").some(x => Number(x) > 255)) {
    images.delete(image);
    delete image.dataset.hmiImageColorKeyStatus;
    return;
  }
  // Generated graphic views have no responsive source set. Do not replace or
  // defeat an externally supplied responsive image selection.
  if (image.srcset) {
    images.delete(image);
    image.dataset.hmiImageColorKeyStatus = "unavailable";
    return;
  }
  const policy = `${image.crossOrigin ?? ""}:${image.referrerPolicy}`;
  if (previous?.source === source && previous.key === key && previous.policy === policy) return;
  // Finish the active frame before starting the newest one so rapid updates
  // cannot indefinitely postpone the first visible frame.
  if (previous?.pending && previous.key === key && previous.policy === policy) return;
  const state: KeyedImage = { source, key, policy, pending: true };
  images.set(image, state);
  image.dataset.hmiImageColorKeyStatus = "pending";
  void getConversion(image, source, key, policy).then(({ uri, status }) => {
    if (images.get(image) !== state || !image.isConnected) return;
    state.pending = false;
    if (image.dataset.hmiImageColorKey === key && image.dataset.hmiImageSrc && !image.srcset) {
      image.src = uri;
      image.dataset.hmiImageColorKeyStatus = status;
    }
    update(image);
  });
}

function getConversion(image: HTMLImageElement, source: string, key: string, policy: string): Promise<ProcessedImage> {
  const cacheKey = `${key}|${policy}|${source}`;
  const cached = conversions.get(cacheKey);
  if (cached) return cached.result;
  const result = convert(image, source, key);
  const bytes = 2 * cacheKey.length;
  if (bytes <= conversionBudget) {
    const entry = { bytes, result };
    conversions.set(cacheKey, entry);
    conversionBytes += bytes;
    trimConversions();
    void result.then(({ uri, status }) => {
      if (conversions.get(cacheKey) !== entry) return;
      if (status === "unavailable") {
        conversions.delete(cacheKey);
        conversionBytes -= entry.bytes;
      } else if (uri !== source) {
        entry.bytes += 2 * uri.length;
        conversionBytes += 2 * uri.length;
        trimConversions();
      }
    });
  }
  return result;
}

function trimConversions(): void {
  for (const [key, entry] of conversions) {
    if (conversionBytes <= conversionBudget && conversions.size <= 128) break;
    conversions.delete(key);
    conversionBytes -= entry.bytes;
  }
}

async function convert(image: HTMLImageElement, source: string, key: string): Promise<ProcessedImage> {
  const decoded = new Image();
  if (image.crossOrigin !== null) decoded.crossOrigin = image.crossOrigin;
  decoded.referrerPolicy = image.referrerPolicy;
  decoded.src = source;
  try {
    await decoded.decode();
    const canvas = document.createElement("canvas");
    canvas.width = decoded.naturalWidth;
    canvas.height = decoded.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context || !canvas.width || !canvas.height) throw new Error("No decoded image pixels");
    context.drawImage(decoded, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const [red, green, blue] = key.split(",").map(Number);
    let changed = false;
    for (let i = 0; i < pixels.data.length; i += 4) {
      if (pixels.data[i] === red && pixels.data[i + 1] === green && pixels.data[i + 2] === blue && pixels.data[i + 3] !== 0) {
        pixels.data[i + 3] = 0;
        changed = true;
      }
    }
    if (!changed) return { uri: source, status: "applied" };
    context.putImageData(pixels, 0, 0);
    return { uri: canvas.toDataURL("image/png"), status: "applied" };
  } catch {
    // A cross-origin image without CORS can display without exposing pixels.
    return { uri: source, status: "unavailable" };
  }
}

function scan(node: Node): void {
  if (node instanceof HTMLImageElement) update(node);
  if (node instanceof Element)
    for (const image of node.querySelectorAll<HTMLImageElement>("img[data-hmi-image-color-key]")) update(image);
}
scan(document.documentElement);
new MutationObserver(records => {
  for (const record of records) {
    if (record.type === "attributes") scan(record.target);
    else for (const node of record.addedNodes) scan(node);
  }
}).observe(document.documentElement, {subtree: true, childList: true, attributes: true,
  attributeFilter: ["srcset", "data-hmi-image-src", "data-hmi-image-color-key", "crossorigin", "referrerpolicy"]});
