export async function POST({ request }) {
  const baseUrl = (process.env.ARIEL_URL || 'http://127.0.0.1:4567').replace(/\/+$/, '');
  try {
    const body = await request.json();
    const res = await fetch(`${baseUrl}/api/public/shipping-quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ error: 'No se pudo cotizar el envío' }));
    return new Response(JSON.stringify(data), {
      status: res.status,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Servicio de cotización temporalmente no disponible' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
