// Worker phục vụ site tĩnh html/ và API trợ lý ảo POST /api/chat (Claude Sonnet).
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM } from './prompt.js';

const MODEL = 'claude-sonnet-5-6';
const MAX_BODY = 32_000;
const MAX_QUESTION = 500;
const MAX_REPLY = 4_000;
const MAX_TURNS = 9; // 4 lượt hỏi đáp gần nhất + câu hỏi mới

const json = (data, status) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

/** Kiểm tra lịch sử chat do trình duyệt gửi lên; trả về null nếu không hợp lệ. */
export const parseMessages = raw => {
  let body;
  try { body = JSON.parse(raw); } catch { return null; }
  const list = body?.messages;
  if (!Array.isArray(list) || !list.length || list.length > MAX_TURNS) return null;
  const messages = [];
  for (const [i, m] of list.entries()) {
    const role = i % 2 ? 'assistant' : 'user';
    const content = typeof m?.content === 'string' ? m.content.trim() : '';
    if (m?.role !== role || !content || content.length > (role === 'user' ? MAX_QUESTION : MAX_REPLY)) return null;
    messages.push({ role, content });
  }
  return messages.at(-1).role === 'user' ? messages : null;
};

const readBody = async request => {
  if (Number(request.headers.get('content-length')) > MAX_BODY || !request.body) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body) {
    size += chunk.byteLength;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  return new TextDecoder().decode(await new Blob(chunks).arrayBuffer());
};

const chat = async (request, env) => {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  // Chỉ nhận yêu cầu từ chính website này
  if (request.headers.get('origin') !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403);
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'not_configured' }, 503);

  const { success } = await env.CHAT_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'local' });
  if (!success) return json({ error: 'rate_limited' }, 429);

  const raw = await readBody(request);
  const messages = raw && parseMessages(raw);
  if (!messages) return json({ error: 'bad_request' }, 400);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 30_000 });
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 3000,
    output_config: { effort: 'low' },
    system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
    messages,
    // Nếu bộ lọc an toàn từ chối nhầm, API tự chuyển sang mô hình dự phòng
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });

  const events = stream[Symbol.asyncIterator]();
  const nextText = async () => {
    for (;;) {
      const { done, value } = await events.next();
      if (done) return null;
      if (value.type === 'content_block_delta' && value.delta.type === 'text_delta') return value.delta.text;
    }
  };

  // Chờ chữ đầu tiên rồi mới trả 200, để lỗi API vẫn thành mã lỗi và trình duyệt dùng câu trả lời soạn sẵn
  let first;
  try {
    first = await nextText();
  } catch (e) {
    const status = e instanceof Anthropic.APIError ? e.status : undefined;
    console.error(JSON.stringify({ at: 'chat', status, error: e instanceof Error ? e.name : 'unknown' }));
    return json({ error: 'upstream' }, 502);
  }
  if (first === null) return json({ error: 'no_answer' }, 502);

  const encoder = new TextEncoder();
  return new Response(new ReadableStream({
    start(controller) { controller.enqueue(encoder.encode(first)); },
    async pull(controller) {
      try {
        const t = await nextText();
        if (t !== null) { controller.enqueue(encoder.encode(t)); return; }
        const { usage, stop_reason } = await stream.finalMessage();
        console.log(JSON.stringify({ at: 'chat', stop_reason, in: usage.input_tokens, cache_read: usage.cache_read_input_tokens, cache_write: usage.cache_creation_input_tokens, out: usage.output_tokens }));
        controller.close();
      } catch (e) {
        console.error(JSON.stringify({ at: 'chat_stream', error: e instanceof Error ? e.name : 'unknown' }));
        controller.error(e);
      }
    },
    cancel() { stream.abort(); },
  }), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
};

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/chat') {
      try {
        return await chat(request, env);
      } catch (e) {
        console.error(JSON.stringify({ at: 'chat_unhandled', error: e instanceof Error ? e.message : 'unknown' }));
        return json({ error: 'internal' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
