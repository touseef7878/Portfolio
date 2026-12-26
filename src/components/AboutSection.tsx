import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/scrollManager";
import AnimatedCounter from "./AnimatedCounter";
import { useScrollAnimation } from "./useScrollAnimation";

const stats = [
  { value: "4+",  label: "Projects shipped" },
  { value: "2",   label: "Internships" },
  { value: "15+", label: "Technologies" },
];

/* ── Terminal lines ── */
type LineType = "cmd" | "out" | "spacer";
interface TermLine {
  type: LineType;
  prompt?: string;
  text: string;
  color?: string;
}

const LINES: TermLine[] = [
  { type: "cmd",    prompt: "~",  text: "whoami" },
  { type: "out",    text: "Touseef Ur Rehman",          color: "#FFFFFF" },
  { type: "spacer", text: "" },
  { type: "cmd",    prompt: "~",  text: "cat role.txt" },
  { type: "out",    text: "ML Engineer · Full-Stack Developer",   color: "#22C55E" },
  { type: "out",    text: "AI Problem Solver · Co-founder @ Duonex", color: "#22C55E" },
  { type: "spacer", text: "" },
  { type: "cmd",    prompt: "~",  text: "cat stack.json" },
  { type: "out",    text: '{ "ml":   ["PyTorch","YOLOv8","scikit-learn"] }', color: "#8A9E8E" },
  { type: "out",    text: '{ "web":  ["React","Next.js","FastAPI","Supabase"] }', color: "#8A9E8E" },
  { type: "spacer", text: "" },
  { type: "cmd",    prompt: "~",  text: "status --check" },
  { type: "out",    text: "● Available for opportunities",        color: "#22C55E" },
  { type: "spacer", text: "" },
  { type: "cmd",    prompt: "~",  text: "locate --me" },
  { type: "out",    text: "Taxila, Punjab, Pakistan 🇵🇰",          color: "#8A9E8E" },
];

/* Typewriter for a single line */
function useTypewriter(target: string, started: boolean, speed = 38) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    if (!started) { setDisplayed(""); return; }
    if (displayed.length >= target.length) return;
    const id = setTimeout(
      () => setDisplayed(target.slice(0, displayed.length + 1)),
      speed
    );
    return () => clearTimeout(id);
  }, [started, displayed, target, speed]);
  return displayed;
}

/* Each visible terminal line */
function TerminalLine({ line, active, done, onDone }: {
  line: TermLine;
  active: boolean;
  done: boolean;
  onDone: () => void;
}) {
  const isCmd = line.type === "cmd";
  const typed = useTypewriter(line.text, active && isCmd, 42);

  /* For output lines, reveal instantly once active */
  useEffect(() => {
    if (!active) return;
    if (!isCmd) { onDone(); return; }
    if (typed === line.text) onDone();
  }, [active, isCmd, typed, line.text, onDone]);

  if (line.type === "spacer") return <div className="h-2" />;

  if (isCmd) {
    return (
      <div className="flex items-center gap-1.5 font-mono text-[11px] leading-6">
        <span style={{ color: "#22C55E" }}>touseef</span>
        <span style={{ color: "#555" }}>@</span>
        <span style={{ color: "#4A9EFF" }}>portfolio</span>
        <span style={{ color: "#555" }}>:</span>
        <span style={{ color: "#A78BFA" }}>{line.prompt}</span>
        <span style={{ color: "#555" }}>$</span>
        <span style={{ color: "#EBEBEB", marginLeft: "6px" }}>{done ? line.text : typed}</span>
        {active && !done && (
          <span
            className="inline-block w-[6px] h-[13px] ml-0.5 align-middle"
            style={{ background: "#22C55E", animation: "typewriter-blink 0.9s step-end infinite" }}
          />
        )}
      </div>
    );
  }

  /* output line */
  return (
    <div
      className="font-mono text-[11px] leading-6 pl-4 transition-opacity duration-200"
      style={{ color: line.color ?? "#8A9E8E", opacity: active || done ? 1 : 0 }}
    >
      {line.text}
    </div>
  );
}

