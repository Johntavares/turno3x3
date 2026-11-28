import React, { useEffect, useRef } from 'react';
import { Card } from './Card';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdCardProps {
  /** ID do bloco de anúncio criado no painel do Google AdSense */
  adSlot?: string;
  /** Formato do anúncio (auto, horizontal, rectangle, fluid) */
  format?: 'auto' | 'horizontal' | 'rectangle' | 'fluid';
}

const ADSENSE_CLIENT_ID = 'ca-pub-5140224476422289';

/**
 * Componente de Anúncio Google AdSense para PWA (Web).
 * Renderiza o bloco oficial <ins class="adsbygoogle"> com proteção contra
 * inicialização duplicada em SPAs React.
 */
export const AdCard: React.FC<AdCardProps> = ({
  adSlot = '9928490703',
  format = 'auto',
}) => {
  const adRef = useRef<HTMLModElement | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    if (!adRef.current) return;

    // Evita re-push caso o elemento já tenha sido preenchido pelo AdSense
    if (adRef.current.getAttribute('data-adsbygoogle-status')) {
      return;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      initializedRef.current = true;
    } catch {
      // Silencioso caso bloqueador de anúncios esteja ativo ou script ainda carregando
    }
  }, [adSlot]);

  return (
    <Card className="overflow-hidden border border-slate-200/70 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/60 p-2.5 my-3">
      <div className="flex items-center justify-center mb-1.5">
        <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
          Publicidade
        </span>
      </div>

      <div className="min-h-[60px] w-full flex items-center justify-center overflow-hidden rounded-lg">
        <ins
          ref={adRef}
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: '60px' }}
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={adSlot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </Card>
  );
};
