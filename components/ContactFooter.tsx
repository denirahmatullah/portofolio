'use client';

import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getPhoneTelHref, isSafeHttpUrl } from '@/lib/portfolio-helpers';
import { useSiteConfig } from './SiteConfigProvider';

export default function ContactFooter() {
  const { config } = useSiteConfig();
  const year = new Date().getFullYear();
  const safeWhatsAppHref = isSafeHttpUrl(config.linkWhatsApp)
    ? config.linkWhatsApp
    : 'https://wa.me/6281234567890';

  return (
    <footer
      id="kontak"
      className="relative border-t border-white/[0.08] bg-[#0B0C10] pt-24 pb-12"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div
          data-contact-reveal
          className="glass-surface rounded-2xl p-8 sm:p-12 lg:p-14"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs font-medium tracking-wider text-[#D4AF37]">
                03. Kontak &amp; Kolaborasi
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-[#F7F6F2] text-balance sm:text-5xl">
                Siap Memulai Proyek Digital Anda Berikutnya?
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B9B7AF]">
                Ceritakan kebutuhan website, strategi SEO, atau pengembangan
                identitas digital Anda. Respons cepat dan konsultasi awal terbuka
                melalui WhatsApp.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={safeWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-[#D4AF37] px-7 py-3.5 text-sm font-semibold text-[#070709] transition-colors duration-200 hover:bg-[#E5C158] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{config.teksTombolUtama}</span>
                </a>
              </div>
            </div>

            <div className="space-y-6 border-t border-white/[0.08] pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-[#918F87]">Lokasi</p>
                  <p className="mt-1 text-base font-medium text-[#F4F3EF]">
                    {config.alamat}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-[#918F87]">
                    Telepon / WhatsApp
                  </p>
                  <a
                    href={getPhoneTelHref(config.nomorHpTampil)}
                    className="mt-1 inline-block font-mono text-base font-medium tabular-nums text-[#F4F3EF] hover:text-[#E5C158] transition-colors focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
                  >
                    {config.nomorHpTampil}
                  </a>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-[#918F87]">
                  Media Sosial
                </p>
                <ul className="mt-3 flex flex-wrap items-center gap-6">
                  {config.sosialMedia
                    .filter((social) => isSafeHttpUrl(social.url))
                    .map((social, idx) => (
                    <li key={`${social.keyword}-${idx}`}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#E4E2DA] underline decoration-white/20 underline-offset-4 transition-colors duration-200 hover:text-[#E5C158] hover:decoration-[#E5C158] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
                      >
                        <span>{social.keyword}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[#D4AF37]"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-8 text-xs text-[#8D8B83] sm:flex-row sm:items-center">
          <p>
            © {year} {config.namaLengkap}. Seluruh hak cipta dilindungi.
          </p>
          <p>
            {config.alamat} · {config.daftarProfesi[0]}
          </p>
        </div>
      </div>
    </footer>
  );
}
