# Miss Wapas — Guía de Despliegue en EasyPanel

Tienda SSR en Astro 5 (`@astrojs/node`) conectada en vivo con **Ariel** para catálogo, precios, stock, políticas y reglas del Asesor IA.

## 1. Preparación del repositorio
- Subir la carpeta `miss-wapas-demo` a su repositorio Git (por ejemplo `Diegohernan1994/miss-wapas`).
- **Nunca subir archivos `.env` ni claves privadas (`OPENAI_API_KEY`) a Git.** Usar únicamente `.env.example` como plantilla.

## 2. Crear el servicio en EasyPanel
1. Crear un nuevo servicio tipo **App** apuntando al repositorio de **Miss Wapas**.
2. Seleccionar construcción mediante **Dockerfile** (raíz del servicio).
3. Configurar el **puerto interno** en **`4322`** y asignar el dominio HTTPS definitivo de la tienda (por ejemplo `https://misswapas.gdtwo.com`).

## 3. Variables de entorno en EasyPanel
| Variable | Valor | Notas |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | Escucha en todas las interfaces del contenedor |
| `PORT` | `4322` | Puerto interno configurado en EasyPanel |
| `ARIEL_URL` | `https://ariel.gdtwo.com` | URL de Ariel (también puede usarse su URL interna de red en EasyPanel) |
| `OPENAI_API_KEY` | *(Opcional)* | Si se define, el Asesor IA responde con OpenAI; si se omite, usa el motor local ($0) |
| `OPENAI_MODEL` | `gpt-4.1-mini` | Modelo usado por el Asesor IA cuando hay `OPENAI_API_KEY` |

## 4. Conectar con Ariel y verificar salud
1. En el servicio **Ariel** (`https://ariel.gdtwo.com`), agregar el dominio público de Miss Wapas en `STORE_ALLOWED_ORIGINS` separado por coma (ej.: `https://tienda-marcos.pages.dev,https://misswapas.gdtwo.com`).
2. Desplegar ambos servicios.
3. Verificar el endpoint de salud de Miss Wapas abriendo:
   `https://TU-DOMINIO-MISS-WAPAS/api/health`
   Debe devolver HTTP `200` con `"ok": true` y `"arielSource": "ariel"`.
4. Probar en vivo:
   - Editar un precio o stock en Ariel (**Herramientas → 4. Tienda Web & Agente IA**) y recargar la tienda para confirmar la actualización inmediata.
   - Probar el Asesor IA (`/api/chat`, protegido con límite de 25 consultas cada 10 minutos por IP) consultando por `Almohada Fresh Gel` (sin stock) y pidiendo el `Pack Cama Lista` hacia `/pago`.
