import React, { useEffect, useRef, useState } from "react";
import { COPY, whatsappHref } from "../constants";
import { useLang, useT } from "../lib/lang";
import MiJornadaDemo from "./mijornada-demo";

const A = COPY.app;

/** Plays the desktop or the phone recording depending on the screen it is viewed on. */
const AppVideo = () => {
  const t = useT();
  const { desktop, mobile, desktopPoster, mobilePoster } = A.video;
  const [src, setSrc] = useState("");
  const [muted, setMuted] = useState(true);
  const [portrait, setPortrait] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const pick = () => {
      const phone = mq.matches && !!mobile;
      setPortrait(phone);
      setSrc(phone ? mobile : desktop || mobile);
    };
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, [desktop, mobile]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.3 });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  if (!src) return null;
  return (
    <div className={`relative mx-auto overflow-hidden rounded-[28px] border border-line shadow-[0_40px_120px_-40px_rgba(47,107,255,.45)] ${portrait ? "max-w-[360px]" : ""}`}>
      <video key={src} ref={ref} src={src} poster={(portrait ? mobilePoster : desktopPoster) || undefined} muted={muted} loop playsInline preload="metadata" className="block w-full" />
      <button
        onClick={() => {
          const v = ref.current;
          setMuted(!muted);
          if (v && muted) v.play().catch(() => {});
        }}
        aria-pressed={!muted}
        className="pill glass absolute bottom-4 right-4 !px-4 !py-2 text-[14px]"
      >
        <span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full ${muted ? "bg-fg/40" : "bg-green-lt"}`} />
        {muted ? t(A.soundOn) : t(A.soundOff)}
      </button>
    </div>
  );
};

const AppShowcase = () => {
  const t = useT();
  const { lang } = useLang();
  const hasVideo = !!(A.video.desktop || A.video.mobile);
  return (
    <section id="app" data-tint="blue" className="relative py-28 lg:py-36">
      <div className="wrap">
        <p data-reveal className="kicker">{t(A.kicker)}</p>
        <h2 data-reveal className="display text-[clamp(2.2rem,5vw,4.4rem)]">{t(A.title)}</h2>
        <p data-reveal className="mt-5 max-w-2xl text-[17px] leading-relaxed text-fg/75">{t(A.intro)}</p>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14">
          <div data-reveal className="max-w-xl lg:order-1">
            <p className="flex flex-wrap items-center gap-3 text-[15px] text-fg/70">
              <span>{t(A.meta)}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green/60 px-2.5 py-0.5 text-[12px] uppercase tracking-wider text-fg">
                <span className="h-1.5 w-1.5 rounded-full bg-green-lt" />
                {t(A.own)}
              </span>
            </p>
            <h3 className="mt-2 text-[clamp(2.2rem,4.4vw,3.8rem)] font-light leading-none tracking-[-0.04em]">{A.name}</h3>
            <p className="mt-4 text-[17px] leading-relaxed text-fg/75">{t(A.summary)}</p>
            <dl className="mt-6 grid gap-2 sm:grid-cols-3 sm:gap-3">
              {A.highlights.map((h) => (
                <div key={h.label.es} className="glass flex items-baseline gap-3 rounded-2xl px-4 py-3 sm:block">
                  <dt className="text-[clamp(1.1rem,2vw,1.4rem)] font-semibold tracking-tight">{t(h.value)}</dt>
                  <dd className="mt-0.5 text-[13px] leading-snug text-fg/60">{t(h.label)}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-6 flex flex-wrap gap-2">
              {A.scope[lang].map((s) => (
                <li key={s} className="glass rounded-full px-3.5 py-1.5 text-[14px]">{s}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={whatsappHref(lang, t(A.wantMsg))} target="_blank" rel="noreferrer" className="pill pill-light">{t(A.want)}</a>
              <a href={A.demoUrl} target="_blank" rel="noreferrer" className="pill glass">{t(A.tryIt)} ↗</a>
            </div>
          </div>
          <div data-reveal className="lg:order-2">
            {!hasVideo && <p className="mb-3 text-[13px] uppercase tracking-wider text-mute">{t(A.demo)}</p>}
            {hasVideo ? <AppVideo /> : <MiJornadaDemo />}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppShowcase;
