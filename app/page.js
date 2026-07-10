// app/page.js
import Dashboard from './Dashboard';
import { getServices, dataMode } from '../lib/data';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const services = await getServices();
  return <Dashboard services={services} mode={dataMode()} />;
}
