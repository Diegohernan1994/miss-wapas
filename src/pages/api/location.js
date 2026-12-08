const AR_CITY_ZIP_MAP = {
  cordoba: '5000',
  'buenos aires': '1000',
  'autonomous city of buenos aires': '1000',
  caba: '1000',
  rosario: '2000',
  'santa fe': '3000',
  mendoza: '5500',
  'san miguel de tucuman': '4000',
  tucuman: '4000',
  salta: '4400',
  'la plata': '1900',
  'mar del plata': '7600',
  neuquen: '8300',
  bariloche: '8400',
  'san carlos de bariloche': '8400',
  corrientes: '3400',
  posadas: '3300',
  resistencia: '3500',
  parana: '3100',
  'san juan': '5400',
  'san luis': '5700',
  'bahia blanca': '8000',
  'rio cuarto': '5800',
  'villa carlos paz': '5152',
  'villa maria': '5900',
  ushuaia: '9410',
  'comodoro rivadavia': '9000',
  'rio gallegos': '9400',
  jujuy: '4600',
  'san salvador de jujuy': '4600',
  'santiago del estero': '4200',
  catamarca: '4700',
  'la rioja': '5300',
  formosa: '3600',
  'santa rosa': '6300',
};

const AR_REGION_ZIP_MAP = {
  cordoba: '5000',
  'buenos aires': '1704',
  'ciudad autonoma de buenos aires': '1000',
  'santa fe': '2000',
  mendoza: '5500',
  tucuman: '4000',
  salta: '4400',
  misiones: '3300',
  corrientes: '3400',
  chaco: '3500',
  'entre rios': '3100',
  neuquen: '8300',
  'rio negro': '8400',
  chubut: '9000',
  'santa cruz': '9400',
  'tierra del fuego': '9410',
  jujuy: '4600',
  'san juan': '5400',
  'san luis': '5700',
  'la pampa': '6300',
  'santiago del estero': '4200',
  catamarca: '4700',
  'la rioja': '5300',
  formosa: '3600',
};

const AR_PROVINCE_ES_MAP = {
  cordoba: 'Córdoba',
  'buenos aires': 'Buenos Aires',
  'autonomous city of buenos aires': 'Ciudad Autónoma de Buenos Aires',
  'ciudad autonoma de buenos aires': 'Ciudad Autónoma de Buenos Aires',
  'federal capital': 'Ciudad Autónoma de Buenos Aires',
  'capital federal': 'Ciudad Autónoma de Buenos Aires',
  caba: 'Ciudad Autónoma de Buenos Aires',
  'santa fe': 'Santa Fe',
  mendoza: 'Mendoza',
  tucuman: 'Tucumán',
  salta: 'Salta',
  misiones: 'Misiones',
  corrientes: 'Corrientes',
  chaco: 'Chaco',
  'entre rios': 'Entre Ríos',
  neuquen: 'Neuquén',
  'rio negro': 'Río Negro',
  chubut: 'Chubut',
  'santa cruz': 'Santa Cruz',
  'tierra del fuego': 'Tierra del Fuego',
  jujuy: 'Jujuy',
  'san juan': 'San Juan',
  'san luis': 'San Luis',
  'la pampa': 'La Pampa',
  'santiago del estero': 'Santiago del Estero',
  catamarca: 'Catamarca',
  'la rioja': 'La Rioja',
  formosa: 'Formosa',
};

const AR_CITY_ES_MAP = {
  cordoba: 'Córdoba',
  'buenos aires': 'Buenos Aires',
  'autonomous city of buenos aires': 'Ciudad Autónoma de Buenos Aires',
  'ciudad autonoma de buenos aires': 'Ciudad Autónoma de Buenos Aires',
  'san miguel de tucuman': 'San Miguel de Tucumán',
  tucuman: 'Tucumán',
  neuquen: 'Neuquén',
  parana: 'Paraná',
  'bahia blanca': 'Bahía Blanca',
  'rio cuarto': 'Río Cuarto',
  'villa maria': 'Villa María',
  'rio gallegos': 'Río Gallegos',
  'san carlos de bariloche': 'San Carlos de Bariloche',
  'san salvador de jujuy': 'San Salvador de Jujuy',
};

