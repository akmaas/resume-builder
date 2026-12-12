//import { pipeline, env, TextStreamer } from './lib/transformers.min.js';
import { pipeline, env, TextStreamer } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';

// Load models only from local files, not the internet
env.allowLocalModels = false;  //false for online
env.allowRemoteModels = true;  //true for online
//env.localModelPath = 'models/';    // it is needed for local run
//env.backends.onnx.wasm.wasmPaths = '/lib/';  // it is needed for local run

const MODEL = 'onnx-community/Qwen2.5-0.5B-Instruct';
//const MODEL = 'onnx-community/Qwen2.5-1.5B-Instruct';

// Load the model once, when the worker starts
let genPromise = null;
const loadModel = () => genPromise ??= pipeline('text-generation', MODEL, {
  device: 'webgpu',
  dtype: 'q4'
});
loadModel();

onmessage = async ({data: {id, messages}}) => {
  try {
    const gen = await loadModel();

    // Send each word to the page as it is generated
    const streamer = new TextStreamer(gen.tokenizer, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (chunk) => postMessage({id, partial: chunk}),
    });

    const chat = [
	  {role: 'system', content: 'You are a helpful assistant. Answer briefly. If you are not sure of a fact, say you are not sure instead of guessing.' }
      ...messages.filter(m => m.role !== 'system')
    ];

    const r = await gen(chat, {
      max_new_tokens: 200,
      temperature: 0.2,
      top_p: 0.9,
      repetition_penalty: 1.1,
      do_sample: false,
      streamer
    });
    postMessage({id, done: true, text: r[0].generated_text.at(-1).content});
  } catch (err) {
    console.error('AI worker error:', err);
    postMessage({id, done: true, text: 'Error: ' + (err?.message || err)});
  }
};