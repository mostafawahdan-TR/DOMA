/*
 * DOMA local image engine — free, ours, on the user's own device.
 * Generation runs in the browser on the device GPU via WebGPU.
 * No server, no API key, no per-image cost: we consume our own device.
 * The model downloads once and is cached by the browser.
 *
 * Device reality: desktop/laptop Chrome with a real GPU works best.
 * Phones usually lack the GPU memory for 512x512 diffusion; DOMA then
 * falls back to the temporary free engine and says so.
 *
 * License note: SD-Turbo weights are non-commercial research licensed.
 * Before charging subscribers for local generation, switch the model to
 * a commercially licensed one (SDXL Turbo community license / FLUX schnell).
 */
let clientPromise = null;

async function loadClient(onProgress) {
  if (!navigator.gpu) throw new Error("WebGPU غير متاح على الجهاز ده");
  if (!clientPromise) {
    clientPromise = (async () => {
      const mod = await import("https://esm.sh/web-txt2img@latest");
      const client = mod.Txt2ImgWorkerClient.createDefault();
      const caps = await client.detect();
      if (!caps.webgpu) throw new Error("WebGPU غير متاح على الجهاز ده");
      const res = await client.load(
        "sd-turbo",
        { backendPreference: ["webgpu"] },
        (p) => onProgress && onProgress(p)
      );
      if (!res || !res.ok) throw new Error((res && res.message) || "تحميل النموذج فشل");
      return client;
    })();
  }
  return clientPromise;
}

export async function domaLocalGenerate(prompt, seed, onProgress) {
  const client = await loadClient(onProgress);
  const { promise } = client.generate(
    { prompt, seed: seed || 7 },
    (e) => onProgress && onProgress(e),
    { busyPolicy: "queue", debounceMs: 200 }
  );
  const gen = await promise;
  if (!gen.ok) throw new Error(gen.message || gen.reason || "التوليد المحلي فشل");
  return gen.blob; // PNG Blob produced on this device
}

export function domaLocalSupported() {
  return !!navigator.gpu;
}
