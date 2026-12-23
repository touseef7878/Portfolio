import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/scrollManager";

/* ── Radar data ─────────────────────────────────────── */
const AXES = [
  { label: "ML / AI",          value: 0.85, color: "#22C55E" },
  { label: "Full-Stack Web",   value: 0.88, color: "#22C55E" },
  { label: "Data / DBs",       value: 0.80, color: "#22C55E" },
  { label: "DevOps / Deploy",  value: 0.78, color: "#22C55E" },
  { label: "Tools & Workflow", value: 0.82, color: "#22C55E" },
  { label: "Android / Mobile", value: 0.70, color: "#22C55E" },
];

const N   = AXES.length;
const CX  = 160;          // centre x
const CY  = 160;          // centre y
const R   = 120;          // outer radius
const LEVELS = 4;         // concentric rings

/* polar → cartesian */
function pt(angle: number, radius: number) {
  return {
    x: CX + radius * Math.sin(angle),
    y: CY - radius * Math.cos(angle),
  };
}

/* build polygon points string */
function polygon(values: number[], r: number) {
  return values
    .map((v, i) => {
      const p = pt((2 * Math.PI * i) / N, v * r);
      return `${p.x},${p.y}`;
    })
    .join(" ");
}

/* ── Skill tag rows ───────────────────────────────────── */
const TAG_GROUPS = [
  {
    label: "ML / AI",
    color: "#22C55E",
    tags: ["PyTorch", "TensorFlow", "YOLOv8", "scikit-learn", "BERT", "NLTK", "OpenCV"],
  },
  {
    label: "Full-Stack Web",
    color: "#60A5FA",
    tags: ["React", "Next.js", "TypeScript", "FastAPI", "Flask", "Tailwind CSS", "Node.js"],
  },
  {
    label: "Data / DBs",
    color: "#A78BFA",
    tags: ["Supabase", "PostgreSQL", "MySQL"],
  },
  {
    label: "DevOps / Deploy",
    color: "#FB923C",
    tags: ["Vercel", "Render", "Railway", "Git", "GitHub"],
  },
  {
    label: "Tools",
    color: "#F472B6",
    tags: ["Figma", "n8n", "REST APIs"],
  },
  {
    label: "Android / Mobile",
    color: "#34D399",
    tags: ["Native Android", "Offline-first", "API integration"],
  },
];

