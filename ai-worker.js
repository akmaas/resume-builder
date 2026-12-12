//import { pipeline, env, TextStreamer } from './lib/transformers.min.js';
import { pipeline, env, TextStreamer } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';

// Load models only from local files, not the internet
env.allowLocalModels = false;  //false for online
env.allowRemoteModels = true;  //true for online
//env.localModelPath = 'models/';    // it is needed for local run
//env.backends.onnx.wasm.wasmPaths = '/lib/';  // it is needed for local run

env.backends.onnx.wasm.numThreads = 1;

const MODEL = 'onnx-community/Qwen2.5-0.5B-Instruct';
//const MODEL = 'onnx-community/Qwen2.5-1.5B-Instruct';

// Remove question words so only the topic is searched
function cleanQuery(q) {
  return q
    .toLowerCase()
    .replace(/[?.!,]/g, ' ')
    .replace(/\b(tell me about|tell me|what is|what are|what was|who is|who was|where is|explain|describe|give me|please|about)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Get the full plain-text article
async function getFullText(title) {
  const r = await fetch(
    `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(title)}&format=json&origin=*`
  );
  const d = await r.json();
  const page = Object.values(d.query?.pages || {})[0];
  return page?.extract || '';
}

// Fetch Wikipedia context for a topic (full article, up to 4000 characters)
async function getWikiContext(question) {
  try {
    const topic = cleanQuery(question);
    console.log('Search topic:', topic);
    if (!topic) return '';

    // 1. Try the exact topic as a Wikipedia title
    let r = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`
    );
    let d = r.ok ? await r.json() : null;

    // 2. If no match or a disambiguation page, search instead
    if (!d || !d.extract || d.type === 'disambiguation') {
      const sr = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&srlimit=1&format=json&origin=*`
      );
      const sd = await sr.json();
      const title = sd.query?.search?.[0]?.title;
      if (!title) return '';
      r = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
      );
      d = await r.json();
    }

    if (!d.extract) return '';
    const full = await getFullText(d.title);
    return `${d.title}: ${(full || d.extract).slice(0, 4000)}`;
  } catch (e) {
    return '';
  }
}

// Ask the model which topic the latest message is about, using the chat history
async function findTopic(gen, history, latestText) {
  if (history.length === 0) return latestText;
  const convo = history
    .slice(-6)
    .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content.slice(0, 300)}`)
    .join('\n');
  const out = await gen([
    {
      role: 'system',
      content: 'You identify the main topic of a conversation. If the newest message continues the previous topic, return that topic. If the user changed the topic, return the new topic. Reply with only the topic name, a few words at most, no punctuation.'
    },
    {
      role: 'user',
      content: `Conversation:\n${convo}\n\nNewest message: ${latestText}\n\nMain topic:`
    }
  ], { max_new_tokens: 15, do_sample: false });
  const topic = out[0].generated_text.at(-1).content.trim();
  return topic || latestText;
}

// Load the model once, when the worker starts
let genPromise = null;
const loadModel = () => genPromise ??= pipeline('text-generation', MODEL, {
  device: 'webgpu',
  dtype: 'q4'
});
loadModel();

// Remove sentences that appear more than once, keeping paragraph breaks
function dedupeSentences(text) {
  const seen = new Set();
  return text.split('\n').map(line =>
    line.split(/(?<=[.!?])\s+/).filter(s => {
      const key = s.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).join(' ')
  ).filter(line => line.trim()).join('\n');
}

onmessage = async ({data: {id, messages}}) => {
  try {
    const gen = await loadModel();

    // Send each word to the page as it is generated
    const streamer = new TextStreamer(gen.tokenizer, {
      skip_prompt: true,
      skip_special_tokens: true,
      callback_function: (chunk) => postMessage({id, partial: chunk}),
    });

    // Keep only user and assistant turns, in order
    const convoMsgs = messages.filter(m => m.role === 'user' || m.role === 'assistant');
    const latestText = [...convoMsgs].reverse().find(m => m.role === 'user')?.content ?? '';
    const history = convoMsgs.slice(0, -1);

    // Work out the topic, so follow-up questions stay on the same subject
    const topic = await findTopic(gen, history, latestText);
    console.log('Conversation topic:', topic);

    // Get Wikipedia context for the topic
    const context = await getWikiContext(topic);
    console.log('Wikipedia context:', context.slice(0, 200));

    const chat = [
      {
        role: 'system',
        content: 'You are a knowledgeable assistant. Decide the answer length yourself. If the user asks for something brief, a quick fact, or a yes/no answer, reply in 2 to 3 sentences. If the user asks about a place, person or topic, asks for details, or asks to explain, reply with a thorough, well-organized answer of 4 to 6 paragraphs covering the key facts in the reference. Continue the current topic of the conversation unless the user clearly changes it. Use only facts from the reference. Do not invent anything. Only say "I am not sure" if the reference is empty.'
      },
      // Earlier turns, so the model knows the conversation
      ...history.slice(-6).map(m => ({role: m.role, content: m.content})),
      {
        role: 'user',
        content: context
          ? `Reference:\n${context}\n\nQuestion: ${latestText}`
          : `Question: ${latestText}`
      }
    ];

	const r = await gen(chat, {
	  max_new_tokens: 900,
	  do_sample: false,
	  repetition_penalty: 1.2,
	  no_repeat_ngram_size: 4,
	  streamer
	});
	const clean = dedupeSentences(r[0].generated_text.at(-1).content);
	postMessage({id, done: true, text: clean});
  } catch (err) {
    console.error('AI worker error:', err);
	const clean = dedupeSentences(r[0].generated_text.at(-1).content);
	postMessage({id, done: true, text: clean});
  }
};