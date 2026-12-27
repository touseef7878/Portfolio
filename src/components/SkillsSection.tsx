import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/scrollManager";

// ─── Types ────────────────────────────────────────────────────────────────────
type Level = "core" | "comfortable" | "exploring";

interface Skill {
  name: string;
  featured?: boolean;
  proof?: { project: string; detail: string };
}

interface Group {
  label: string;
  color: string;
  level: Level;
  skills: Skill[];
}

// ─── Level metadata (single source of truth) ─────────────────────────────────
const LEVEL_META: Record<Level, { fill: number; label: string; labelColor: string }> = {
  core:        { fill: 1.00, label: "Core",        labelColor: "#22C55E" },
  comfortable: { fill: 0.65, label: "Comfortable", labelColor: "#FB923C" },
  exploring:   { fill: 0.35, label: "Exploring",   labelColor: "#60A5FA" },
};

// ─── Skill groups ─────────────────────────────────────────────────────────────
const GROUPS: Group[] = [
  {
    label: "ML / AI",
    color: "#22C55E",
    level: "core",
    skills: [
      { name: "PyTorch",        featured: true, proof: { project: "OceanGuard AI",          detail: "LSTM/GRU forecasting models" } },
      { name: "YOLOv26s",        featured: true, proof: { project: "OceanGuard AI",          detail: "Marine debris detection, 71.5 mAP@50" } },
      { name: "scikit-learn",   featured: true, proof: { project: "Elevvo Internship",      detail: "Loan prediction + K-Means clustering" } },
      { name: "OpenCV",                         proof: { project: "Elevvo Internship",      detail: "Real-time CV pipeline" } },
      { name: "BERT / RoBERTa",                proof: { project: "Cyberbullying Detection", detail: "Transformer benchmark on FGCD dataset" } },
      { name: "HuggingFace",                   proof: { project: "Cyberbullying Detection", detail: "Fine-tuned transformer models" } },
      { name: "TensorFlow" },
    ],
  },
  {
    label: "Full-Stack Web",
    color: "#60A5FA",
    level: "core",
    skills: [
      { name: "React",        featured: true, proof: { project: "OceanGuard AI", detail: "Full dashboard with Leaflet heatmaps" } },
      { name: "Next.js",      featured: true, proof: { project: "Bilal Clothes", detail: "App Router + COD e-commerce storefront" } },
      { name: "FastAPI",      featured: true, proof: { project: "OceanGuard AI", detail: "ML inference API + Supabase integration" } },
      { name: "TypeScript",                   proof: { project: "OceanGuard AI", detail: "Full type-safe codebase" } },
      { name: "Tailwind CSS",                 proof: { project: "Duonex",        detail: "Complete marketing site" } },
      { name: "Flask",                        proof: { project: "RedFort360",    detail: "REST APIs for client web apps" } },
      { name: "Node.js" },
    ],
  },
  {
    label: "Data / DBs",
    color: "#A78BFA",
    level: "comfortable",
    skills: [
      { name: "Supabase",   featured: true, proof: { project: "Bilal Clothes", detail: "RLS + role-based auth + storage" } },
      { name: "PostgreSQL", featured: true, proof: { project: "OceanGuard AI", detail: "Time-series pollution data" } },
      { name: "MySQL" },
    ],
  },
  {
    label: "DevOps / Deploy",
    color: "#FB923C",
    level: "comfortable",
    skills: [
      { name: "Vercel",  featured: true, proof: { project: "Bilal Clothes", detail: "Production deployment + CI" } },
      { name: "Git",     featured: true, proof: { project: "All projects",  detail: "Version control across every project" } },
      { name: "Render",                  proof: { project: "RedFort360",    detail: "Flask API deployments" } },
      { name: "Railway",                 proof: { project: "RedFort360",    detail: "Backend service hosting" } },
      { name: "GitHub" },
    ],
  },
  {
    label: "Tools",
    color: "#F472B6",
    level: "comfortable",
    skills: [
      { name: "Figma",   featured: true, proof: { project: "Duonex",                detail: "Full brand identity & UI mockups" } },
      { name: "n8n",     featured: true, proof: { project: "Automation workflows",  detail: "Client process automation" } },
      { name: "Postman",                 proof: { project: "OceanGuard AI",          detail: "API testing & docs" } },
    ],
  },
  {
    label: "Android / Mobile",
    color: "#38BDF8",
    level: "exploring",
    skills: [
      { name: "Native Android", featured: true },
      { name: "Offline-first" },
      { name: "API integration" },
    ],
  },
];

// ─── Radar constants ──────────────────────────────────────────────────────────
const AXES = GROUPS.map((g) => ({
  label: g.label,
  color: g.color,
  value: LEVEL_META[g.level].fill,
}));

const N      = AXES.length;
const CX     = 170;
const CY     = 170;
const R      = 120;
const RINGS  = 5;

