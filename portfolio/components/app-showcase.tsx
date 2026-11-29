import React, { useEffect, useRef, useState } from "react";
import { COPY } from "../constants";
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
    <div className={`relative mx-auto overflow-hidden rounded-2xl border border-line shadow-[0_40px_100px_-30px_rgba(61,220,151,.35)] ${portrait ? "max-w-[380px]" : ""}`}>
      <video key={src} ref={ref} src={src} poster={(portrait ? mobilePoster : desktopPoster) || undefined} muted={muted} loop playsInline preload="metadata" className="block w-full" />
      <button
        onClick={() => {
          const v = ref.current;
          setMuted(!muted);
          if (v && muted) v.play().catch(() => {});
        }}
        className="pill glass absolute bottom-4 right-4 !px-4 !py-2 text-[14px]"
      >
        {muted ? "🔇 " + t(A.soundOn) : "🔊 " + t(A.soundOff)}
      </button>
    </div>
  );
};

const AppShowcase = () => {
  const t = useT();
  const { lang } = useLang();
  return (
    <section id="app" data-tint="green" className="py-28 lg:py-36">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end">
          <div>
            <p data-reveal className="kicker">{t(A.kicker)}</p>
            <h2 data-reveal className="display max-w-2xl text-[clamp(2.2rem,5vw,4.4rem)]">{t(A.title)}</h2>
          </div>
          <div data-reveal>
            <p className="text-[17px] leading-relaxed text-fg/75">{t(A.summary)}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {A.scope[lang].map((s) => (
                <li key={s} className="glass rounded-full px-3.5 py-1.5 text-[14px]">{s}</li>
              ))}
            </ul>
            <a href={A.demoUrl} target="_blank" rel="noreferrer" className="pill pill-light mt-6 inline-flex">{t(A.tryIt)} ↗</a>
          </div>
        </div>
        <div data-reveal className="mt-12">
          {!(A.video.desktop || A.video.mobile) && <p className="mb-3 text-[13px] uppercase tracking-wider text-mute">{t(A.demo)}</p>}
          {A.video.desktop || A.video.mobile ? <AppVideo /> : <MiJornadaDemo />}
        </div>
      </div>
    </section>
  );
};

export default AppShowcase;
