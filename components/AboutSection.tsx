'use client';

import { useState } from 'react';
import Image from 'next/image';
import portraitImg from '@/src/assets/images/about_portrait_editorial_1795923254678.jpg';
import { clampPercentage } from '@/lib/portfolio-helpers';
import { useSiteConfig } from './SiteConfigProvider';

export default function AboutSection() {
  const { config } = useSiteConfig();
  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string | null>(null);
  const customPhotoSrc =
    config.photoUrl &&
    config.photoUrl.startsWith('/api/photo') &&
    failedPhotoUrl !== config.photoUrl
      ? config.photoUrl
      : null;

  return (
    <section
      id="tentang"
      className="relative border-t border-white/[0.06] bg-[#090A0D] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait Column */}
          <div className="lg:col-span-5" data-about-reveal>
            <div className="relative h-full min-h-[420px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101116]">
              <Image
                src={customPhotoSrc || portraitImg}
                alt={`Potret editorial ${config.namaLengkap}`}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (config.photoUrl) setFailedPhotoUrl(config.photoUrl);
                }}
                className="object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-medium text-[#C8C6BE]">
                  {config.alamat}
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-[#F7F6F2]">
                  {config.namaLengkap}
                </p>
              </div>
            </div>
          </div>

          {/* Bio, Digital Signature & Skill Bars Column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p
                data-about-reveal
                className="font-mono text-xs font-medium tracking-wider text-[#D4AF37]"
              >
                01. Tentang Saya
              </p>

              <h2
                data-about-reveal
                className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-[#F7F6F2] text-balance sm:text-4xl"
              >
                Mengubah Visi Digital Menjadi Karya yang Berdampak
              </h2>

              <p
                data-about-reveal
                className="mt-6 text-base leading-relaxed text-[#B9B7AF]"
              >
                Berbasis di {config.alamat}, saya mendampingi bisnis, pendiri
                startup, dan profesional membangun kehadiran digital yang berkarakter.
                Dengan pendekatan kolaboratif dan perhatian tinggi pada detail, setiap
                proyek dirancang agar cepat, mudah ditemukan di mesin pencari, dan
                memberikan kesan profesional sejak detik pertama pengunjung tiba.
              </p>

              {/* Digital Signature SVG Animation */}
              <div
                data-about-reveal
                className="mt-8 flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-8"
              >
                <div>
                  <svg
                    viewBox="0 0 300 92"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label={`Tanda tangan digital ${config.teksTandaTangan}`}
                    className="h-20 w-60 text-[#E5C158]"
                  >
                    <path
                      data-signature-path
                      d="M18 68 C22 36, 42 12, 54 18 C64 23, 44 62, 58 64 C70 65, 80 34, 92 38 C100 41, 90 60, 106 56 C118 53, 126 36, 136 42 C144 47, 134 62, 152 54 C168 47, 186 20, 202 24 C214 27, 194 58, 214 54 C228 51, 240 40, 254 44 C264 47, 272 42, 284 38"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      data-signature-path
                      d="M28 74 C98 65, 192 61, 276 66"
                      stroke="currentColor"
                      strokeOpacity="0.6"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <p className="mt-1 font-display text-base italic text-[#D6D4CC]">
                    — {config.teksTandaTangan}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#918F87]">Fokus Utama</p>
                  <p className="mt-1 text-sm font-medium text-[#E8E6DF]">
                    {config.daftarProfesi.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Animated Skill Progress Bars */}
            <div className="mt-8 space-y-6" data-about-reveal>
              <h3 className="text-sm font-semibold tracking-wide text-[#E8E6DF]">
                Kompetensi &amp; Keahlian Inti
              </h3>

              <div className="space-y-5">
                {config.keahlian.map((skill, idx) => {
                  const pct = clampPercentage(skill.persen);
                  return (
                    <div key={`${skill.nama}-${idx}`} className="space-y-2">
                      <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="font-medium text-[#E4E2DA]">
                          {skill.nama}
                        </span>
                        <span className="font-mono text-xs font-medium tabular-nums text-[#E5C158]">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                        <div
                          data-skill-bar
                          data-target-scale={pct / 100}
                          style={{ transform: `scaleX(${pct / 100})` }}
                          className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#B88E26] via-[#D4AF37] to-[#F0D37A] will-change-transform"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
