// Movimiento: GSAP + ScrollTrigger + Lenis. Todo se apaga con «reducir movimiento».
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { app, anchorOff } from './util';

export function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  const nav = document.querySelector<HTMLElement>('.nav');
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Scroll suave sincronizado con el reloj de GSAP.
    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -anchorOff() }, autoRaf: false });
    app.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const E = 'power3.out';

    // Entrada del hero
    gsap.timeline({ defaults: { ease: E } })
      .from('.hero h1 .w > span', { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'power4.out' })
      .from('.hero .lead, .hero .ctas > *, .hero .proof', { y: 18, opacity: 0, duration: 0.6, stagger: 0.06 }, '-=.55')
      .from('.hero .art', { scale: 0.96, opacity: 0, duration: 0.8 }, 0.1)
      .from('.hero .pc', { y: 36, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.35)
      .from('.hero .spk', { scale: 0.4, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: 0.08 }, 0.8);

    // Destellos y parallax de los productos al bajar
    gsap.to('.hero .spk', { scale: 0.65, opacity: 0.55, transformOrigin: '50% 50%', duration: 1.6, yoyo: true, repeat: -1, stagger: 0.55, ease: 'sine.inOut', delay: 1.4 });
    gsap.to('.hero .pc', { yPercent: (_i: number, el: HTMLElement) => -14 * Number(el.dataset.d), ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
    gsap.to('.hero .blob', { scale: 1.08, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });

    // Vitrina: los paneles suben en cascada
    gsap.from('.vp', { y: 40, opacity: 0, duration: 0.8, ease: E, stagger: 0.06, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#cats', start: 'top 85%', once: true } });

    // Trazos de swatch: se pintan al entrar
    document.querySelectorAll('h2.sw').forEach((h) => {
      const ps = h.querySelectorAll('path');
      gsap.set(ps, { strokeDashoffset: 1 });
      gsap.to(ps, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.15, scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });

    // Listón de tonos: avanza solo, se frena con el cursor y acelera con la velocidad del scroll
    const loop = gsap.to('#track', { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    loop.totalTime(38 * 200); // margen para poder ir hacia atrás
    const rib = document.querySelector('.ribbon');
    rib?.addEventListener('pointerenter', () => gsap.to(loop, { timeScale: 0.15, duration: 0.5 }));
    rib?.addEventListener('pointerleave', () => gsap.to(loop, { timeScale: 1, duration: 0.5 }));
    let back: ReturnType<typeof setTimeout> | undefined;
    ScrollTrigger.create({
      trigger: '.shades', start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => {
        const ts = gsap.utils.clamp(-6, 6, self.getVelocity() / 220) || 1;
        gsap.to(loop, { timeScale: Math.abs(ts) < 1 ? Math.sign(ts || 1) : ts, duration: 0.25, overwrite: true });
        clearTimeout(back);
        back = setTimeout(() => gsap.to(loop, { timeScale: 1, duration: 0.8, overwrite: true }), 160);
      },
    });

    // Banda «Nosotras» se abre como un estuche
    gsap.fromTo('.pro', { clipPath: 'inset(5% 4% round 40px)' }, { clipPath: 'inset(0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.pro', start: 'top 95%', end: 'top 30%', scrub: 0.5 } });

    // Con mouse: ilustración inclinada hacia el cursor y botones magnéticos
    const hero = document.querySelector<HTMLElement>('.hero');
    const art = document.querySelector<SVGElement>('.hero .art svg');
    if (matchMedia('(pointer:fine)').matches && hero && art) {
      const rx = gsap.quickTo(art, 'rotationX', { duration: 0.8, ease: E });
      const ry = gsap.quickTo(art, 'rotationY', { duration: 0.8, ease: E });
      hero.addEventListener('pointermove', (e) => {
        const b = art.getBoundingClientRect();
        ry(((e.clientX - b.left) / b.width - 0.5) * 10);
        rx(-((e.clientY - b.top) / b.height - 0.5) * 8);
      });
      hero.addEventListener('pointerleave', () => { rx(0); ry(0); });
      document.querySelectorAll<HTMLElement>('.hero .ctas .btn, .bot-btn').forEach((b) => {
        const qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: E });
        const qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: E });
        b.addEventListener('pointermove', (e) => {
          const r = b.getBoundingClientRect();
          qx((e.clientX - r.left - r.width / 2) * 0.25);
          qy((e.clientY - r.top - r.height / 2) * 0.35);
        });
        b.addEventListener('pointerleave', () => { qx(0); qy(0); });
      });
    }

    // Cierre: el anillo de tonos crece y separa las letras al bajar; gira más rápido con el cursor
    const spin = gsap.to('.ring i', { rotation: 360, duration: 14, ease: 'none', repeat: -1 });
    gsap.timeline({ scrollTrigger: { trigger: '.fin', start: 'top 90%', end: 'top 35%', scrub: 0.6 } })
      .from('.ring', { scale: 0.3, rotation: -140, transformOrigin: '50% 50%', ease: 'none' }, 0)
      .from('.fin .fl', { xPercent: 80, ease: 'none' }, 0)
      .from('.fin .fr', { xPercent: -24, ease: 'none' }, 0);
    const fh = document.querySelector('.fin h2');
    fh?.addEventListener('pointerenter', () => gsap.to(spin, { timeScale: 7, duration: 0.6, ease: 'power2.out' }));
    fh?.addEventListener('pointerleave', () => gsap.to(spin, { timeScale: 1, duration: 1.2, ease: 'power2.out' }));

    // Pie: el logo se «escribe» de izquierda a derecha al llegar al final
    gsap.fromTo('.pie-gigante .marca', { clipPath: 'inset(-10% 100% -20% -5%)' }, { clipPath: 'inset(-10% -5% -20% -5%)', ease: 'none', scrollTrigger: { trigger: '.pie-gigante', start: 'top 95%', end: 'bottom bottom', scrub: 0.6 } });
    gsap.from('.pie-cols > *, .pie-marca > *', { y: 24, opacity: 0, duration: 0.7, ease: E, stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.pie', start: 'top 80%', once: true } });

    // Aviso del chat
    gsap.from('#teaser', { y: 12, opacity: 0, duration: 0.5, ease: E, delay: 1.8 });

    // Al cambiar de propuesta (solo en /propuestas)
    app.onSwitch = () => {
      gsap.fromTo('.nav, main, footer', { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out' });
      gsap.fromTo('.hero .pc', { y: 24 }, { y: 0, duration: 0.55, ease: E, stagger: 0.05 });
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    };
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      app.lenis = null;
      app.onSwitch = null;
      nav?.classList.remove('hide');
    };
  });
}
