import { useEffect, useRef } from "react";
import { gsap } from "@/lib/scrollManager";

import imgML    from "@/assets/ml.png";
import imgApp   from "@/assets/app.png";
import imgBilal from "@/assets/project-bilal-clothes.png";

/* ─────────────────────────────────────────────────────────────
   Global keyframes
───────────────────────────────────────────────────────────── */
const ANIM_CSS = `
  /* ML ── scan line sweeps over the real screenshot */
  @keyframes svc-scan {
    0%       { left: -3px; opacity: 1 }
    75%, to  { left: 100%; opacity: 0 }
  }
  @keyframes svc-find {
    0%        { opacity: 0; transform: scale(1.18) }
    10%, 68%  { opacity: 1; transform: none }
    82%, to   { opacity: 0 }
  }

  /* Web ── screenshot reveals from left behind a wipe */
  @keyframes svc-wipe {
    0%        { transform: translateX(0%) }
    60%, to   { transform: translateX(101%) }
  }
  @keyframes svc-img-reveal {
    0%        { opacity: 0 }
    8%, 75%   { opacity: 1 }
    90%, to   { opacity: 0 }
  }

  /* Android ── greyscale → colour pulse */
  @keyframes svc-desaturate {
    0%        { filter: grayscale(1) brightness(0.45) }
    10%       { filter: grayscale(1) brightness(0.45) }
    45%, 80%  { filter: grayscale(0) brightness(1) }
    92%, to   { filter: grayscale(1) brightness(0.45) }
  }
  @keyframes svc-badge {
    0%, 8%    { opacity: 0; transform: translateY(6px) }
    15%, 70%  { opacity: 1; transform: none }
    82%, to   { opacity: 0; transform: translateY(-4px) }
  }
  @keyframes svc-word {
    0%, 48%   { content: "● Offline"; color: #707070 }
    50%, 100% { content: "✓ Synced";  color: #22c55e }
  }

  /* pause when off-screen */
  .svc-paused *,
  .svc-paused *::after { animation-play-state: paused !important }

  /* reduced-motion */
  @media (prefers-reduced-motion: reduce) {
    .svc-scan          { display: none }
    .svc-box           { opacity: 1 !important; transform: none !important }
    .svc-wipe          { transform: translateX(101%) !important }
    .svc-web-img       { opacity: 1 !important }
    .svc-android-img   { filter: none !important }
    .svc-status-label::after { content: "✓ Synced"; color: #22c55e }
  }
`;

/* ─────────────────────────────────────────────────────────────
   Shared stage container style
───────────────────────────────────────────────────────────── */
const stageBase: React.CSSProperties = {
  position: "relative",
  height: "210px",
  overflow: "hidden",
  flexShrink: 0,
  background: "#0a0a0a",
};

