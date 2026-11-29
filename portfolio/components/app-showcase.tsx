import React from "react";
import { COPY } from "../constants";
import { useLang, useT } from "../lib/lang";
import MiJornadaDemo from "./mijornada-demo";

const A = COPY.app;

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
          </div>
        </div>
        <div data-reveal className="mt-12">
          <p className="mb-3 text-[13px] uppercase tracking-wider text-mute">{t(A.demo)}</p>
          <MiJornadaDemo />
        </div>
      </div>
    </section>
  );
};

export default AppShowcase;
