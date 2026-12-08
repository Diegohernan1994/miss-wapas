import { STORE_CONFIG } from '../data/storeConfig.js';
import { PRODUCTS, CATEGORIES } from '../data/products.js';

const DEFAULT_AGENT_CONFIG = {
  agentName: 'Asesora Miss Wapas IA',
  welcomeMessage:
    '¡Hola! Soy la asesora virtual de Miss Wapas (envíos a todo el país). Puedo ayudarte a comparar densidades de almohadas, hilos de sábanas, recomendarte un combo o llevarte directo a pagar.',
  rules: [
    'Responder únicamente con los datos oficiales del catálogo y políticas cargadas desde Ariel; nunca inventar precios, medidas, colores ni stock.',
    'Responder únicamente a lo que preguntó el cliente sin mezclar temas no consultados.',
    'Si un producto figura Sin Stock, informarlo claramente, no enviarlo al checkout y ofrecer sus alternativas en stock.',
    'Si el usuario pide comprar un producto o combo en stock, enviarlo directo a /pago.',
    'Destacar Compra Protegida de Mercado Pago (pagando con sesión iniciada en MP: crédito hasta 3 cuotas sin interés, débito o dinero en cuenta, con respaldo hasta 28 días si el pedido no llega) y 15% OFF por Transferencia Bancaria.',
    'Explicar que la entrega es dentro de los 7 días hábiles según el correo, y que al comprar el cliente recibe seguimiento automático por WhatsApp: bienvenida con Nº de pedido, código/link de seguimiento al despachar (Correo Argentino o PedidosYa en Córdoba), aviso cuando está en reparto y confirmación cuando la empresa de correo nos confirma oficialmente que el pedido fue recibido.'
  ]
};

export async function getStoreData() {
  const baseUrl = (process.env.ARIEL_URL || 'http://127.0.0.1:4567').replace(/\/+$/, '');
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1200);
    const res = await fetch(`${baseUrl}/api/public/store-data`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' }
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const storeConfig =
        data.storefrontConfig && Object.keys(data.storefrontConfig).length > 0
          ? { ...STORE_CONFIG, ...data.storefrontConfig }
          : STORE_CONFIG;
      const products =
        Array.isArray(data.storeCatalog) && data.storeCatalog.length > 0
          ? data.storeCatalog
          : PRODUCTS;
      const agentConfig =
        data.storeAgentConfig && Object.keys(data.storeAgentConfig).length > 0
          ? { ...DEFAULT_AGENT_CONFIG, ...data.storeAgentConfig }
          : DEFAULT_AGENT_CONFIG;

      return {
        storeConfig,
        products,
        categories: CATEGORIES,
        agentConfig,
        source: 'ariel'
      };
    }
  } catch {
    // Fallback silencioso a datos locales si Ariel no está encendido
  }

  return {
    storeConfig: STORE_CONFIG,
    products: PRODUCTS,
    categories: CATEGORIES,
    agentConfig: DEFAULT_AGENT_CONFIG,
    source: 'fallback'
  };
}
