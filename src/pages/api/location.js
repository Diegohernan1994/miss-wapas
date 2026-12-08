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

export async function GET({ request, clientAddress }) {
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
