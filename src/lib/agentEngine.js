import { getStoreData } from './arielStore.js';

function formatARS(num) {
  return '$' + Number(num).toLocaleString('es-AR');
}

function getTransferPrice(price, discountPct) {
  return Math.round(price * (1 - (discountPct || 15) / 100));
}

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const PRODUCT_KEYWORDS = [
  { id: 'almohada-visco-gel-fresca', keys: ['fresh gel', 'gel frio', 'placa de gel', 'gel'] },
  { id: 'almohada-visco-soft-baja', keys: ['soft cloud', 'baja densidad', '35 kg', 'suave', 'boca abajo'] },
  { id: 'almohada-visco-equilibrio-media', keys: ['equilibrio', 'densidad media', '45 kg', 'intermedia'] },
  { id: 'almohada-visco-cervical-alta', keys: ['cervical', 'ortopedica', 'alta densidad', '60 kg', 'doble altura', 'doble onda', 'contractura'] },
  { id: 'almohada-entrepiernas-visco', keys: ['entrepierna', 'rodilla', 'ciatico', 'lumbar', 'embarazada'] },
  { id: 'acolchado-microfibra-1plaza', keys: ['acolchado microfibra', 'reversible', '1 plaza', '1 1/2', 'media plaza'] },
  { id: 'acolchado-corderito-2plazas', keys: ['corderito', 'sherpa', 'invierno', 'friolent'] },
  { id: 'acolchado-plumon-algodon-2plazas', keys: ['nordico', 'edredon', 'plumon', 'hotelero'] },
  { id: 'sabanas-microfibra-1plaza', keys: ['sabana microfibra', 'sabanas microfibra', 'tacto petalo', 'economica'] },
  { id: 'sabanas-percal-200-2plazas', keys: ['percal 200', 'percal', '200 hilos'] },
  { id: 'sabanas-saten-300-2plazas', keys: ['saten', '300 hilos', 'algodon peinado'] },
  { id: 'cubrecolchon-impermeable-2plazas', keys: ['cubrecolchon', 'protector', 'impermeable', 'bamboo', 'bambu'] },
  { id: 'topper-viscoelastico-2plazas', keys: ['topper', 'sobrecolchon', '5 cm', 'colchon duro'] },
  { id: 'cover-verano-waffle-2plazas', keys: ['cover', 'colcha', 'verano', 'waffle', 'manta'] },
  { id: 'juego-toallas-hotelero-500g', keys: ['toalla', 'toallon', 'bano', '500 g'] },
  { id: 'pack-cama-lista-2plazas', keys: ['pack', 'combo', 'cama lista', 'cama completa'] }
];

function matchProducts(normMsg, products) {
  const hits = [];
  for (const p of products) {
    const nName = normalize(p.nombre);
    if (normMsg.includes(nName)) {
      hits.push(p);
      continue;
    }
    const kwEntry = PRODUCT_KEYWORDS.find((k) => k.id === p.id);
    if (kwEntry && kwEntry.keys.some((k) => normMsg.includes(k))) {
      hits.push(p);
    }
  }
  return hits;
}

export async function runHybridAgent(messages) {
  const storeData = await getStoreData();
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey && apiKey.trim().length > 10) {
    try {
      const llmResult = await runOpenAIAgent(messages, apiKey.trim(), storeData);
      if (llmResult) return llmResult;
    } catch (err) {
      console.error('OpenAI fallback activated:', err?.message || err);
    }
  }
  return runLocalAgent(messages, storeData);
}