function pt(angle: number, radius: number) {
  return { x: CX + radius * Math.sin(angle), y: CY - radius * Math.cos(angle) };
}

function polygonPts(values: number[], r: number) {
  return values
    .map((v, i) => { const p = pt((2 * Math.PI * i) / N, v * r); return `${p.x},${p.y}`; })
    .join(" ");
}

// ─── Radar chart ──────────────────────────────────────────────────────────────
interface RadarProps { animate: boolean; hoveredGroup: string | null; }

function RadarChart({ animate, hoveredGroup }: RadarProps) {
  const [progress, setProgress] = useState(0);
  const rafRef   = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!animate) return;
    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const p = Math.min((now - startRef.current) / 1400, 1);
      setProgress(1 - Math.pow(1 - p, 3));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [animate]);

  const vals      = AXES.map((a) => a.value * progress);
  const polyPts   = polygonPts(vals, R);

  const rings = Array.from({ length: RINGS }, (_, li) => {
    const r = (R * (li + 1)) / RINGS;
    return Array.from({ length: N }, (__, i) => {
      const p = pt((2 * Math.PI * i) / N, r);
      return `${p.x},${p.y}`;
    }).join(" ");
  });

  return (
    <svg viewBox={`0 0 ${CX * 2} ${CY * 2}`} className="w-full max-w-[360px] mx-auto" style={{ overflow: "visible" }}>
      <defs>
        <filter id="radarGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Rings */}
      {rings.map((pts, li) => (
        <polygon key={li} points={pts} fill="none"
          stroke="#222" strokeWidth={li === RINGS - 1 ? "1.2" : "0.7"}
          opacity={0.4 + li * 0.12}
        />
      ))}

      {/* Axis spokes */}
      {AXES.map((ax, i) => {
        const ep  = pt((2 * Math.PI * i) / N, R);
        const hov = hoveredGroup === ax.label;
        return (
          <line key={i} x1={CX} y1={CY} x2={ep.x} y2={ep.y}
            stroke={hov ? ax.color : "#282828"}
            strokeWidth={hov ? "1.5" : "0.8"}
            style={{ transition: "stroke 0.2s, stroke-width 0.2s" }}
          />
        );
      })}

      {/* Fill polygon */}
      <polygon points={polyPts} fill="rgba(255,255,255,0.03)" stroke="none" />

      {/* Colored edge segments */}
      {AXES.map((ax, i) => {
        const j   = (i + 1) % N;
        const p1  = pt((2 * Math.PI * i) / N, vals[i] * R);
        const p2  = pt((2 * Math.PI * j) / N, vals[j] * R);
        const hov = hoveredGroup === ax.label || hoveredGroup === AXES[j].label;
        return (
          <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
            stroke={ax.color}
            strokeWidth={hov ? "2.5" : "1.5"}
            opacity={hov ? 1 : 0.55}
            filter={hov ? "url(#radarGlow)" : undefined}
            style={{ transition: "stroke-width 0.2s, opacity 0.2s" }}
          />
        );
      })}

      {/* Data dots */}
      {AXES.map((ax, i) => {
        const p   = pt((2 * Math.PI * i) / N, vals[i] * R);
        const hov = hoveredGroup === ax.label;
        return (
          <circle key={i} cx={p.x} cy={p.y}
            r={hov ? 5.5 : 3.5}
            fill={ax.color} stroke="#0D0D0D" strokeWidth="1.5"
            filter={hov ? "url(#radarGlow)" : undefined}
            style={{ transition: "r 0.2s" }}
          />
        );
      })}

      {/* Axis labels */}
      {AXES.map((ax, i) => {
        const angle  = (2 * Math.PI * i) / N;
        const lp     = pt(angle, R + 26);
        const sinA   = Math.sin(angle);
        const cosA   = Math.cos(angle);
        const anchor = sinA > 0.2 ? "start" : sinA < -0.2 ? "end" : "middle";
        const dy     = cosA < -0.5 ? "-0.4em" : cosA > 0.5 ? "1em" : "0.35em";
        const hov    = hoveredGroup === ax.label;
        return (
          <text key={i} x={lp.x} y={lp.y} dy={dy}
            textAnchor={anchor} fontSize="9"
            fontFamily="'Space Grotesk', sans-serif"
            fontWeight="700" letterSpacing="0.05em"
            fill={hov ? ax.color : "#606060"}
            style={{ transition: "fill 0.2s" }}
          >
            {ax.label}
          </text>
        );
      })}

      {/* Centre */}
      <circle cx={CX} cy={CY} r="3" fill="#222" stroke="#333" strokeWidth="1" />
    </svg>
  );
}

