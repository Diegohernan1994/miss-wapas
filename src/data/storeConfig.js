export const STORE_CONFIG = {
  brandName: 'Miss Wapas',
  tagline: 'Blanquería & Descanso · Envíos a Todo el País',
  location: 'Argentina',
  phoneDisplay: '+54 9 351 555-0192',
  whatsappNumber: '5493515550192',
  email: 'hola@misswapas.com.ar',
  hours: 'Lunes a Sábados de 9:00 a 20:00 hs',
  transferDiscountPercent: 15,
  freeShippingThreshold: 120000,
  shippingRates: {
    domicilioEstandar: {
      id: 'correo-domicilio',
      label: 'Correo Argentino a Domicilio (PAQ.AR Clásico)',
      eta: 'Dentro de los 7 días hábiles según correo',
      price: 15600
    },
    sucursalCorreo: {
      id: 'correo-sucursal',
      label: 'Retiro en Sucursal Correo Argentino (PAQ.AR)',
      eta: '2 a 5 días hábiles',
      price: 12400
    },
    envioPrioritario: {
      id: 'pedidosya-cordoba',
      label: 'PedidosYa Envíos (Solo Ciudad de Córdoba)',
      eta: 'Entrega en el día (2 a 4 hs)',
      price: 4900
    }
  }
};
