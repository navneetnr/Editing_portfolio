import { motion, useAnimationControls, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import './Hero.css';

const enter = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0 } };
const heroName = 'NAVNEET RANJAN';
const letterStagger = 0.12;
const firstWordStart = 1.05;
const firstWordDuration = 1.28;
const wordPause = 0.3;
const secondWordStart = firstWordStart + 6 * letterStagger + firstWordDuration + wordPause;
const secondWordDuration = 1.28;
const splitEntranceDelay = secondWordStart + 5 * letterStagger + secondWordDuration + 0.18;

function renderNameLetters(word, reduceMotion, prefix) {
  return Array.from(word, (character, index) => (
    <MagneticLetter
      key={`${prefix}-${character}-${index}`}
      character={character}
      reduceMotion={reduceMotion}
      delay={(prefix === 'last' ? secondWordStart : firstWordStart) + index * letterStagger}
      orbitIndex={index + (prefix === 'last' ? 7 : 0)}
    />
  ));
}

function MagneticLetter({ character, reduceMotion, delay, orbitIndex }) {
  const orbitRef = useRef(null);
  const orbitControls = useAnimationControls();
  const shineControls = useAnimationControls();
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const targetRotate = useMotionValue(0);
  const targetScale = useMotionValue(1);
  const x = useSpring(targetX, { stiffness: 360, damping: 28, mass: 0.35 });
  const y = useSpring(targetY, { stiffness: 360, damping: 28, mass: 0.35 });
  const rotate = useSpring(targetRotate, { stiffness: 360, damping: 28, mass: 0.35 });
  const scale = useSpring(targetScale, { stiffness: 360, damping: 28, mass: 0.35 });

  useLayoutEffect(() => {
    const letter = orbitRef.current;
    if (!letter) return undefined;

    const settle = () => {
      orbitControls.set({ x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, opacity: 1, filter: 'none' });
      shineControls.set({ opacity: 0, backgroundPosition: '130% 50%' });
    };
    if (reduceMotion) {
      settle();
      return undefined;
    }

    const bounds = letter.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const orbitX = Math.max((viewportWidth - bounds.left) / 2, viewportWidth * 0.3);
    const orbitY = viewportHeight * (0.42 + (orbitIndex % 3) * 0.02);
    const depth = [0.82, 1, 1.18][orbitIndex % 3];
    const duration = orbitIndex === 6 ? firstWordDuration : 1.28 + (orbitIndex % 3) * 0.04;
    const entryAngle = -Math.PI / 2 + ((orbitIndex * 0.27) % 1.1);
    const steps = 48;
    const times = Array.from({ length: steps + 1 }, (_, index) => {
      const easedProgress = index / steps;
      let low = 0;
      let high = 1;
      for (let iteration = 0; iteration < 18; iteration += 1) {
        const middle = (low + high) / 2;
        const smoothProgress = middle * middle * (3 - 2 * middle);
        if (smoothProgress < easedProgress) low = middle;
        else high = middle;
      }
      return (low + high) / 2;
    });
    const orbitValues = Array.from({ length: steps + 1 }, (_, index) => {
      const progress = index / steps;
      const angle = entryAngle + (Math.PI * 2 - entryAngle) * progress;
      const wave = Math.sin(angle);
      const isEndpoint = index === 0 || index === steps;
      return {
        x: isEndpoint ? 0 : orbitX * (1 - Math.cos(angle)),
        y: isEndpoint ? 0 : -orbitY * wave,
        z: isEndpoint ? 0 : -480 * (1 - progress) + 215 * depth * wave,
        rotateX: isEndpoint ? 0 : (22 + 14 * wave) * (1 - progress),
        rotateY: isEndpoint ? 0 : (30 + 20 * depth * wave) * (1 - progress),
        rotateZ: isEndpoint ? 0 : (14 + 8 * wave) * (1 - progress),
        scale: isEndpoint ? 1 : 0.56 + 0.44 * progress + 0.12 * depth * wave,
        opacity: Math.min(1, progress * 1.8),
      };
    });
    const deepGlow = 'drop-shadow(0 0 12px rgba(126, 18, 28, .72))';
    const brightGlow = 'drop-shadow(0 0 17px rgba(255, 255, 255, .68))';
    const softGlow = 'drop-shadow(0 0 7px rgba(126, 18, 28, .3))';
    const firstFrame = orbitValues[0];
    orbitControls.set({ ...firstFrame, filter: deepGlow });
    shineControls.set({ opacity: 0, backgroundPosition: '130% 50%' });
    orbitControls.start({
      x: orbitValues.map((point) => point.x),
      y: orbitValues.map((point) => point.y),
      z: orbitValues.map((point) => point.z),
      rotateX: orbitValues.map((point) => point.rotateX),
      rotateY: orbitValues.map((point) => point.rotateY),
      rotateZ: orbitValues.map((point) => point.rotateZ),
      scale: orbitValues.map((point) => point.scale),
      opacity: orbitValues.map((point) => point.opacity),
      filter: [deepGlow, brightGlow, softGlow, 'drop-shadow(0 0 0 rgba(126, 18, 28, 0))'],
      transition: {
        duration,
        delay,
        ease: 'linear',
        times,
        filter: { duration, delay, ease: 'easeInOut', times: [0, 0.42, 0.78, 1] },
      },
    });
    shineControls.start({
      opacity: [0, 0.82, 0],
      backgroundPosition: ['130% 50%', '-130% 50%'],
      transition: {
        opacity: { duration: 0.76, delay: delay + duration * 0.27, ease: 'easeInOut', times: [0, 0.28, 1] },
        backgroundPosition: { duration: 0.76, delay: delay + duration * 0.27, ease: 'easeInOut' },
      },
    });

    return () => {
      orbitControls.stop();
      shineControls.stop();
    };
  }, [delay, orbitControls, orbitIndex, reduceMotion, shineControls]);

  const handlePointerMove = (event) => {
    if (reduceMotion || event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const horizontal = (event.clientX - (bounds.left + bounds.width / 2)) / (bounds.width / 2 || 1);
    const vertical = (event.clientY - (bounds.top + bounds.height / 2)) / (bounds.height / 2 || 1);
    targetX.set(horizontal * 3.5);
    targetY.set(vertical * 3.5);
    targetRotate.set(horizontal * 2);
    targetScale.set(1.035);
  };

  const resetLetter = () => {
    targetX.set(0);
    targetY.set(0);
    targetRotate.set(0);
    targetScale.set(1);
  };

  return (
    <motion.span
      className="hero-letter"
      style={reduceMotion ? undefined : { x, y, rotate, scale }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetLetter}
      onPointerCancel={resetLetter}
      aria-hidden="true"
    >
      <motion.span
        className="hero-letter-roll"
        ref={orbitRef}
        initial={reduceMotion ? false : { x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, opacity: 0 }}
        animate={orbitControls}
        data-letter={character}
      >
        {character}
        <motion.span className="hero-letter-shine" animate={shineControls} aria-hidden="true">{character}</motion.span>
      </motion.span>
    </motion.span>
  );
}

function InteractiveGrid({ reduceMotion }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!canvas || !context || reduceMotion || !finePointer.matches) return undefined;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frameId = 0;
    let impulse = null;
    let previousPointer = null;

    const drawGrid = (now) => {
      context.clearRect(0, 0, width, height);
      context.strokeStyle = 'rgba(23, 23, 23, 0.08)';
      context.lineWidth = 1;

      let age = 0;
      let strength = 0;
      if (impulse) {
        age = now - impulse.time;
        if (age > 1150) impulse = null;
        else strength = impulse.strength * Math.exp(-age / 470);
      }

      const spacing = width <= 640 ? 32 : 44;
      const displace = (x, y) => {
        if (!impulse || strength < 0.06) return [x, y];
        const dx = x - impulse.x;
        const dy = y - impulse.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 1 || distance > 520) return [x, y];
        const ring = Math.sin(distance * 0.045 - age * 0.016);
        const offset = ring * strength * Math.exp(-distance / 165);
        return [x + (dx / distance) * offset, y + (dy / distance) * offset];
      };

      const drawLine = (vertical, position) => {
        context.beginPath();
        let started = false;
        const limit = vertical ? height : width;
        for (let step = 0; step <= limit; step += 8) {
          const point = vertical ? displace(position, step) : displace(step, position);
          if (!started) {
            context.moveTo(point[0], point[1]);
            started = true;
          } else {
            context.lineTo(point[0], point[1]);
          }
        }
        context.stroke();
      };

      for (let x = 0.5; x <= width; x += spacing) drawLine(true, x);
      for (let y = 0.5; y <= height; y += spacing) drawLine(false, y);
    };

    const requestDraw = () => {
      if (!frameId) frameId = window.requestAnimationFrame(animate);
    };

    function animate(now) {
      frameId = 0;
      drawGrid(now);
      if (impulse) requestDraw();
    }

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      drawGrid(performance.now());
    };

    const onPointerMove = (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = canvas.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) return;

      const now = performance.now();
      let strength = 4;
      if (previousPointer) {
        const elapsed = Math.max(now - previousPointer.time, 1);
        const speed = Math.hypot(event.clientX - previousPointer.x, event.clientY - previousPointer.y) / elapsed;
        strength = Math.min(8, 3.5 + speed * 2.5);
      }
      previousPointer = { x: event.clientX, y: event.clientY, time: now };
      impulse = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, time: now, strength };
      requestDraw();
    };

    canvas.classList.add('editorial-grid-active');
    resize();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.classList.remove('editorial-grid-active');
    };
  }, [reduceMotion]);

  return <canvas ref={canvasRef} className="editorial-grid editorial-grid-canvas absolute inset-0 opacity-70" aria-hidden="true" />;
}

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const portfolioTextRef = useRef(null);
  const portraitEntryRef = useRef(null);
  const portfolioEntryControls = useAnimationControls();
  const portraitEntryControls = useAnimationControls();
  const sectionHeightRef = useRef(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const measure = () => { sectionHeightRef.current = section.getBoundingClientRect().height; };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(section);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useLayoutEffect(() => {
    const portfolioText = portfolioTextRef.current;
    const portrait = portraitEntryRef.current;
    if (!portfolioText || !portrait) return undefined;

    if (reduceMotion) {
      portfolioEntryControls.set({ x: 0, opacity: 1 });
      portraitEntryControls.set({ x: 0, opacity: 1, scale: 1 });
      return undefined;
    }

    const viewportWidth = window.innerWidth;
    const mobile = window.matchMedia('(max-width: 640px)').matches;
    const portfolioBounds = portfolioText.getBoundingClientRect();
    const portraitBounds = portrait.getBoundingClientRect();
    const portfolioTravel = Math.min(portfolioBounds.right + 20, viewportWidth * (mobile ? 0.82 : 0.72));
    const portraitTravel = Math.min(
      Math.max(viewportWidth - portraitBounds.left + 20, viewportWidth * 0.25),
      viewportWidth * (mobile ? 0.86 : 0.72),
    );

    portfolioEntryControls.set({ x: -portfolioTravel, opacity: 0 });
    portraitEntryControls.set({ x: portraitTravel, opacity: 0, scale: 0.94 });

    const timer = window.setTimeout(() => {
      portfolioEntryControls.start({
        x: 0,
        opacity: 1,
        transition: { duration: 0.88, ease: [0.2, 0.78, 0.24, 1] },
      });
      portraitEntryControls.start({
        x: 0,
        opacity: 1,
        scale: 1,
        transition: { duration: 0.92, ease: [0.2, 0.78, 0.24, 1] },
      });
    }, splitEntranceDelay * 1000);

    return () => {
      window.clearTimeout(timer);
      portfolioEntryControls.stop();
      portraitEntryControls.stop();
    };
  }, [portfolioEntryControls, portraitEntryControls, reduceMotion]);

  // Counter the Hero's upward travel slightly so the portrait falls through the viewport
  // while remaining visible, then reaches zero opacity exactly as the section exits.
  const portraitY = useTransform(scrollYProgress, (progress) => progress * sectionHeightRef.current * 1.38);
  const portraitRotate = useTransform(scrollYProgress, [0, 1], [0, 2]);
  const portraitTiltX = useTransform(scrollYProgress, [0, 1], [0, 2]);
  const portraitScaleX = useTransform(scrollYProgress, [0, 0.36, 0.72, 1], [1, 0.88, 0.66, 0.5]);
  const portraitScaleY = useTransform(scrollYProgress, [0, 0.36, 0.72, 1], [1, 1.06, 1.03, 0.9]);
  const portraitOpacity = useTransform(scrollYProgress, [0, 0.55, 0.88, 0.99, 1], [1, 0.9, 0.55, 0.18, 0]);
  const rectangularFrame = 'polygon(50% 0%, 100% 0%, 100% 30%, 100% 60%, 100% 100%, 70% 100%, 30% 100%, 0% 100%, 0% 60%, 0% 30%, 0% 0%, 30% 0%)';
  const dropletFrame = 'polygon(50% 0%, 78% 20%, 95% 45%, 100% 68%, 95% 84%, 78% 96%, 50% 100%, 22% 96%, 5% 84%, 0% 68%, 5% 45%, 22% 20%)';
  const portraitClip = useTransform(scrollYProgress, [0, 0.3, 0.74, 1], [rectangularFrame, rectangularFrame, dropletFrame, dropletFrame]);
  const portraitFilter = useTransform(scrollYProgress, [0, 0.8, 1], ['blur(0px)', 'blur(0.4px)', 'blur(1.2px)']);

  return (
    <section id="hero" ref={sectionRef} className="hero-grid relative min-h-[100svh] overflow-visible bg-paper text-ink">
      <InteractiveGrid reduceMotion={reduceMotion} />
      <div className="relative z-[1] mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-between px-5 pb-7 pt-28 sm:px-10 lg:px-16">
        <div className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.18em] sm:text-xs">
          <span>Portfolio / Creative Practice</span>
          <span className="max-w-36 text-right sm:max-w-none">Video · Graphic · Motion</span>
        </div>

        <div className="relative mt-16 grid flex-1 grid-cols-1 items-center lg:mt-0 lg:grid-cols-12">
          <motion.div
            initial={reduceMotion ? 'visible' : 'hidden'} animate="visible" transition={{ staggerChildren: 0.12, delayChildren: 0.15 }}
            className="relative z-[2] col-span-full"
          >
            <motion.p variants={enter} transition={{ duration: 0.7 }} className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-red-700 sm:text-xs">
              VIDEO EDITOR | GRAPHIC DESIGNER | MOTION DESIGNER
            </motion.p>
            <motion.div variants={enter} transition={{ duration: 0.8 }} className="hero-name-stage">
              <h1 aria-label={heroName} className="hero-name-title font-display font-extrabold uppercase text-ink">
                <span className="hero-name-rotator">
                  <span className="hero-name-row" aria-hidden="true">{renderNameLetters('NAVNEET', reduceMotion, 'first')}</span>
                  <span className="hero-name-row hero-name-last" aria-hidden="true">
                    {renderNameLetters('RANJAN', reduceMotion, 'last')}
                  </span>
                </span>
                  <motion.span
                    style={reduceMotion ? undefined : {
                      y: portraitY,
                      rotate: portraitRotate,
                      rotateX: portraitTiltX,
                      scaleX: portraitScaleX,
                      scaleY: portraitScaleY,
                      opacity: portraitOpacity,
                    }}
                    className="hero-portrait-depth pointer-events-none"
                    aria-hidden="true"
                  >
                    <motion.span
                      ref={portraitEntryRef}
                      className="hero-portrait-entrance block w-full"
                      initial={reduceMotion ? false : { opacity: 0 }}
                      animate={portraitEntryControls}
                    >
                    <span
                      className="portrait-frame hero-portrait-frame relative block w-full border-[8px] border-red-700 bg-[#e8e3d9]"
                      style={reduceMotion ? undefined : { clipPath: portraitClip, filter: portraitFilter }}
                    >
                      <img
                        src="/assets/profile/navneet-about-portrait.png"
                        alt=""
                        className="hero-portrait-image w-full object-cover object-center mix-blend-multiply"
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                        onError={(event) => {
                          const image = event.currentTarget;
                          image.style.display = 'none';
                          image.parentElement.classList.add('portrait-missing');
                        }}
                      />
                      <span className="portrait-fallback absolute inset-0 -z-0 items-center justify-center bg-[#d9d2c5] font-display text-[6rem] font-bold tracking-[-0.12em] text-red-800/80">N<span className="text-ink">.</span></span>
                    </span>
                    </motion.span>
                  </motion.span>
              </h1>
            </motion.div>
            <motion.div variants={enter} transition={{ duration: 0.8 }} className="relative mt-2 flex w-fit items-center gap-3 sm:mt-3">
              <motion.p
                ref={portfolioTextRef}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={portfolioEntryControls}
                className="font-display text-[clamp(1.3rem,5vw,4.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.075em]"
              >Portfolio</motion.p>
              <span className="h-px w-9 bg-red-700 sm:w-16" />
            </motion.div>
            <motion.div variants={enter} transition={{ duration: 0.7 }} className="mt-8 flex max-w-xl flex-col gap-5 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-sm text-sm leading-relaxed text-ink/70 sm:text-base">Video edits, graphic compositions and motion pieces shaped around a story.</p>
              <a href="#projects" className="editorial-link inline-flex w-fit items-center gap-2 border-b border-ink/50 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] hover:border-red-700 hover:text-red-700">
                Explore selected work <ArrowUpRight size={14} />
              </a>
            </motion.div>
          </motion.div>

        </div>

        <div className="mt-14 flex items-end justify-between border-t border-ink/20 pt-4 font-mono text-[9px] uppercase tracking-[0.16em] sm:text-[10px]">
          <span>Video Editing · Graphic Design · Motion Graphics</span>
          <a href="#about" className="group flex items-center gap-2" aria-label="Scroll to about section">Scroll to explore <span className="scroll-arrow inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/40 group-hover:border-red-700 group-hover:text-red-700"><ArrowDown size={14} /></span></a>
        </div>
      </div>
    </section>
  );
}
