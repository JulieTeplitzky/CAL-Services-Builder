// app/api/services/route.js
import { getServices, dataMode } from '../../../lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const services = await getServices();
  return Response.json({ mode: dataMode(), count: services.length, services });
}