async function runOpenAIAgent(messages, apiKey, storeData) {
  const { storeConfig, products, agentConfig } = storeData;
  const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';
  const discountPct = storeConfig.transferDiscountPercent ?? 15;
  const freeShip = storeConfig.freeShippingThreshold ?? 120000;
  const findProductById = (id) => products.find((p) => p.id === id);

  const catalogJson = JSON.stringify(
    products.map((p) => ({
      id: p.id,
      categoria: p.categoria,
      nombre: p.nombre,
      subtitulo: p.subtitulo,
      densidad: p.densidad,
      plazas: p.plazas,
      precioListaARS: p.precio,
      precioTransferenciaARS: getTransferPrice(p.precio, discountPct),
      stock: p.stock,
      alternativasSiSinStock: p.alternativas || [],
      descripcion: p.descripcion,
      uso: p.uso,
      recomendaciones: p.recomendaciones
    })),
    null,
    2
  );

  const customRules = Array.isArray(agentConfig?.rules) && agentConfig.rules.length
    ? agentConfig.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')
    : '';

  const systemPrompt = `Sos ${agentConfig?.agentName || 'la asesora comercial IA'} de "${storeConfig.brandName || 'Miss Wapas'}" (Blanquería & Descanso en Argentina, tienda 100% online con envíos a todo el país).
REGLAS ESTRICTAS DE ARIEL:
${customRules}

ENVÍOS, PAGOS Y CONFIANZA OFICIALES:
- Modalidad: Tienda online en Argentina con envíos a todo el país (sin showroom físico).
- Correos y plazos: Correo Argentino para todo el país e interior de Córdoba, y PedidosYa Envíos para entregas en Ciudad de Córdoba. El plazo estimado de entrega es dentro de los **7 días hábiles** según el correo. Envío gratis a todo el país desde $${Number(freeShip).toLocaleString('es-AR')}.
- Medios de pago:
  1) **Mercado Pago (Compra Protegida · Hasta 3 cuotas sin interés):** se paga en el sitio oficial de Mercado Pago con tarjeta de crédito en cuotas, débito o dinero en cuenta. Pagando con la sesión iniciada en tu cuenta de Mercado Pago contás con **Compra Protegida oficial** (si el pedido no llega o tiene algún problema, podés reclamar hasta 28 días desde tu app de Mercado Pago y te devuelven el dinero).
  2) **Transferencia Bancaria:** ${discountPct}% OFF aplicado al instante.
- Seguimiento paso a paso por WhatsApp: Al confirmar la compra, el cliente recibe automáticamente un **WhatsApp de bienvenida** con su número de pedido; cuando se despacha recibe el **código o link de seguimiento**; cuando el paquete está en reparto recibe un **aviso de que el pedido está cerca**; y finalmente, **cuando la empresa de correo nos confirma oficialmente que el pedido fue recibido**, enviamos la confirmación de entrega por WhatsApp. Además, el cliente puede seguir todo y reportar cualquier falla con fotos desde **/mi-cuenta**.
- Políticas de cambios y devoluciones configuradas en /como-comprar:
  Cambios: ${(storeConfig.exchangesPolicy || []).join(' ')}
  Devoluciones: ${(storeConfig.returnsPolicy || []).join(' ')}

CATÁLOGO OFICIAL (SINCRONIZADO DESDE ARIEL):
${catalogJson}

FORMATO DE RESPUESTA OBLIGATORIO (JSON válido):
{
  "reply": "Tu respuesta puntual...",
  "recommendedIds": ["id1"],
  "action": null
}
Cuando corresponda ir al pago directo de productos CON stock, reemplazá "action": null por { "type": "checkout", "items": [{ "id": "...", "qty": 1 }] }.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-8).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content || '')
        }))
      ]
    })
  });

  if (!response.ok) return null;
  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content;
  if (!raw) return null;
  const parsed = JSON.parse(raw);

  if (parsed.action?.type === 'checkout' && Array.isArray(parsed.action.items)) {
    const validItems = parsed.action.items
      .map((it) => ({ prod: findProductById(it.id), qty: Math.max(1, Number(it.qty) || 1) }))
      .filter((x) => x.prod && x.prod.stock);
    if (validItems.length === 0) parsed.action = null;
    else parsed.action.items = validItems.map((x) => ({ id: x.prod.id, qty: x.qty }));
  }

  return {
    reply: parsed.reply || '¿En qué te puedo ayudar hoy?',
    recommendedIds: Array.isArray(parsed.recommendedIds)
      ? parsed.recommendedIds.filter((id) => Boolean(findProductById(id)))
      : [],
    action: parsed.action || null,
    mode: 'openai',
    source: storeData.source
  };
}

function runLocalAgent(messages, storeData) {
  const { storeConfig, products } = storeData;
  const discountPct = storeConfig.transferDiscountPercent ?? 15;
  const freeShip = storeConfig.freeShippingThreshold ?? 120000;
  const findProductById = (id) => products.find((p) => p.id === id);

  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  const norm = normalize(lastUser?.content || '');

  const matched = matchProducts(norm, products);
  const wantsCheckout = /(comprar|pedir|llevame|llevar|pagar|pago|checkout|quiero la |quiero el |quiero un |mandame|agregar)/.test(norm);
  const asksDifference = /(diferencia|compar|cual conviene|mejor entre|vs|versus)/.test(norm);
  const asksCombo = /(combo|pack|cama lista|ahorro|oferta|descuento)/.test(norm);
  const asksShipping = /(envio|pais|correo|andreani|pedidosya|retiro|sucursal|demora|cuotas|transferencia)/.test(norm);
  const asksTrustOrMp = /(compra protegida|mercado pago|mercadopago|contrareembolso|contra reembolso|confianza|estafa|seguro|segura|miedo|whatsapp|seguimiento|tracking|rastreo)/.test(norm);
  const asksBuySteps = /(como comprar|proceso de compra|como hago para comprar|pasos para comprar)/.test(norm);
  const asksExchanges = /(cambio|cambiar)/.test(norm);
  const asksReturns = /(devolucion|devolver|reintegro|garantia|arrepentimiento)/.test(norm);

  const outOfStockHit = matched.find((p) => !p.stock);
  if (outOfStockHit) {
    const alts = (outOfStockHit.alternativas || []).map(findProductById).filter((a) => a && a.stock);
    const altLines = alts.map(
      (a) => `• **${a.nombre}** (${a.densidad}) — ${formatARS(a.precio)} lista / ${formatARS(getTransferPrice(a.precio, discountPct))} con ${discountPct}% OFF transferencia.`
    );
    return {
      reply: `En este momento la **${outOfStockHit.nombre}** se encuentra **SIN STOCK**, por lo que no puedo agregarla a tu compra.\n\nSegún nuestro catálogo disponible, te recomiendo estas alternativas en stock:\n${altLines.join('\n')}\n\n¿Querés que te lleve directo al pago con alguna de estas opciones?`,
      recommendedIds: alts.map((a) => a.id),
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  if (wantsCheckout && matched.length > 0) {
    const chosen = matched[0];
    return {
      reply: `¡Perfecto! Seleccioné **${chosen.nombre}** (${chosen.plazas}) a ${formatARS(chosen.precio)} precio de lista (o **${formatARS(getTransferPrice(chosen.precio, discountPct))}** pagando con ${discountPct}% OFF por transferencia).\n\nTe llevo directo a la página de pago para que elijas el envío a todo el país y confirmes tu pedido.`,
      recommendedIds: [chosen.id],
      action: { type: 'checkout', items: [{ id: chosen.id, qty: 1 }] },
      mode: 'local',
      source: storeData.source
    };
  }

  if (asksCombo) {
    const pack = findProductById('pack-cama-lista-2plazas') || products.find((p) => p.isCombo && p.stock);
    if (pack) {
      if (wantsCheckout) {
        return {
          reply: `¡Excelente elección! El **${pack.nombre}** sale **${formatARS(pack.precio)}** (o **${formatARS(getTransferPrice(pack.precio, discountPct))}** por transferencia) y tiene **envío gratis** a todo el país. Te llevo directo a pagar.`,
          recommendedIds: [pack.id],
          action: { type: 'checkout', items: [{ id: pack.id, qty: 1 }] },
          mode: 'local',
          source: storeData.source
        };
      }
      return {
        reply: `Te recomiendo nuestro **${pack.nombre}** (${formatARS(pack.precio)} lista / **${formatARS(getTransferPrice(pack.precio, discountPct))}** con ${discountPct}% OFF transferencia).\n\n${pack.descripcion}\n\n¿Querés que te lleve directo al pago con este combo?`,
        recommendedIds: [pack.id],
        action: null,
        mode: 'local',
        source: storeData.source
      };
    }
  }

  if (asksDifference) {
    if (norm.includes('almohada') || norm.includes('densidad')) {
      const pillows = products.filter((p) => p.categoria.toLowerCase().includes('almohada') && p.stock);
      return {
        reply: `Diferencias entre nuestras almohadas viscoelásticas en stock:\n${pillows.map((p) => `• **${p.nombre} (${p.densidad} — ${formatARS(p.precio)}):** ${p.uso}`).join('\n')}`,
        recommendedIds: pillows.slice(0, 3).map((p) => p.id),
        action: null,
        mode: 'local',
        source: storeData.source
      };
    }
    if (norm.includes('sabana') || norm.includes('hilo') || norm.includes('percal') || norm.includes('saten')) {
      const sheets = products.filter((p) => p.categoria.toLowerCase().includes('sábana') && p.stock);
      return {
        reply: `Diferencias entre nuestras líneas de sábanas:\n${sheets.map((p) => `• **${p.nombre} (${formatARS(p.precio)} · ${p.plazas}):** ${p.densidad}. ${p.uso}`).join('\n')}`,
        recommendedIds: sheets.map((p) => p.id),
        action: null,
        mode: 'local',
        source: storeData.source
      };
    }
    if (norm.includes('acolchado') || norm.includes('edredon') || norm.includes('corderito') || norm.includes('nordico')) {
      const duvets = products.filter((p) => p.categoria.toLowerCase().includes('acolchado') && p.stock);
      return {
        reply: `Diferencias entre nuestros acolchados:\n${duvets.map((p) => `• **${p.nombre} (${formatARS(p.precio)} · ${p.plazas}):** ${p.densidad}. ${p.uso}`).join('\n')}`,
        recommendedIds: duvets.map((p) => p.id),
        action: null,
        mode: 'local',
        source: storeData.source
      };
    }
  }

  if (norm.includes('costado') || norm.includes('cuello') || norm.includes('dolor') || norm.includes('contractura')) {
    const cervical = findProductById('almohada-visco-cervical-alta');
    const knee = findProductById('almohada-entrepiernas-visco');
    const recs = [cervical, knee].filter((x) => x && x.stock);
    if (recs.length) {
      return {
        reply: `Si dormís **de costado** o buscás aliviar el cuello:\n${recs.map((p) => `• **${p.nombre}** (${p.densidad}) — ${formatARS(p.precio)} (${formatARS(getTransferPrice(p.precio, discountPct))} transferencia).`).join('\n')}\n\n¿Querés que te lleve al pago con alguna?`,
        recommendedIds: recs.map((r) => r.id),
        action: null,
        mode: 'local',
        source: storeData.source
      };
    }
  }

  if (norm.includes('boca abajo') || norm.includes('blanda') || norm.includes('bajita')) {
    const soft = findProductById('almohada-visco-soft-baja');
    if (soft && soft.stock) {
      return {
        reply: `Para dormir **boca abajo** o si preferís una sensación mullida y baja (${soft.plazas}), te recomiendo la **${soft.nombre}** (${soft.densidad}) a ${formatARS(soft.precio)} (${formatARS(getTransferPrice(soft.precio, discountPct))} transferencia). ¿Te la preparo en la página de pago?`,
        recommendedIds: [soft.id],
        action: null,
        mode: 'local',
        source: storeData.source
      };
    }
  }

  if (asksBuySteps && !asksExchanges && !asksReturns) {
    const steps = (storeConfig.howToBuySteps || []).map((s) => `${s.step}. **${s.title}:** ${s.text}`).join('\n');
    return {
      reply: steps || `Elegís tu producto, completás tus datos en **/pago**, elegís envío a todo el país (gratis desde ${formatARS(freeShip)}) y pagás con **${discountPct}% OFF transferencia** o 3 cuotas sin interés.`,
      recommendedIds: [],
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  if (asksExchanges && !asksReturns) {
    const lines = (storeConfig.exchangesPolicy || []).map((x) => `• ${x}`).join('\n');
    return {
      reply: `Nuestra política de **cambios**:\n${lines}`,
      recommendedIds: [],
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  if (asksReturns && !asksExchanges) {
    const lines = (storeConfig.returnsPolicy || []).map((x) => `• ${x}`).join('\n');
    return {
      reply: `Sobre **devoluciones y garantía**:\n${lines}`,
      recommendedIds: [],
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  if (asksExchanges && asksReturns) {
    return {
      reply: `**Cambios:**\n${(storeConfig.exchangesPolicy || []).map((x) => `• ${x}`).join('\n')}\n\n**Devoluciones:**\n${(storeConfig.returnsPolicy || []).map((x) => `• ${x}`).join('\n')}`,
      recommendedIds: [],
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  if (asksTrustOrMp) {
    return {
      reply: `En **Miss Wapas** comprás con total respaldo:\n• **Compra Protegida de Mercado Pago:** pagando desde tu cuenta de Mercado Pago (crédito en hasta **3 cuotas sin interés**, débito o dinero en cuenta) en el sitio oficial de MP, tu dinero queda cubierto hasta **28 días**: si el pedido no llega o tiene algún problema, Mercado Pago te devuelve el 100%.\n• **Plazo de entrega:** la entrega se realiza dentro de los **7 días hábiles** según el correo (Correo Argentino para todo el país e interior, y PedidosYa Envíos en Ciudad de Córdoba).\n• **Seguimiento automático por WhatsApp:** apenas comprás recibís un **WhatsApp de bienvenida** con tu Nº de pedido; al despachar te enviamos el **código o link de seguimiento**; te avisamos cuando tu pedido está **cerca / en reparto**; y **cuando la empresa de correo nos confirma oficialmente que el pedido fue recibido**, te llega la confirmación de entrega.\n• Además tenés **${discountPct}% OFF por Transferencia Bancaria** y tu panel en **/mi-cuenta** para ver el estado en vivo o enviar fotos si hubiera alguna falla.\n\n¿Querés que te ayude a elegir un producto o te llevo directo a /pago?`,
      recommendedIds: [],
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  if (asksShipping) {
    const rates = Object.values(storeConfig.shippingRates || {});
    return {
      reply: `Hacemos envíos a **todo el país** por **Correo Argentino** (y **PedidosYa Envíos** en Ciudad de Córdoba), con entrega estimada dentro de los **7 días hábiles** según el correo:\n${rates.map((r) => `• **${r.label}:** ${formatARS(r.price)} (${r.eta})`).join('\n')}\n\n• **Envío GRATIS** desde **${formatARS(freeShip)}**.\n• **Mercado Pago (Compra Protegida · hasta 3 cuotas sin interés)** o **${discountPct}% OFF por Transferencia**.\n• **Seguimiento por WhatsApp:** te avisamos al comprar, al despachar con tu código, cuando está en reparto y cuando **la empresa de correo nos confirma que el pedido fue recibido**.`,
      recommendedIds: [],
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  if (matched.length > 0) {
    const p = matched[0];
    return {
      reply: `Sobre **${p.nombre}** (${p.subtitulo}):\n• **Medidas / Calidad:** ${p.plazas} · ${p.densidad}\n• **Precio:** ${formatARS(p.precio)} lista (**${formatARS(getTransferPrice(p.precio, discountPct))}** con ${discountPct}% OFF transferencia)\n• **Uso:** ${p.uso}\n\n¿Querés que te lleve directo a la página de pago con este producto?`,
      recommendedIds: [p.id],
      action: null,
      mode: 'local',
      source: storeData.source
    };
  }

  return {
    reply: `¡Hola! Soy ${storeData.agentConfig?.agentName || 'la asesora de Miss Wapas'}. Contame qué estás buscando (almohadas viscoelásticas, acolchados, sábanas, cubrecolchones o combos) y te ayudo a elegir según nuestro catálogo oficial.`,
    recommendedIds: products.filter((p) => p.stock).slice(0, 2).map((p) => p.id),
    action: null,
    mode: 'local',
    source: storeData.source
  };
}
