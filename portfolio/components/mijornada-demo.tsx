import React, { useEffect, useRef, useState } from "react";
import { useLang } from "../lib/lang";
import type { Lang } from "../constants";

/* Interactive product tour of "Mi Jornada" (Alejandro's shift & hours web app).
 * Everything is drawn with HTML/CSS and sample data — no screenshots, no personal data. */

const C = { bg: "#0A1828", panel: "#10233A", raise: "#173050", line: "rgba(232,241,247,.1)", fg: "#E8F1F7", mute: "#8AA3B8", mint: "#3DDC97", amber: "#F5B544", red: "#FF6B6B", blue: "#5AA9FF" };

type T3 = Record<Lang, string>;
const VIEWS: { id: string; icon: string; label: string; caption: T3 }[] = [
  { id: "semana", icon: "▦", label: "Semana", caption: { es: "Agenda semanal con turnos, colación descontada y horas programadas.", pt: "Agenda semanal com turnos, intervalo descontado e horas programadas.", en: "Weekly agenda with shifts, unpaid breaks deducted and scheduled hours." } },
  { id: "gmail", icon: "✉", label: "Importar", caption: { es: "Lee el correo de horarios en Gmail y lo convierte en turnos, con revisión antes de guardar.", pt: "Lê o e-mail de horários no Gmail e transforma em turnos, com revisão antes de salvar.", en: "Reads the schedule email in Gmail and turns it into shifts, with a review step before saving." } },
  { id: "marcas", icon: "◷", label: "Marcas", caption: { es: "Cruza las marcas de asistencia con el turno: diferencias, duplicados y alertas.", pt: "Cruza as marcações de ponto com o turno: diferenças, duplicados e alertas.", en: "Matches clock-in records against each shift: differences, duplicates and alerts." } },
  { id: "extras", icon: "＋", label: "Horas extra", caption: { es: "Horas extra manuales con seguimiento: registradas, aprobadas y pagadas.", pt: "Horas extras manuais com acompanhamento: registradas, aprovadas e pagas.", en: "Manual overtime with tracking: logged, approved and paid." } },
  { id: "cierre", icon: "▣", label: "Cierre", caption: { es: "Cierre mensual con cifras fijadas y exportación a Excel y PDF.", pt: "Fechamento mensal com valores fixados e exportação para Excel e PDF.", en: "Monthly close with locked figures and Excel/PDF export." } },
];

const DAYS = [
  { d: "Lun", n: 26, off: true },
  { d: "Mar", n: 27, s: "11:00", e: "20:00", done: true },
  { d: "Mié", n: 28, s: "11:30", e: "20:00", done: true },
  { d: "Jue", n: 29, s: "11:00", e: "20:00", warn: true },
  { d: "Vie", n: 30, s: "11:00", e: "20:00" },
  { d: "Sáb", n: 31, s: "11:00", e: "20:00" },
  { d: "Dom", n: 1, off: true },
];

const useCount = (to: number, on: boolean, ms = 1100) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) return setV(0);
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, on, ms]);
  return v;
};

const hm = (h: number) => `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, "0")} min`;

/** Elements with data-in fade up one after another whenever a view mounts. */
const Stagger: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = Array.from(ref.current!.querySelectorAll<HTMLElement>("[data-in]"));
    els.forEach((el, i) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
      setTimeout(() => {
        el.style.transition = "opacity .55s ease, transform .55s cubic-bezier(.2,.8,.2,1)";
        el.style.opacity = "1";
        el.style.transform = "none";
      }, 80 + i * 70);
    });
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
};

const Pill = ({ c, children }: { c: string; children: React.ReactNode }) => (
  <span style={{ background: `${c}22`, color: c, border: `1px solid ${c}55` }} className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold">{children}</span>
);

