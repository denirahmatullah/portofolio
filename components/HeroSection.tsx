'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, MessageCircle } from 'lucide-react';
import heroBackdrop from '@/src/assets/images/hero_abstract_luxury_1795923253973.jpg';
import { getNextTypingState } from '@/lib/portfolio-helpers';
import { useSiteConfig } from './SiteConfigProvider';

export default function HeroSection() {
  const { config } = useSiteConfig();
  const professions = config.daftarProfesi;
  const [typingText, setTypingText] = useState(professions[0] || '');
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState((professions[0] || '').length);
  const [isDeleting, setIsDeleting] = useState(true);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion || professions.length === 0) {
      return;
    }

    const step = getNextTypingState({
      words: professions,
      wordIndex,
      charIndex,
      isDeleting,
    });

    const timer = window.setTimeout(() => {
      setTypingText(step.displayText);
      setWordIndex(step.nextWordIndex);
      setCharIndex(step.nextCharIndex);
      setIsDeleting(step.nextIsDeleting);
    }, step.delayMs);

    return () => window.clearTimeout(timer);
  }, [professions, wordIndex, charIndex, isDeleting]);

  const scrollToAbout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.querySelector('#tentang');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="beranda"
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#070709] pt-24 pb-16"
    >
      {/* Parallax Backdrop Layer */}
      <div
        data-hero-parallax
        className="pointer-events-none absolute inset-0 scale-105 will-change-transform"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#121218] via-[#070709] to-[#16130B]" />
        <Image
          src={heroBackdrop}
          alt="Latar belakang arsitektur gelap dengan aksen garis emas hangat"
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/55 to-[#070709]/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/95 via-[#070709]/60 to-transparent" />
      </div>

      {/* Subtle ambient champagne light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-[#D4AF37]/[0.06] blur-[120px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <div className="max-w-3xl">
          {/* Unboxed metadata line — zero pills */}
          <p
            data-hero-reveal
            className="mb-6 flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-[0.06em] text-[#B7B5AD]"
          >
            <span>{config.alamat}</span>
            <span aria-hidden="true" className="text-[#D4AF37]">
              ·
            </span>
            <span>Portofolio Personal &amp; Konsultasi Digital</span>
          </p>

          {/* Editorial Display Headline */}
          <h1
            data-hero-reveal
            className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#F7F6F2] text-balance sm:text-6xl lg:text-[4.25rem]"
          >
            {config.namaLengkap}
          </h1>

          {/* Dynamic Typing Role Line */}
          <div
            data-hero-reveal
            className="mt-5 flex min-h-[2.5rem] items-center text-xl font-medium text-[#E5C158] sm:text-2xl"
          >
            <span className="mr-2 text-[#8E8C84]">Spesialis</span>
            <span data-testid="typing-profession" className="font-semibold">
              {typingText}
            </span>
            <span
              aria-hidden="true"
              className="typing-cursor ml-1 inline-block h-6 w-[2px] bg-[#D4AF37]"
            />
          </div>

          {/* Lead Paragraph */}
          <p
            data-hero-reveal
            className="mt-6 max-w-2xl text-base leading-relaxed text-[#C2C0B8] sm:text-lg"
          >
            {config.deskripsiSingkat}
          </p>

          {/* Single Primary CTA + Subtle Secondary Actions */}
          <div
            data-hero-reveal
            className="mt-10 flex flex-wrap items-center gap-6"
          >
            <a
              href={config.linkWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-[#D4AF37] px-7 py-3.5 text-sm font-semibold text-[#070709] transition-colors duration-200 hover:bg-[#E5C158] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{config.teksTombolUtama}</span>
            </a>

            <a
              href="#layanan"
              onClick={(e) => {
                const target = document.querySelector('#layanan');
                if (target) {
                  e.preventDefault();
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#D6D4CC] hover:text-[#E5C158] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
            >
              <span>Jelajahi Layanan</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <a
        href="#tentang"
        onClick={scrollToAbout}
        aria-label="Gulir ke bagian Tentang Saya"
        data-scroll-indicator
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-medium tracking-widest text-[#9C9A92] hover:text-[#E5C158] transition-colors focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
      >
        <span>Gulir</span>
        <span className="flex h-9 w-6 items-start justify-center rounded-full border border-white/20 p-1.5">
          <ArrowDown className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
        </span>
      </a>
    </section>
  );
}