/* ── Main terminal widget ── */
function Terminal({ started }: { started: boolean }) {
  /* index of the line currently being typed / revealed */
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    if (started && current === -1) setCurrent(0);
  }, [started, current]);

  const advance = (i: number) => {
    // small delay between lines for realism
    setTimeout(() => setCurrent(i + 1), i === current ? 120 : 0);
  };

  return (
    <div
      className="w-full rounded-xl overflow-hidden"
      style={{ background: "#0D1210", border: "1px solid #1A2B1E", fontFamily: "'JetBrains Mono', monospace" }}
    >
      {/* Title bar */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ background: "#111814", borderBottom: "1px solid #1A2B1E" }}
      >
        <span className="w-3 h-3 rounded-full" style={{ background: "#FF5F57" }} />
        <span className="w-3 h-3 rounded-full" style={{ background: "#FEBC2E" }} />
        <span className="w-3 h-3 rounded-full" style={{ background: "#28C840" }} />
        <span className="ml-3 text-[10px] tracking-wide" style={{ color: "#3A5040" }}>
          touseef — portfolio — zsh
        </span>
      </div>

      {/* Body */}
      <div className="px-5 py-5 space-y-0.5" style={{ minHeight: "280px" }}>
        {LINES.map((line, i) => (
          <TerminalLine
            key={i}
            line={line}
            active={i === current}
            done={i < current}
            onDone={() => advance(i)}
          />
        ))}

        {/* Idle cursor after all lines are done */}
        {current >= LINES.length && (
          <div className="flex items-center gap-1.5 font-mono text-[11px] leading-6 mt-1">
            <span style={{ color: "#22C55E" }}>touseef</span>
            <span style={{ color: "#555" }}>@</span>
            <span style={{ color: "#4A9EFF" }}>portfolio</span>
            <span style={{ color: "#555" }}>:</span>
            <span style={{ color: "#A78BFA" }}>~</span>
            <span style={{ color: "#555" }}>$</span>
            <span
              className="inline-block w-[6px] h-[13px] ml-2 align-middle"
              style={{ background: "#22C55E", animation: "typewriter-blink 0.9s step-end infinite" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════ */

const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { ref: counterRef, isVisible } = useScrollAnimation(0.2);
  const [terminalStarted, setTerminalStarted] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".about-line",
        { width: "0%" },
        { width: "100%", duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: ".about-line", start: "top 88%", once: true } }
      );

      gsap.fromTo(".about-heading",
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: ".about-heading", start: "top 88%", once: true } }
      );

      gsap.fromTo(".about-terminal",
        { opacity: 0, x: -50 },
        { opacity: 1, x: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: {
            trigger: ".about-terminal",
            start: "top 85%",
            once: true,
            onEnter: () => setTerminalStarted(true),
          }
        }
      );

      gsap.fromTo(".about-text-block",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.12,
          scrollTrigger: { trigger: ".about-text-block", start: "top 85%", once: true } }
      );

      gsap.fromTo(".about-stat",
        { opacity: 0, y: 24, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.4)", stagger: 0.1,
          scrollTrigger: { trigger: ".about-stat", start: "top 90%", once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="flex flex-col justify-center" style={{ background: "#0A0A0A", minHeight: "100svh" }}>
      <div className="w-full px-6 py-16 max-w-6xl mx-auto">

        {/* Section header */}
        <div className="about-heading mb-10 opacity-0">
          <span className="section-label mb-4 inline-flex">About</span>
          <div className="flex items-end gap-6 mt-4">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight" style={{ color: "#FFFFFF" }}>
              Who I Am
            </h2>
            <div className="about-line hidden md:block h-px flex-1 mb-3" style={{ background: "#222222", width: 0 }} />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-14 items-start">

          {/* ── Terminal col ── */}
          <div className="about-terminal opacity-0">
            <Terminal started={terminalStarted} />
          </div>

          {/* ── Text col ── */}
          <div className="mt-2 md:mt-6 space-y-4">
            <div className="about-text-block opacity-0">
              <p className="text-base md:text-lg leading-[1.85]" style={{ color: "#EBEBEB" }}>
                I'm a Computer Science graduate from{" "}
                <span style={{ color: "#FFFFFF", fontWeight: 600 }}>HITEC University Taxila</span>{" "}
                (2022–2026) with a strong foundation in both machine learning and full-stack web development.
              </p>
            </div>

            <div className="about-text-block opacity-0">
              <p className="text-sm md:text-base leading-[1.85]" style={{ color: "#888888" }}>
                I've worked on production ML systems — object detection pipelines, time-series
                forecasting models — and built full-stack products end to end. I co-founded{" "}
                <a href="https://duonex.vercel.app" target="_blank" rel="noopener noreferrer"
                  className="font-semibold transition-colors" style={{ color: "#22C55E" }}>
                  Duonex
                </a>
                , a studio delivering ML/AI, web, UI/UX, and Android services.
              </p>
            </div>

            <div className="about-text-block opacity-0">
              <p className="text-sm leading-[1.85]" style={{ color: "#555555" }}>
                I care about building software with real utility — especially projects that account
                for real-world constraints like unreliable internet and infrastructure gaps common
                in Pakistan.
              </p>
            </div>

            {/* Divider */}
            <div className="about-text-block opacity-0 pt-2">
              <div style={{ height: "1px", background: "#1A1A1A" }} />
            </div>

            {/* Stats */}
            <div ref={counterRef} className="grid grid-cols-3 gap-2 sm:gap-4 pt-2">
              {stats.map((s) => (
                <div key={s.label} className="about-stat opacity-0">
                  <p className="text-3xl md:text-4xl font-black mb-1" style={{ color: "#22C55E" }}>
                    <AnimatedCounter end={s.value} isVisible={isVisible} />
                  </p>
                  <p className="text-[10px] uppercase tracking-widest font-medium" style={{ color: "#555555" }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AboutSection;
