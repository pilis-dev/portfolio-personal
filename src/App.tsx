import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useEffect, useRef} from 'react';
import {ContactSection} from './components/ContactSection';
import {EducationSection} from './components/EducationSection';
import {ExperienceSection} from './components/ExperienceSection';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {ProfileSection} from './components/ProfileSection';
import {SkillsSection} from './components/SkillsSection';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !mainRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      // Hero entrance stagger
      gsap.from('.hero-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-portrait-wrap', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-metric', {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.07,
        delay: 0.25,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      // Continuous subtle object movement (geometric planes & backdrop accents)
      gsap.to('.gsap-float-slow', {
        y: -14,
        x: 8,
        duration: 5.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.gsap-float-reverse', {
        y: 12,
        x: -8,
        rotation: -1.5,
        duration: 6.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.gsap-float-card', {
        y: -10,
        x: 6,
        rotation: 2,
        duration: 4.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // ScrollTrigger section reveals
      const revealEls = gsap.utils.toArray<HTMLElement>('.gsap-reveal');
      revealEls.forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // ScrollTrigger subtle parallax on corporate images
      const parallaxImgs = gsap.utils.toArray<HTMLElement>('.gsap-parallax-img');
      parallaxImgs.forEach((img) => {
        gsap.fromTo(
          img,
          {yPercent: -4},
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });

      // ScrollTrigger vertical timeline line & traveling dot for Formal Education
      const timelineTrack = mainRef.current?.querySelector<HTMLElement>('.gsap-timeline-track');
      const timelineProgress = mainRef.current?.querySelector<HTMLElement>('.gsap-timeline-progress');
      const timelineDot = mainRef.current?.querySelector<HTMLElement>('.gsap-timeline-dot');

      if (timelineTrack && timelineProgress && timelineDot) {
        gsap.fromTo(
          timelineProgress,
          {scaleY: 0},
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timelineTrack,
              start: 'top 72%',
              end: 'bottom 62%',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          },
        );

        gsap.fromTo(
          timelineDot,
          {y: 0},
          {
            y: () => Math.max(0, timelineTrack.clientHeight - 30),
            ease: 'none',
            scrollTrigger: {
              trigger: timelineTrack,
              start: 'top 72%',
              end: 'bottom 62%',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, mainRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div ref={mainRef} className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <ProfileSection />
        <ExperienceSection />
        <EducationSection />
        <SkillsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
