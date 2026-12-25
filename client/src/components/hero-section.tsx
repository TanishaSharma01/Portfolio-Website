import { useEffect, useRef } from 'react';

type Pond = { setNight(on: boolean): void; destroy(): void };
type PondConfig = { ducks: number; koi: number; petals: boolean; bloom: boolean; night: boolean };

declare global {
  interface Window {
    startPond?: (root: HTMLElement, config: PondConfig) => Pond;
  }
}

// Everything you are likely to change about the pond lives here.
const POND = { ducks: 2, koi: 18, petals: true, bloom: false };
const RESUME_URL = 'https://drive.google.com/file/d/1dZPcZDtpDtxAwrO4XE8McHRvi026XBbd/view?usp=sharing';

const loadScript = (name: string) =>
  new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${import.meta.env.BASE_URL}pond/${name}.js`;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`${name}.js did not load`));
    document.head.append(script);
  });

let scripts: Promise<unknown> | undefined;
const loadPond = () => (scripts ??= Promise.all(['assets', 'shaders', 'life', 'main'].map(loadScript)));

export default function HeroSection({ night }: { night: boolean }) {
  const root = useRef<HTMLElement>(null);
  const pond = useRef<Pond>();
  const nightNow = useRef(night);

  useEffect(() => {
    nightNow.current = night;
    pond.current?.setNight(night);
  }, [night]);

  useEffect(() => {
    let gone = false;
    const element = root.current!;
    loadPond()
      .then(() => {
        if (!gone) pond.current = window.startPond!(element, { ...POND, night: nightNow.current });
      })
      .catch((error) => {
        // Without the pond scripts, open on plain words over blue.
        console.warn(error);
        element.classList.add('still');
        document.getElementById('pond-tools')!.hidden = true;
        document.getElementById('pond-hint')!.hidden = true;
        document.getElementById('pond-loader')!.classList.add('done');
      });
    return () => {
      gone = true;
      pond.current?.destroy();
      pond.current = undefined;
    };
  }, []);

  return (
    <section id="home" ref={root} className="pond">
      <canvas id="pond-canvas" aria-hidden="true" />
      <div id="pond-words">
        <h1 id="pond-title">
          <span>Hello, it's </span>
          Tanisha
        </h1>
        <p id="pond-intro">Software developer and master's student</p>
        <div className="pointer-events-auto mt-7 flex flex-wrap justify-center gap-3 px-6">
          <a href="#projects" className="glass rounded-full px-6 py-2.5 hover:bg-white hover:text-[#2c4a86]">
            View my work
          </a>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glass rounded-full px-6 py-2.5 hover:bg-white hover:text-[#2c4a86]"
          >
            Resume
          </a>
        </div>
      </div>
      <p id="pond-hint">Click the water to feed the fish</p>
      <div id="pond-tools">
        <button id="pond-feed" type="button" className="glass glass-button" aria-label="Feed the fish" title="Feed the fish">
          <svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="2.1" /><circle cx="15.5" cy="7" r="1.5" /><circle cx="13" cy="13" r="2.4" /><circle cx="7" cy="16.5" r="1.4" /><circle cx="18" cy="16.5" r="1.7" /></svg>
        </button>
        <button id="pond-bloom" type="button" className="glass glass-button" aria-pressed="false" aria-label="Bloom the flowers" title="Bloom the flowers">
          <svg viewBox="0 0 24 24"><path d="M12 12c-3-2-3.500-6-1.500-8.500L12 5l1.500-1.500C15.500 6 15 10 12 12zM12 12c1-3.500 4.500-5.200 7.600-4l-1 1.900 1.900 1C19.700 13.900 15.500 14.500 12 12zM12 12c3.500.2 6.200 3 6 6.300l-2.100-.300-.300 2.100C12.400 19.600 10.700 15.600 12 12zM12 12c1.300 3.600-.400 7.600-3.600 8.100L8.100 18 6 18.300C5.800 15 8.500 12.200 12 12zM12 12c-3.500 2.500-7.700 1.900-8.500-1.100l1.900-1-1-1.900C7.500 6.800 11 8.500 12 12z" /></svg>
        </button>
        <button id="pond-wordsToggle" type="button" className="glass glass-button" aria-pressed="true" aria-label="Show the words" title="Show or hide the words">
          <svg viewBox="0 0 24 24"><path d="M5 5h14v3.200h-1.600L17 6.800h-3.900v10.700l2 .5v1.200H8.900V18l2-.5V6.800H7l-.4 1.400H5z" /></svg>
        </button>
      </div>
      <div id="pond-loader" role="status" aria-label="Filling the pond">
        <span id="pond-pct">0</span>
      </div>
    </section>
  );
}
