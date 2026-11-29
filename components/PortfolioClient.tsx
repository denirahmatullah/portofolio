'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import AboutSection from './AboutSection';
import ServicesSection from './ServicesSection';
import ContactFooter from './ContactFooter';
import { SiteConfigProvider } from './SiteConfigProvider';
import type { SiteConfig } from '@/lib/site-config';

export default function PortfolioClient({
  initialConfig,
}: {
  initialConfig?: SiteConfig;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Lenis smooth scroll synchronized with GSAP ScrollTrigger
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // 1. Hero entrance stagger
      gsap.from('[data-hero-reveal]', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Scroll indicator gentle float
      gsap.to('[data-scroll-indicator]', {
        y: 8,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Hero parallax on scroll
      gsap.to('[data-hero-parallax]', {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: '#beranda',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // 2. About section staggered reveal
      gsap.from('[data-about-reveal]', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#tentang',
          start: 'top 76%',
          once: true,
        },
      });

      // Signature SVG stroke animation
      const sigPaths = gsap.utils.toArray<SVGPathElement>('[data-signature-path]');
      sigPaths.forEach((path, index) => {
        const length = path.getTotalLength();
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: index === 0 ? 1.8 : 0.7,
          delay: index === 0 ? 0.15 : 1.45,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: '#tentang',
            start: 'top 70%',
            once: true,
          },
        });
      });

      // Skill bars scaleX fill animation (compositor-safe transform)
      const skillBars = gsap.utils.toArray<HTMLElement>('[data-skill-bar]');
      skillBars.forEach((bar) => {
        const targetScale = Number(bar.dataset.targetScale || '1');
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: targetScale,
            duration: 1.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: bar,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      // 3. Services header & cards stagger
      gsap.from('[data-services-header]', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#layanan',
          start: 'top 78%',
          once: true,
        },
      });

      gsap.from('[data-service-card]', {
        y: 36,
        opacity: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#layanan',
          start: 'top 72%',
          once: true,
        },
      });

      // 4. Contact section reveal
      gsap.from('[data-contact-reveal]', {
        y: 32,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#kontak',
          start: 'top 82%',
          once: true,
        },
      });
    }, containerRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
    };
  }, []);

  return (
    <SiteConfigProvider initialConfig={initialConfig}>
      <div ref={containerRef} className="min-h-screen bg-[#070709] text-[#F4F3EF]">
        <Navbar />
        <main>
          <HeroSection />
          <AboutSection />
          <ServicesSection />
        </main>
        <ContactFooter />
      </div>
    </SiteConfigProvider>
  );
}
