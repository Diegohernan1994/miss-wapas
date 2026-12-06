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
      id: 'domicilio-estandar',
      label: 'Envío a Domicilio (Todo el País · Andreani / Correo)',
      eta: '3 a 6 días hábiles',
      price: 8900
    },
    sucursalCorreo: {
      id: 'sucursal-correo',
      label: 'Retiro en Sucursal Andreani / Correo Argentino',
      eta: '2 a 5 días hábiles',
      price: 6500
    },
    envioPrioritario: {
      id: 'envio-prioritario',
      label: 'Envío Prioritario / Moto Mensajería Express',
      eta: '24 a 48 hs hábiles',
      price: 4900
    }
  }
};