// ─── Proof tooltip ────────────────────────────────────────────────────────────
function ProofTooltip({ proof, color, visible }: { proof: { project: string; detail: string }; color: string; visible: boolean }) {
  return (
    <div
      className="absolute z-50 bottom-full left-1/2 mb-2 w-max max-w-[200px] rounded-lg px-3 py-2 pointer-events-none"
      style={{
        transform: "translateX(-50%)",
        background: "#111",
        border: `1px solid ${color}44`,
        boxShadow: `0 0 16px ${color}22`,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.15s ease",
      }}
    >
      <p className="font-mono text-[10px] font-bold mb-0.5" style={{ color }}>{proof.project}</p>
      <p className="font-mono text-[9px]" style={{ color: "#A0A0A0" }}>{proof.detail}</p>
      <span className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
        style={{ borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `5px solid ${color}44` }}
      />
    </div>
  );
}

// ─── Skill chip ───────────────────────────────────────────────────────────────
function Chip({ skill, color }: { skill: Skill; color: string }) {
  const [hover, setHover] = useState(false);
  return (
    <span
      className="relative text-[10px] px-2.5 py-1 rounded-md font-medium cursor-default select-none"
      style={{
        background:  hover ? `${color}18`  : skill.featured ? `${color}0D` : "#161616",
        border:      `1px solid ${hover ? `${color}99` : skill.featured ? `${color}50` : "#252525"}`,
        color:       hover ? color : skill.featured ? "#D4D4D4" : "#A0A0A0",
        fontFamily:  "'JetBrains Mono', monospace",
        fontWeight:  skill.featured ? 600 : 400,
        transition:  "background 0.18s, border-color 0.18s, color 0.18s",
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {skill.name}
      {skill.proof && <ProofTooltip proof={skill.proof} color={color} visible={hover} />}
    </span>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────
const SkillsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [radarAnimate, setRadarAnimate] = useState(false);
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".skills-heading",
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: ".skills-heading", start: "top 88%", once: true } }
      );
      gsap.fromTo(".skills-chart-col",
        { opacity: 0, x: -40 },
        { opacity: 1, x: 0, duration: 0.85, ease: "power3.out",
          scrollTrigger: {
            trigger: ".skills-chart-col", start: "top 82%", once: true,
            onEnter: () => setRadarAnimate(true),
          },
        }
      );
      gsap.fromTo(".skills-tag-group",
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 0.55, ease: "power3.out", stagger: 0.09,
          scrollTrigger: { trigger: ".skills-tag-group", start: "top 85%", once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="skills" ref={sectionRef} className="flex flex-col justify-center"
      style={{ background: "#0D0D0D", minHeight: "100svh" }}
    >
      <div className="w-full px-6 py-16 max-w-6xl mx-auto">

        {/* Heading */}
        <div className="skills-heading mb-10 opacity-0">
          <span className="section-label mb-4 inline-flex">Tech Stack</span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mt-4" style={{ color: "#FFFFFF" }}>
            My Skills
          </h2>
          <p className="text-sm mt-3" style={{ color: "#707070" }}>
            Hover any skill to see proof from a real project.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* Radar col */}
          <div className="skills-chart-col opacity-0 rounded-2xl p-6 self-start flex flex-col items-center"
            style={{ background: "#111111", border: "1px solid #1E1E1E" }}
          >
            <RadarChart animate={radarAnimate} hoveredGroup={hoveredGroup} />

            {/* Category color legend */}
            <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
              {GROUPS.map((g) => (
                <span key={g.label}
                  className="flex items-center gap-1.5 font-mono text-[9px] cursor-default"
                  style={{ color: hoveredGroup === g.label ? g.color : "#606060", transition: "color 0.2s" }}
                  onMouseEnter={() => setHoveredGroup(g.label)}
                  onMouseLeave={() => setHoveredGroup(null)}
                >
                  <span className="inline-block w-2 h-2 rounded-full"
                    style={{ background: g.color, opacity: hoveredGroup === g.label ? 1 : 0.5 }}
                  />
                  {g.label}
                </span>
              ))}
            </div>

            {/* Depth legend */}
            <div className="mt-3 flex gap-4">
              {(["core", "comfortable", "exploring"] as Level[]).map((lvl) => (
                <span key={lvl} className="flex items-center gap-1.5 font-mono text-[9px]" style={{ color: "#555" }}>
                  <span className="inline-block w-2 h-2 rounded-sm"
                    style={{ background: LEVEL_META[lvl].labelColor, opacity: 0.6 }}
                  />
                  {LEVEL_META[lvl].label}
                </span>
              ))}
            </div>
          </div>

          {/* Tag groups */}
          <div className="flex flex-col gap-5 self-start">
            {GROUPS.map((g) => (
              <div key={g.label} className="skills-tag-group opacity-0"
                onMouseEnter={() => setHoveredGroup(g.label)}
                onMouseLeave={() => setHoveredGroup(null)}
              >
                <p className="text-[9px] font-bold uppercase tracking-widest mb-2" style={{ color: g.color }}>
                  {g.label}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {g.skills.map((sk) => <Chip key={sk.name} skill={sk} color={g.color} />)}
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