const Semana = () => {
  const total = useCount(42, true);
  return (
    <Stagger>
      <div data-in className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p style={{ color: C.mute }} className="text-[13px]">26 oct – 1 nov</p>
          <p className="text-[22px] font-semibold">Mi semana</p>
        </div>
        <div className="text-right">
          <p style={{ color: C.mute }} className="text-[12px]">Programadas</p>
          <p style={{ color: C.mint }} className="text-[26px] font-bold tabular-nums">{Math.round(total)} h</p>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {DAYS.map((x) => (
          <div key={x.n} data-in style={{ background: x.off ? "transparent" : C.raise, border: `1px solid ${x.off ? C.line : "transparent"}` }} className="flex flex-col rounded-xl p-1.5 sm:min-h-[180px] sm:p-2.5">
            <p style={{ color: C.mute }} className="text-[11px] sm:text-[12px]">{x.d}</p>
            <p className="text-[16px] font-semibold sm:text-[18px]">{x.n}</p>
            {x.off ? (
              <p style={{ color: C.mute }} className="mt-auto text-[11px] sm:text-[12px]">Libre</p>
            ) : (
              <>
                <div className="relative mt-2 h-16 overflow-hidden rounded-lg sm:h-24" style={{ background: `${C.mint}14` }}>
                  <div className="absolute inset-x-0 top-[12%] bottom-[8%] rounded-lg" style={{ background: `linear-gradient(180deg, ${C.mint}55, ${C.mint}22)`, borderLeft: `3px solid ${C.mint}` }} />
                  <div className="absolute inset-x-0 top-[48%] h-[8%]" style={{ background: `repeating-linear-gradient(45deg, ${C.bg}88 0 4px, transparent 4px 8px)` }} title="Colación" />
                </div>
                <p className="mt-1.5 text-[10px] tabular-nums sm:text-[12px]">{x.s}<br />{x.e}</p>
                <p className="mt-1 text-[12px]" style={{ color: x.done ? C.mint : x.warn ? C.amber : C.mute }}>{x.done ? "✓" : x.warn ? "⚠" : "·"}<span className="hidden sm:inline"> {x.done ? "trabajado" : x.warn ? "revisar" : "pendiente"}</span></p>
              </>
            )}
          </div>
        ))}
      </div>
      <p data-in style={{ color: C.mute }} className="mt-3 text-[12px]">▨ Colación de 30 min descontada automáticamente</p>
    </Stagger>
  );
};

