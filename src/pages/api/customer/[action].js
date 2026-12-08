const COOKIE_NAME = 'mw_customer_token';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function getArielBaseUrl() {
  return (process.env.ARIEL_URL || 'http://127.0.0.1:4567').replace(/\/+$/, '');
}

function makeCookie(token, isSecure, clear = false) {
  const parts = [
    `${COOKIE_NAME}=${clear ? '' : encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${clear ? 0 : COOKIE_MAX_AGE}`,
  ];
  if (isSecure) parts.push('Secure');
  return parts.join('; ');
}

export async function GET({ params, cookies }) {
  const action = params.action;
  if (action !== 'me') {
    return new Response(JSON.stringify({ error: 'Acción no permitida' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  const token = cookies.get(COOKIE_NAME)?.value || '';
  if (!token) {
    return new Response(JSON.stringify({ authenticated: false, customer: null }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }
  try {
    const res = await fetch(`${getArielBaseUrl()}/api/customer/me`, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return new Response(JSON.stringify({ authenticated: false, customer: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });
    }
    return new Response(JSON.stringify({ authenticated: true, ...data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response(JSON.stringify({ authenticated: false, customer: null, error: 'Servidor temporalmente no disponible' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function POST({ params, request, cookies }) {
  const action = params.action;
  const allowed = new Set(['register', 'login', 'logout', 'profile', 'delete', 'claims']);
  if (!allowed.has(action)) {
    return new Response(JSON.stringify({ error: 'Acción no válida' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const token = cookies.get(COOKIE_NAME)?.value || '';
  const isSecure = request.url.startsWith('https://') || request.headers.get('x-forwarded-proto') === 'https';

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${getArielBaseUrl()}/api/customer/${action}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ error: 'Respuesta inválida del servidor' }));
    const outHeaders = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };

    if (res.ok && (action === 'register' || action === 'login') && data.token) {
      outHeaders['Set-Cookie'] = makeCookie(data.token, isSecure, false);
      delete data.token;
    } else if (action === 'logout' || (res.ok && action === 'delete')) {
      outHeaders['Set-Cookie'] = makeCookie('', isSecure, true);
    }

    return new Response(JSON.stringify(data), { status: res.status, headers: outHeaders });
  } catch {
    return new Response(JSON.stringify({ error: 'No se pudo conectar con el servidor de cuentas.' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
