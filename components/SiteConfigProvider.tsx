
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { SITE_CONFIG, type SiteConfig } from '@/lib/site-config';
import { mergeSiteConfig } from '@/lib/portfolio-helpers';

interface SiteConfigContextValue {
  config: SiteConfig;
}

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

export function SiteConfigProvider({
  initialConfig,
  children,
}: {
  initialConfig?: SiteConfig;
  children: React.ReactNode;
}) {
  const [config, setConfig] = useState<SiteConfig>(
    () => initialConfig || SITE_CONFIG,
  );

  useEffect(() => {
    let cancelled = false;

    fetch('/api/profile', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        const result = data as Partial<SiteConfig> | null;

        if (!cancelled && result) {
          setConfig(mergeSiteConfig(SITE_CONFIG, result));
        }
      })
      .catch(() => {
        // Keep initialConfig on network failure
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.title = `${config.namaLengkap} — Portofolio Pribadi`;
  }, [config.namaLengkap]);

  const value = useMemo<SiteConfigContextValue>(() => ({ config }), [config]);

  return (
    <SiteConfigContext.Provider value={value}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);

  if (!ctx) {
    throw new Error('useSiteConfig must be used inside SiteConfigProvider');
  }

  return ctx;
}