/* ── Animated radar polygon ──────────────────────────── */
function RadarChart({ animate }: { animate: boolean }) {
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const DURATION = 1400; // ms

  useEffect(() => {
    if (!animate) return;
    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const p = Math.min((now - startRef.current) / DURATION, 1);
      // ease out cubic
      setProgress(1 - Math.pow(1 - p, 3));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [animate]);

  const vals = AXES.map((a) => a.value * progress);
  const polyPts = polygon(vals, R);

  /* axis endpoints */
  const axisEndpoints = AXES.map((_, i) => pt((2 * Math.PI * i) / N, R));

  /* level ring polygons */
  const levelPolygons = Array.from({ length: LEVELS }, (_, li) => {
    const r = (R * (li + 1)) / LEVELS;
    return Array.from({ length: N }, (__, i) => {
      const p = pt((2 * Math.PI * i) / N, r);
      return `${p.x},${p.y}`;
    }).join(" ");
  });

  return (
    <svg
      viewBox={`0 0 ${CX * 2} ${CY * 2}`}
      className="w-full max-w-[340px] mx-auto"
      style={{ overflow: "visible" }}
    >
      {/* ── Level rings ── */}
      {levelPolygons.map((pts, li) => (
        <polygon
          key={li}
          points={pts}
          fill="none"
          stroke="#1A2B1E"
          strokeWidth="1"
          opacity={0.7 + li * 0.07}
        />
      ))}

      {/* ── Axis lines ── */}
      {axisEndpoints.map((ep, i) => (
        <line
          key={i}
          x1={CX} y1={CY}
          x2={ep.x} y2={ep.y}
          stroke="#1A2B1E"
          strokeWidth="1"
        />
      ))}

      {/* ── Filled data polygon ── */}
      <polygon
        points={polyPts}
        fill="rgba(34,197,94,0.12)"
        stroke="#22C55E"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* ── Data point dots ── */}
      {vals.map((v, i) => {
        const p = pt((2 * Math.PI * i) / N, v * R);
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3.5"
            fill="#22C55E"
            stroke="#0D0D0D"
            strokeWidth="1.5"
          />
        );
      })}

      {/* ── Axis labels ── */}
      {AXES.map((ax, i) => {
        const angle = (2 * Math.PI * i) / N;
        const labelR = R + 24;
        const lp = pt(angle, labelR);

        // anchor logic
        const sinA = Math.sin(angle);
        const anchor = sinA > 0.2 ? "start" : sinA < -0.2 ? "end" : "middle";
        // vertical nudge
        const cosA = Math.cos(angle);
        const dy = cosA < -0.5 ? "-0.4em" : cosA > 0.5 ? "1em" : "0.35em";

        return (
          <text
            key={i}
            x={lp.x}
            y={lp.y}
            dy={dy}
            textAnchor={anchor}
            fontSize="9.5"
            fontFamily="'Space Grotesk', sans-serif"
            fontWeight="600"
            letterSpacing="0.04em"
            fill="#6B7F70"
          >
            {ax.label}
          </text>
        );
      })}

      {/* ── Centre dot ── */}
      <circle cx={CX} cy={CY} r="3" fill="#1A2B1E" />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════ */

const SkillsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [radarAnimate, setRadarAnimate] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".skills-heading",
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: ".skills-heading", start: "top 88%", once: true } }
      );

      gsap.fromTo(".skills-radar-col",
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.9, ease: "power3.out",
          scrollTrigger: {
            trigger: ".skills-radar-col",
            start: "top 82%",
            once: true,
            onEnter: () => setRadarAnimate(true),
          },
        }
      );

      gsap.fromTo(".skills-tag-group",
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 0.55, ease: "power3.out", stagger: 0.1,
          scrollTrigger: { trigger: ".skills-tag-group", start: "top 85%", once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="flex flex-col justify-center"
      style={{ background: "#0D0D0D", minHeight: "100svh" }}
    >
      <div className="w-full px-6 py-16 max-w-6xl mx-auto">

        {/* Heading */}
        <div className="skills-heading mb-10 opacity-0">
          <span className="section-label mb-4 inline-flex">Tech Stack</span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mt-4" style={{ color: "#FFFFFF" }}>
            My Skills
          </h2>
          <p className="text-sm mt-3" style={{ color: "#555555" }}>
            Domains I work across — visualised by relative depth
          </p>
        </div>

        {/* Two-col: radar left, tags right */}
        <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* ── Radar ── */}
          <div
            className="skills-radar-col opacity-0 rounded-2xl flex items-center justify-center p-6"
            style={{ background: "#111111", border: "1px solid #1A2B1E" }}
          >
            <RadarChart animate={radarAnimate} />
          </div>

          {/* ── Tag groups ── */}
          <div className="flex flex-col gap-5">
            {TAG_GROUPS.map((g) => (
              <div key={g.label} className="skills-tag-group opacity-0">
                <p
                  className="text-[9px] font-bold uppercase tracking-widest mb-2"
                  style={{ color: g.color }}
                >
                  {g.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {g.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] px-2.5 py-1 rounded-md font-medium transition-colors duration-200"
                      style={{
                        background: "#161616",
                        border: "1px solid #222222",
                        color: "#888888",
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = g.color + "55";
                        (e.currentTarget as HTMLElement).style.color = g.color;
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.borderColor = "#222222";
                        (e.currentTarget as HTMLElement).style.color = "#888888";
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