const Gmail = () => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = [setTimeout(() => setStep(1), 900), setTimeout(() => setStep(2), 2200), setTimeout(() => setStep(3), 3600)];
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <Stagger className="grid gap-4 md:grid-cols-[1fr_auto_1.2fr] md:items-center">
      <div data-in style={{ background: "#fff", color: "#1d2733" }} className="rounded-xl p-4 shadow-xl">
        <p className="text-[12px] text-gray-500">De: horarios@empresa · Gmail</p>
        <p className="mt-1 text-[15px] font-semibold">Tu horario · semana 26 oct</p>
        <div className="mt-3 space-y-1 font-mono text-[11px] text-gray-600">
          {DAYS.map((x) => <p key={x.n}>{x.d} {x.n} · {x.off ? "LIBRE" : `${x.s}-${x.e} c=30`}</p>)}
        </div>
      </div>
      <div data-in className="flex justify-center md:flex-col">
        <span style={{ color: C.mint, transform: step ? "scale(1.15)" : "none", transition: "transform .4s" }} className="text-3xl md:rotate-0">→</span>
      </div>
      <div data-in style={{ background: C.raise }} className="rounded-xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[15px] font-semibold">Turnos detectados</p>
          <Pill c={step >= 1 ? C.mint : C.mute}>{step >= 1 ? "7 días leídos" : "Leyendo…"}</Pill>
        </div>
        <div className="space-y-1.5">
          {DAYS.map((x, i) => (
            <div key={x.n} style={{ opacity: step >= 1 ? 1 : 0, transform: step >= 1 ? "none" : "translateX(-12px)", transition: `all .45s ease ${i * 90}ms`, borderBottom: `1px solid ${C.line}` }} className="flex justify-between py-1 text-[13px]">
              <span>{x.d} {x.n}</span>
              <span style={{ color: x.off ? C.mute : C.fg }} className="tabular-nums">{x.off ? "Libre" : `${x.s} – ${x.e}`}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <span style={{ border: `1px solid ${C.line}`, opacity: step >= 2 ? 1 : 0.4 }} className="rounded-lg px-3 py-1.5 text-[13px]">{step >= 2 ? "✓ Revisado" : "Revisar turnos"}</span>
          <span style={{ background: step >= 3 ? C.mint : C.panel, color: step >= 3 ? C.bg : C.mute, transition: "all .4s" }} className="rounded-lg px-3 py-1.5 text-[13px] font-semibold">{step >= 3 ? "✓ Semana guardada" : "Guardar semana"}</span>
        </div>
      </div>
    </Stagger>
  );
};

const MARKS = [
  { d: "Mar 27", in: "10:56", out: "20:04", diff: "+8 min", c: C.mint },
  { d: "Mié 28", in: "11:31", out: "20:01", diff: "+0 min", c: C.mint, dup: true },
  { d: "Jue 29", in: "10:58", out: "—", diff: "Falta salida", c: C.amber },
];
const Marcas = () => (
  <Stagger>
    <div data-in className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <p className="text-[22px] font-semibold">Marcas de asistencia</p>
      <Pill c={C.blue}>Sincronizado hace 5 min</Pill>
    </div>
    <div className="space-y-2.5">
      {MARKS.map((m) => (
        <div key={m.d} data-in style={{ background: C.raise }} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl p-3 sm:gap-5 sm:p-4">
          <span className="w-14 text-[14px] font-semibold">{m.d}</span>
          <div className="relative h-8">
            <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded" style={{ background: C.line }} />
            <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded" style={{ left: "8%", right: m.out === "—" ? "40%" : "6%", background: m.c }} />
            <span className="absolute top-1/2 -translate-y-1/2 rounded-md px-1.5 text-[11px] font-semibold tabular-nums" style={{ left: "2%", background: C.bg }}>{m.in}</span>
            {m.dup && <span className="absolute -top-2 text-[10px]" style={{ left: "16%", color: C.blue }}>duplicada · no suma</span>}
            <span className="absolute right-0 top-1/2 -translate-y-1/2 rounded-md px-1.5 text-[11px] font-semibold tabular-nums" style={{ background: C.bg }}>{m.out}</span>
          </div>
          <Pill c={m.c}>{m.diff}</Pill>
        </div>
      ))}
    </div>
    <div data-in style={{ background: `${C.amber}18`, border: `1px solid ${C.amber}55` }} className="mt-4 rounded-xl p-3 text-[13px]">
      <b style={{ color: C.amber }}>⚠ Alerta:</b> el jueves 29 tiene entrada pero no salida. Revisa la marca antes del cierre.
    </div>
  </Stagger>
);

const WEEKS = [{ w: "Sem 1", h: 2.5 }, { w: "Sem 2", h: 1 }, { w: "Sem 3", h: 3.5 }, { w: "Sem 4", h: 1.5 }];
const Extras = () => {
  const [grow, setGrow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setGrow(true), 250);
    return () => clearTimeout(t);
  }, []);
  const total = useCount(8.5, true);
  return (
    <Stagger className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
      <div data-in style={{ background: C.raise }} className="rounded-xl p-4">
        <div className="mb-3 flex items-end justify-between">
          <p className="text-[15px] font-semibold">Horas extra · noviembre</p>
          <p style={{ color: C.mint }} className="text-[22px] font-bold tabular-nums">{hm(total)}</p>
        </div>
        <div className="flex h-44 items-end gap-3">
          {WEEKS.map((x, i) => (
            <div key={x.w} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[11px] tabular-nums" style={{ color: C.mute }}>{x.h} h</span>
              <div className="w-full rounded-t-lg" style={{ height: grow ? `${(x.h / 4) * 130}px` : "0px", background: `linear-gradient(180deg, ${C.mint}, ${C.mint}55)`, transition: `height .9s cubic-bezier(.2,.8,.2,1) ${i * 120}ms` }} />
              <span className="text-[11px]" style={{ color: C.mute }}>{x.w}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2.5">
        {[{ k: "Registradas", v: "8 h 30 min", c: C.blue }, { k: "Aprobadas", v: "6 h 00 min", c: C.mint }, { k: "Pagadas", v: "3 h 30 min", c: C.amber }].map((s) => (
          <div key={s.k} data-in style={{ background: C.raise }} className="flex items-center justify-between rounded-xl p-4">
            <Pill c={s.c}>{s.k}</Pill>
            <span className="text-[17px] font-semibold tabular-nums">{s.v}</span>
          </div>
        ))}
        <div data-in style={{ border: `1px dashed ${C.mint}88`, color: C.mint }} className="rounded-xl p-3 text-center text-[13px] font-semibold">＋ Agregar horas extra al turno</div>
      </div>
    </Stagger>
  );
};

const Cierre = () => {
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLocked(true), 1800);
    return () => clearTimeout(t);
  }, []);
  const a = useCount(168, true), b = useCount(171.33, true), c = useCount(8.5, true);
  return (
    <Stagger>
      <div data-in className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[22px] font-semibold">Cierre de noviembre</p>
        <span style={{ background: locked ? `${C.mint}22` : "transparent", color: locked ? C.mint : C.mute, border: `1px solid ${locked ? C.mint : C.line}`, transform: locked ? "rotate(-4deg) scale(1.05)" : "none", transition: "all .5s cubic-bezier(.3,1.6,.5,1)" }} className="rounded-lg px-3 py-1 text-[13px] font-bold">{locked ? "🔒 MES CERRADO" : "Abierto"}</span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-3">
        {[{ k: "Programadas", v: hm(a) }, { k: "Trabajadas", v: hm(b) }, { k: "Horas extra", v: hm(c) }].map((s) => (
          <div key={s.k} data-in style={{ background: C.raise }} className="rounded-xl p-4">
            <p style={{ color: C.mute }} className="text-[12px]">{s.k}</p>
            <p className="mt-1 text-[20px] font-bold tabular-nums">{s.v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {["⬇ Excel (.xlsx)", "⬇ PDF", "↺ Reabrir mes"].map((x, i) => (
          <span key={x} data-in style={{ background: i === 0 ? C.mint : C.raise, color: i === 0 ? C.bg : C.fg }} className="rounded-lg px-4 py-2 text-[13px] font-semibold">{x}</span>
        ))}
      </div>
      <p data-in style={{ color: C.mute }} className="mt-3 text-[12px]">Historial de cambios y papelera recuperable · datos sincronizados en la nube entre iPhone y PC</p>
    </Stagger>
  );
};

const RENDER: Record<string, React.FC> = { semana: Semana, gmail: Gmail, marcas: Marcas, extras: Extras, cierre: Cierre };

const MiJornadaDemo = () => {
  const { lang } = useLang();
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.25 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !seen) return;
    const t = setTimeout(() => setI((x) => (x + 1) % VIEWS.length), 6500);
    return () => clearTimeout(t);
  }, [i, auto, seen]);
  const V = VIEWS[i];
  const View = RENDER[V.id];
  const pick = (k: number) => {
    setAuto(false);
    setI(k);
  };

  return (
    <div ref={root} className="mt-2">
      <div style={{ background: C.bg, color: C.fg, border: `1px solid ${C.line}`, fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif" }} className="overflow-hidden rounded-2xl shadow-[0_40px_100px_-30px_rgba(61,220,151,.35)]">
        {/* window bar */}
        <div style={{ background: C.panel, borderBottom: `1px solid ${C.line}` }} className="flex items-center gap-2 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-[#FF5F57]" /><span className="h-3 w-3 rounded-full bg-[#FEBC2E]" /><span className="h-3 w-3 rounded-full bg-[#28C840]" />
          <span style={{ background: C.bg, color: C.mute }} className="mx-auto hidden truncate rounded-md px-3 py-0.5 text-[12px] sm:block">mi-jornada · app web</span>
        </div>
        <div className="grid md:grid-cols-[200px_1fr]">
          {/* sidebar / tabs */}
          <nav style={{ background: C.panel, borderRight: `1px solid ${C.line}` }} className="flex gap-1 overflow-x-auto p-2 md:flex-col md:p-3">
            <p className="hidden px-2 pb-3 pt-1 text-[17px] font-bold md:block">
              <span style={{ color: C.mint }}>●</span> Mi Jornada
            </p>
            {VIEWS.map((v, k) => (
              <button key={v.id} onClick={() => pick(k)} style={{ background: k === i ? `${C.mint}1f` : "transparent", color: k === i ? C.mint : C.mute }} className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-semibold transition-colors">
                <span className="w-4 text-center">{v.icon}</span>{v.label}
              </button>
            ))}
            <div className="mt-auto hidden px-2 pt-6 md:block">
              <div className="h-1 overflow-hidden rounded" style={{ background: C.line }}>
                {seen && auto && <div key={i} className="h-full" style={{ background: C.mint, animation: "mjbar 6.5s linear forwards" }} />}
              </div>
              <p style={{ color: C.mute }} className="mt-2 text-[11px]">{auto ? "Recorrido automático" : "Modo manual"}</p>
            </div>
          </nav>
          <div className="min-h-[430px] p-4 sm:p-6">
            {seen && <View key={V.id} />}
          </div>
        </div>
      </div>
      <style>{`@keyframes mjbar{from{width:0}to{width:100%}}`}</style>
      <p className="mt-4 min-h-[48px] text-[16px] leading-relaxed text-fg/80">
        <span style={{ color: C.mint }} className="font-semibold">{V.label} · </span>
        {V.caption[lang]}
      </p>
    </div>
  );
};

export default MiJornadaDemo;
