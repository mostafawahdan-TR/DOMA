/*
 * DOMA local brain — free, ours, on the user's own device.
 * A small open-weights language model runs in the browser on the device
 * GPU via WebGPU (WebLLM). No server, no API key, no per-message cost:
 * each user's device produces its own replies.
 * Model downloads once (~1-2 GB for a 1-3B model) and is cached.
 * Desktop/laptop first; weak phones fall back with an honest message.
 */
let enginePromise = null;

// Small, fast, multilingual-capable default. Swap the model id here as
// better small Arabic models land; the DOMA code around it stays ours.
const MODEL_ID = "Llama-3.2-1B-Instruct-q4f16_1-MLC";

async function loadEngine(onProgress) {
  if (!navigator.gpu) throw new Error("WebGPU غير متاح على الجهاز ده");
  if (!enginePromise) {
    enginePromise = (async () => {
      const webllm = await import("https://esm.run/@mlc-ai/web-llm");
      const engine = await webllm.CreateMLCEngine(MODEL_ID, {
        initProgressCallback: (p) => onProgress && onProgress(p),
      });
      return engine;
    })();
  }
  return enginePromise;
}

export async function domaLocalChat(messages, onToken, onProgress) {
  const engine = await loadEngine(onProgress);
  const stream = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature: 0.6,
  });
  let full = "";
  for await (const chunk of stream) {
    const delta = (chunk.choices[0] && chunk.choices[0].delta.content) || "";
    if (delta) {
      full += delta;
      if (onToken) onToken(full);
    }
  }
  return full;
}

export function domaLocalBrainSupported() {
  return !!navigator.gpu;
}
