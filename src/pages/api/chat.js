import { runHybridAgent } from '../../lib/agentEngine.js';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 25;
const ipBuckets = new Map();

export function getClientIp(request, clientAddress) {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) {
    const first = fwd.split(',')[0].trim();
    if (first) return first;
  }
  return clientAddress || 'unknown';
}

export function checkRateLimit(ip, now = Date.now()) {
  const cutoff = now - RATE_WINDOW_MS;
  const recent = (ipBuckets.get(ip) || []).filter((ts) => ts > cutoff);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  if (ipBuckets.size > 5000) {
    for (const [k, list] of ipBuckets.entries()) {
      if (!list.some((ts) => ts > cutoff)) ipBuckets.delete(k);
    }
  }
  return true;
}

export function sanitizeMessages(rawMessages) {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages.slice(-20).map((m) => ({
    role: m?.role === 'assistant' ? 'assistant' : 'user',
    content: String(m?.content || '').slice(0, 600)
  }));
}

export async function POST({ request, clientAddress }) {
  try {
    const ip = getClientIp(request, clientAddress);
    if (!checkRateLimit(ip)) {
      return new Response(
        JSON.stringify({
          reply: 'Alcanzaste el límite temporal de consultas en el chat (25 cada 10 minutos). Intentá nuevamente en unos minutos o explorá el catálogo directamente.',
          recommendedIds: [],
          action: null
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await request.json();
    const messages = sanitizeMessages(body?.messages);
    const result = await runHybridAgent(messages);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        reply: 'Tuve un problema técnico al procesar tu consulta. Podés explorar el catálogo o intentarlo nuevamente.',
        recommendedIds: [],
        action: null
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
