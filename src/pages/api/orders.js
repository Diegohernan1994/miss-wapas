export async function POST({ request }) {
  const baseUrl = (process.env.ARIEL_URL || 'http://127.0.0.1:4567').replace(/\/+$/, '');
  try {
    const body = await request.json();
    const res = await fetch(`${baseUrl}/api/public/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ error: 'Respuesta inválida del servidor de pedidos' }));
    return new Response(JSON.stringify(data), {
      status: res.status,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: 'No se pudo conectar con el servidor de pedidos. Intentá nuevamente en unos segundos.' }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