/* ─────────────────────────────────────────────────────────────
   ML stage — ml.png (underwater plastic bag) + single centred box
───────────────────────────────────────────────────────────── */
function MLStage() {
  return (
    <div className="svc-stage" aria-hidden="true" style={stageBase}>
      {/* Background — the plastic-bag underwater photo */}
      <img
        src={imgML}
        alt=""
        style={{
          position:"absolute", inset:0, width:"100%", height:"100%",
          objectFit:"cover", objectPosition:"center 40%",
          filter:"brightness(0.75) saturate(0.9)",
        }}
      />

      {/* Gradient so bottom badge is readable */}
      <span style={{
        position:"absolute", inset:0,
        background:"linear-gradient(to bottom, transparent 55%, rgba(0,0,0,0.7) 100%)",
      }} />

      {/* Single detection box — centred over the bag */}
      <span
        className="svc-box"
        style={{
          position:"absolute",
          left:"22%", top:"12%", width:"54%", height:"76%",
          border:"2px solid #22c55e",
          opacity:0,
          animation:"svc-find 5s ease-in-out infinite",
          animationDelay:"0.4s",
        }}
      >
        {/* Label chip */}
        <span style={{
          position:"absolute", bottom:"100%", left:"-2px",
          background:"#22c55e", color:"#04130a",
          fontSize:10, fontWeight:700, lineHeight:"17px",
          fontFamily:"'JetBrains Mono',monospace",
          padding:"0 7px", whiteSpace:"nowrap",
          letterSpacing:"0.03em",
        }}>
          plastic_bag  0.94
        </span>

        {/* Corner accents */}
        {(["tl","tr","bl","br"] as const).map((c) => (
          <span key={c} style={{
            position:"absolute", width:10, height:10,
            borderColor:"#22c55e", borderStyle:"solid",
            borderWidth: c === "tl" ? "2px 0 0 2px"
                       : c === "tr" ? "2px 2px 0 0"
                       : c === "bl" ? "0 0 2px 2px"
                       :              "0 2px 2px 0",
            top:    c[0] === "t" ? -2 : "auto",
            bottom: c[0] === "b" ? -2 : "auto",
            left:   c[1] === "l" ? -2 : "auto",
            right:  c[1] === "r" ? -2 : "auto",
          }} />
        ))}
      </span>

      {/* Scan line */}
      <span
        className="svc-scan"
        style={{
          position:"absolute", top:0, bottom:0, width:"2px",
          background:"linear-gradient(to bottom, transparent, #22c55e 20%, #22c55e 80%, transparent)",
          boxShadow:"0 0 14px 6px #22c55e55",
          animation:"svc-scan 4s ease-in-out infinite",
        }}
      />

      {/* Badge */}
      <span style={{
        position:"absolute", bottom:10, left:10,
        background:"rgba(0,0,0,0.65)", backdropFilter:"blur(4px)",
        border:"1px solid #22c55e44", borderRadius:6,
        padding:"3px 8px", fontSize:9,
        fontFamily:"'JetBrains Mono',monospace",
        color:"#22c55e", fontWeight:600, letterSpacing:"0.05em",
      }}>
        YOLOv26s · live detection
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Web stage — Bilal Clothes screenshot wipes in from left
───────────────────────────────────────────────────────────── */
function WebStage() {
  return (
    <div className="svc-stage" aria-hidden="true" style={stageBase}>
      {/* Screenshot — fades in then out each loop */}
      <img
        src={imgBilal}
        alt=""
        className="svc-web-img"
        style={{
          position:"absolute", inset:0, width:"100%", height:"100%",
          objectFit:"cover", objectPosition:"top center",
          opacity:0,
          animation:"svc-img-reveal 7s ease-in-out infinite",
        }}
      />

      {/* Wipe block that slides from left → right to reveal the image */}
      <span
        className="svc-wipe"
        style={{
          position:"absolute", inset:0,
          background:"linear-gradient(135deg, #111 0%, #1a2b1e 100%)",
          transformOrigin:"left center",
          animation:"svc-wipe 7s ease-in-out infinite",
        }}
      >
        {/* Grid of placeholder blocks visible before reveal */}
        {[
          { l:"8%",  t:20, w:"84%", h:14 },
          { l:"8%",  t:46, w:"52%", h:60 },
          { l:"63%", t:46, w:"29%", h:60 },
          { l:"8%",  t:118, w:"27%", h:46 },
          { l:"38%", t:118, w:"27%", h:46 },
          { l:"67%", t:118, w:"27%", h:46 },
        ].map((b, i) => (
          <span key={i} style={{
            position:"absolute", left:b.l, top:b.t, width:b.w, height:b.h,
            borderRadius:5,
            background: i === 1 ? "#22c55e22" : "#1e1e1e",
            border: i === 1 ? "1px solid #22c55e33" : "1px solid #282828",
          }} />
        ))}
      </span>

      {/* Bottom label */}
      <span style={{
        position:"absolute", bottom:10, left:10, zIndex:2,
        background:"rgba(0,0,0,0.65)", backdropFilter:"blur(4px)",
        border:"1px solid #60a5fa33",
        borderRadius:6, padding:"3px 8px",
        fontSize:9, fontFamily:"'JetBrains Mono',monospace",
        color:"#60a5fa", fontWeight:600, letterSpacing:"0.05em",
      }}>
        Next.js · Supabase · Vercel
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Android stage — app.png (health app UI) greyscale → colour
───────────────────────────────────────────────────────────── */
function AndroidStage() {
  return (
    <div className="svc-stage" aria-hidden="true" style={stageBase}>
      {/* App screenshot — pulse greyscale→colour */}
      <img
        src={imgApp}
        alt=""
        className="svc-android-img"
        style={{
          position:"absolute", inset:0, width:"100%", height:"100%",
          objectFit:"cover", objectPosition:"center top",
          animation:"svc-desaturate 6s ease-in-out infinite",
        }}
      />

      {/* Subtle dark overlay so badge is always readable */}
      <span style={{
        position:"absolute", inset:0,
        background:"linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 100%)",
      }} />

      {/* Animated status badge */}
      <SvcStatusBadge />

      {/* Corner label */}
      <span style={{
        position:"absolute", bottom:10, left:10, zIndex:2,
        background:"rgba(0,0,0,0.65)", backdropFilter:"blur(4px)",
        border:"1px solid #38bdf833", borderRadius:6,
        padding:"3px 8px", fontSize:9,
        fontFamily:"'JetBrains Mono',monospace",
        color:"#38bdf8", fontWeight:600, letterSpacing:"0.05em",
      }}>
        Native Android · offline-first
      </span>
    </div>
  );
}

/* Status badge using ::after for content animation */
function SvcStatusBadge() {
  return (
    <>
      <style>{`
        .svc-status-label::after {
          content: "● Offline";
          color: #707070;
          animation: svc-word 6s step-end infinite;
        }
      `}</style>
      <span
        className="svc-status-label"
        style={{
          position:"absolute", top:12, right:12, zIndex:2,
          background:"rgba(0,0,0,0.7)", backdropFilter:"blur(6px)",
          border:"1px solid #333",
          borderRadius:20, padding:"4px 10px",
          fontSize:10, fontFamily:"'JetBrains Mono',monospace",
          fontWeight:600,
          animation:"svc-badge 6s ease-in-out infinite",
        }}
      />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Card data
───────────────────────────────────────────────────────────── */
const CARDS = [
  {
    Stage: MLStage,
    title: "ML / AI Engineering",
    desc:  "Models trained on real data and deployed, not left in a notebook.",
    items: ["Detect objects in images and video","Forecast from time-series data","Understand text with BERT","Test and monitor model quality"],
  },
  {
    Stage: WebStage,
    title: "Full-Stack Web",
    desc:  "Complete web products, from the React interface to the FastAPI backend and database.",
    items: ["Fast, responsive interfaces","REST APIs with FastAPI or Flask","Secure data with Supabase & PostgreSQL","Deployed on Vercel or Render"],
  },
  {
    Stage: AndroidStage,
    title: "Android Development",
    desc:  "Native apps built under Duonex, designed for Pakistan's market realities.",
    items: ["Keeps working without internet","Syncs when the connection returns","Sign-in and API integration","Interfaces made for local users"],
  },
];

/* ─────────────────────────────────────────────────────────────
   Split-text heading helper
───────────────────────────────────────────────────────────── */
const SplitText = ({ text }: { text: string }) => (
  <span aria-label={text}>
    {text.split("").map((char, i) => (
      <span key={i} className="services-char" style={{ display:"inline-block", overflow:"hidden", lineHeight:1 }}>
        <span className="services-char-inner" style={{ display:"inline-block" }}>
          {char === " " ? "\u00A0" : char}
        </span>
      </span>
    ))}
  </span>
);

/* ─────────────────────────────────────────────────────────────
   Section
───────────────────────────────────────────────────────────── */
const ServicesSection = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.classList.toggle("svc-paused", !e.isIntersecting))
    );
    document.querySelectorAll<HTMLElement>(".svc-stage").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray<HTMLElement>(".services-char-inner");
      gsap.fromTo(chars,
        { y: "110%", rotation: 8, opacity: 0 },
        { y: "0%", rotation: 0, opacity: 1, duration: 0.55, ease: "power3.out", stagger: 0.028,
          scrollTrigger: { trigger: ".services-heading", start: "top 88%", once: true } }
      );
      gsap.fromTo(".services-label",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out",
          scrollTrigger: { trigger: ".services-heading", start: "top 88%", once: true } }
      );
      gsap.fromTo(".service-card",
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", stagger: 0.14,
          scrollTrigger: { trigger: ".service-card", start: "top 85%", once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="services" ref={sectionRef} className="flex flex-col justify-center"
      style={{ background: "#0A0A0A", minHeight: "100svh" }}
    >
      <style>{ANIM_CSS}</style>

      <div className="w-full px-4 sm:px-6 py-16 max-w-6xl mx-auto">

        <div className="services-heading mb-10">
          <span className="services-label section-label mb-4 inline-flex opacity-0">Services</span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mt-4"
            style={{ color: "#FFFFFF", lineHeight: 1.1 }}
          >
            <SplitText text="What I Offer" />
          </h2>
          <p className="text-sm mt-3" style={{ color: "#707070" }}>
            Models, products and apps — built end to end.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CARDS.map(({ Stage, title, desc, items }) => (
            <div
              key={title}
              className="service-card opacity-0 rounded-2xl overflow-hidden cursor-default"
              style={{ background: "#111111", border: "1px solid #1A1A1A", transition: "border-color .25s, transform .25s" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "#22c55e44";
                (e.currentTarget as HTMLElement).style.transform   = "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "#1A1A1A";
                (e.currentTarget as HTMLElement).style.transform   = "translateY(0)";
              }}
            >
              <Stage />

              <div style={{ padding: "1.25rem 1.4rem 1.5rem" }}>
                <h3 className="text-base font-bold mb-2"
                  style={{ color: "#FFFFFF", fontFamily:"'Space Grotesk',sans-serif" }}
                >
                  {title}
                </h3>
                <p className="text-xs leading-[1.8] mb-5" style={{ color: "#888888" }}>{desc}</p>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs" style={{ color: "#707070" }}>
                      <span style={{
                        display:"inline-block", width:7, height:7,
                        background:"#22c55e", borderRadius:2,
                        marginTop:"0.35em", flexShrink:0,
                      }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <a
          href="#contact"
          className="inline-block mt-10 font-medium text-sm rounded-xl hover:opacity-90 transition-opacity"
          style={{ background:"#22c55e", color:"#04130a", padding:".85rem 1.6rem", textDecoration:"none" }}
        >
          Discuss your project
        </a>

      </div>
    </section>
  );
};

export default ServicesSection;
