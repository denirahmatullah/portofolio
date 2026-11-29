import PortfolioClient from '@/components/PortfolioClient';
import { readPersistedSiteConfig } from '@/lib/server-storage';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialConfig = await readPersistedSiteConfig();
  return <PortfolioClient initialConfig={initialConfig} />;
}
