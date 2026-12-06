import { getStoreData } from '../../lib/arielStore.js';

export async function GET() {
  const data = await getStoreData();
  return new Response(
    JSON.stringify({
      ok: true,
      brand: data.storeConfig.brandName,
      productsCount: data.products.length,
      arielSource: data.source
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
      }
    }
  );
}
