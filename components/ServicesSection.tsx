'use client';

import { ArrowUpRight, Code2, Compass, TrendingUp } from 'lucide-react';
import {
  buildServiceWhatsAppLink,
  formatEditorialIndex,
} from '@/lib/portfolio-helpers';
import { useSiteConfig } from './SiteConfigProvider';

const SERVICE_ICONS = [Code2, TrendingUp, Compass];

export default function ServicesSection() {
  const { config } = useSiteConfig();
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);

    const rotateX = ((y / rect.height) - 0.5) * -6;
    const rotateY = ((x / rect.width) - 0.5) * 6;
    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.transform =
      'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <section
      id="layanan"
      className="relative border-t border-white/[0.06] bg-[#070709] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl" data-services-header>
          <p className="font-mono text-xs font-medium tracking-wider text-[#D4AF37]">
            02. Layanan Profesional
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-[#F7F6F2] text-balance sm:text-4xl">
            Solusi Digital Terpadu untuk Pertumbuhan Bisnis Anda
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#A9A8A2]">
            Setiap layanan dirancang khusus untuk menjawab tantangan nyata—mulai
            dari fondasi website yang kokoh hingga strategi visibilitas jangka panjang.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {config.layanan.map((service, index) => {
            const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];
            const inquiryHref = buildServiceWhatsAppLink(
              config.linkWhatsApp,
              service.judul,
            );

            return (
              <div
                key={`${service.judul}-${index}`}
                data-service-card
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="glass-surface service-card-tilt group relative flex flex-col justify-between overflow-hidden rounded-2xl p-8 hover:border-[#D4AF37]/40"
              >
                <div className="service-card-spotlight absolute inset-0" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-medium text-[#D4AF37]">
                      {formatEditorialIndex(index)}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-[#E5C158] transition-colors duration-200 group-hover:border-[#D4AF37]/40 group-hover:bg-[#D4AF37]/10">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>

                  <h3 className="mt-8 font-display text-2xl font-semibold text-[#F7F6F2]">
                    {service.judul}
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-[#B3B1A9]">
                    {service.deskripsi}
                  </p>
                </div>

                <div className="relative z-10 mt-8 border-t border-white/[0.08] pt-5">
                  <a
                    href={inquiryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#E5C158] transition-colors duration-200 hover:text-[#F4DC94] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
                  >
                    <span>Diskusikan Layanan</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