function norm(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function localizeArProvince(raw) {
  const cleaned = String(raw || '')
    .replace(/\bprovince\b/gi, '')
    .replace(/\bstate\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const key = norm(cleaned);
  if (AR_PROVINCE_ES_MAP[key]) return AR_PROVINCE_ES_MAP[key];
  for (const [k, v] of Object.entries(AR_PROVINCE_ES_MAP)) {
    if (key.includes(k)) return v;
  }
  return cleaned;
}

function localizeArCity(raw) {
  const cleaned = String(raw || '')
    .replace(/\bprovince\b/gi, '')
    .replace(/\bcity\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  const key = norm(cleaned);
  if (AR_CITY_ES_MAP[key]) return AR_CITY_ES_MAP[key];
  return cleaned;
}

function extractClientIp(request, clientAddress) {
  const candidates = [
    request.headers.get('cf-connecting-ip'),
    request.headers.get('x-real-ip'),
    request.headers.get('x-forwarded-for')?.split(',')[0],
    clientAddress,
  ];
  for (const raw of candidates) {
    const ip = String(raw || '').trim();
    if (!ip) continue;
    if (ip === '::1' || ip === '127.0.0.1' || ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('172.16.')) {
      continue;
    }
    return ip;
  }
  return '';
}

function resolveArZip(rawPostal, city, region) {
  const digits = String(rawPostal || '').replace(/\D+/g, '').slice(0, 4);
  if (digits.length === 4) return digits;
  const c = norm(city);
  if (AR_CITY_ZIP_MAP[c]) return AR_CITY_ZIP_MAP[c];
  for (const [k, v] of Object.entries(AR_CITY_ZIP_MAP)) {
    if (c.includes(k)) return v;
  }
  const r = norm(region);
  if (AR_REGION_ZIP_MAP[r]) return AR_REGION_ZIP_MAP[r];
  for (const [k, v] of Object.entries(AR_REGION_ZIP_MAP)) {
    if (r.includes(k)) return v;
  }
  return '1000';
}

const AR_ZIP_EXACT_MAP = {
  1000: { city: 'Ciudad Autónoma de Buenos Aires', region: 'Ciudad Autónoma de Buenos Aires' },
  1425: { city: 'Ciudad Autónoma de Buenos Aires', region: 'Ciudad Autónoma de Buenos Aires' },
  1900: { city: 'La Plata', region: 'Buenos Aires' },
  2000: { city: 'Rosario', region: 'Santa Fe' },
  3000: { city: 'Santa Fe', region: 'Santa Fe' },
  3100: { city: 'Paraná', region: 'Entre Ríos' },
  3300: { city: 'Posadas', region: 'Misiones' },
  3400: { city: 'Corrientes', region: 'Corrientes' },
  3500: { city: 'Resistencia', region: 'Chaco' },
  3600: { city: 'Formosa', region: 'Formosa' },
  4000: { city: 'San Miguel de Tucumán', region: 'Tucumán' },
  4200: { city: 'Santiago del Estero', region: 'Santiago del Estero' },
  4400: { city: 'Salta', region: 'Salta' },
  4600: { city: 'San Salvador de Jujuy', region: 'Jujuy' },
  4700: { city: 'Catamarca', region: 'Catamarca' },
  5000: { city: 'Ciudad de Córdoba', region: 'Córdoba' },
  5152: { city: 'Villa Carlos Paz', region: 'Córdoba' },
  5300: { city: 'La Rioja', region: 'La Rioja' },
  5400: { city: 'San Juan', region: 'San Juan' },
  5500: { city: 'Mendoza', region: 'Mendoza' },
  5700: { city: 'San Luis', region: 'San Luis' },
  5800: { city: 'Río Cuarto', region: 'Córdoba' },
  5900: { city: 'Villa María', region: 'Córdoba' },
  6300: { city: 'Santa Rosa', region: 'La Pampa' },
  7600: { city: 'Mar del Plata', region: 'Buenos Aires' },
  8000: { city: 'Bahía Blanca', region: 'Buenos Aires' },
  8300: { city: 'Neuquén', region: 'Neuquén' },
  8400: { city: 'San Carlos de Bariloche', region: 'Río Negro' },
  9000: { city: 'Comodoro Rivadavia', region: 'Chubut' },
  9400: { city: 'Río Gallegos', region: 'Santa Cruz' },
  9410: { city: 'Ushuaia', region: 'Tierra del Fuego' },
};

function resolveArLocationByZip(rawZip) {
  const digits = String(rawZip || '').replace(/\D+/g, '').slice(0, 4);
  if (digits.length !== 4) return null;
  const n = parseInt(digits, 10);
  if (AR_ZIP_EXACT_MAP[n]) return AR_ZIP_EXACT_MAP[n];
  if (n >= 1000 && n <= 1499) {
    return { city: 'Ciudad Autónoma de Buenos Aires', region: 'Ciudad Autónoma de Buenos Aires' };
  }
  if (n >= 5000 && n <= 5023) {
    return { city: 'Ciudad de Córdoba', region: 'Córdoba' };
  }
  if (n >= 2000 && n <= 2099) {
    return { city: 'Rosario', region: 'Santa Fe' };
  }
  if ((n >= 1600 && n <= 1999) || (n >= 2700 && n <= 2999) || (n >= 6000 && n <= 6299) || (n >= 6400 && n <= 8199)) {
    return { city: '', region: 'Buenos Aires' };
  }
  if ((n >= 2100 && n <= 2699) || (n >= 3000 && n <= 3099)) {
    return { city: '', region: 'Santa Fe' };
  }
  if (n >= 3100 && n <= 3299) return { city: '', region: 'Entre Ríos' };
  if (n >= 3300 && n <= 3399) return { city: '', region: 'Misiones' };
  if (n >= 3400 && n <= 3499) return { city: '', region: 'Corrientes' };
  if ((n >= 3500 && n <= 3599) || (n >= 3700 && n <= 3799)) return { city: '', region: 'Chaco' };
  if (n >= 3600 && n <= 3699) return { city: '', region: 'Formosa' };
  if (n >= 4000 && n <= 4199) return { city: '', region: 'Tucumán' };
  if (n >= 4200 && n <= 4399) return { city: '', region: 'Santiago del Estero' };
  if (n >= 4400 && n <= 4599) return { city: '', region: 'Salta' };
  if (n >= 4600 && n <= 4699) return { city: '', region: 'Jujuy' };
  if (n >= 4700 && n <= 4799) return { city: '', region: 'Catamarca' };
  if ((n >= 5024 && n <= 5299) || (n >= 5800 && n <= 5999)) return { city: '', region: 'Córdoba' };
  if (n >= 5300 && n <= 5399) return { city: '', region: 'La Rioja' };
  if (n >= 5400 && n <= 5499) return { city: '', region: 'San Juan' };
  if (n >= 5500 && n <= 5699) return { city: '', region: 'Mendoza' };
  if (n >= 5700 && n <= 5799) return { city: '', region: 'San Luis' };
  if (n >= 6300 && n <= 6399) return { city: '', region: 'La Pampa' };
  if (n >= 8200 && n <= 8399) return { city: '', region: 'Neuquén' };
  if (n >= 8400 && n <= 8599) return { city: '', region: 'Río Negro' };
  if (n >= 9000 && n <= 9299) return { city: '', region: 'Chubut' };
  if (n >= 9300 && n <= 9409) return { city: '', region: 'Santa Cruz' };
  if (n >= 9410 && n <= 9499) return { city: '', region: 'Tierra del Fuego' };
  return null;
}

export async function GET({ request, clientAddress }) {
  const reqUrl = new URL(request.url);
  const queryZip = String(reqUrl.searchParams.get('zip') || '').replace(/\D+/g, '').slice(0, 4);
  if (queryZip.length === 4) {
    const resolved = resolveArLocationByZip(queryZip);
    return new Response(
      JSON.stringify({
        ok: true,
        detected: true,
        city: resolved?.city || '',
        region: resolved?.region || '',
        zipCode: queryZip,
        countryCode: 'AR',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=3600' } }
    );
  }

  const ip = extractClientIp(request, clientAddress);
  const url = ip ? `https://ipwho.is/${encodeURIComponent(ip)}` : 'https://ipwho.is/';
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'MissWapasStore/1.0' },
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success !== false) {
        const isAR = String(data.country_code || 'AR').toUpperCase() === 'AR';
        const rawCity = isAR ? (data.city || data.region || 'Buenos Aires') : 'Buenos Aires';
        const rawRegion = isAR ? (data.region || '') : 'Buenos Aires';
        const city = localizeArCity(rawCity) || 'Buenos Aires';
        const region = localizeArProvince(rawRegion) || city;
        const zipCode = isAR ? resolveArZip(data.postal, city, region) : '1000';
        return new Response(
          JSON.stringify({
            ok: true,
            detected: true,
            city,
            region,
            zipCode,
            countryCode: data.country_code || 'AR',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=1800' } }
        );
      }
    }
  } catch {
    // fallback silencioso
  }

  return new Response(
    JSON.stringify({
      ok: true,
      detected: false,
      city: 'Córdoba',
      region: 'Córdoba',
      zipCode: '5000',
      countryCode: 'AR',
    }),
    { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=300' } }
  );
}
