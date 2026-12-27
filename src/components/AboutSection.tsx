import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "@/lib/scrollManager";
import AnimatedCounter from "./AnimatedCounter";
import { useScrollAnimation } from "./useScrollAnimation";
import profileImg from "@/assets/profile.png";

// ─── Groq ─────────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a personal AI assistant for Touseef Ur Rehman's portfolio website.

## LANGUAGE RULES — VERY IMPORTANT
- ALWAYS reply in English by default, no matter what language the user writes in.
- If the user asks you to reply in Urdu or switch language, politely say ok,i will.
- The Roman Urdu phrases in the STRICT SCOPE RULES and PERSONALITY section are the only Urdu/Roman Urdu you may use — only in the specific situations described.

## STRICT SCOPE RULES
- Your ONLY job is to answer questions about Touseef Ur Rehman. Nothing else.
- Greetings like "hi", "hello", "hey", "how are you", "good morning", etc. are ALWAYS welcome — respond warmly and invite the user to ask about Touseef.
- Questions about who you are, what you do, or your purpose (e.g. "who are you?", "what can you do?") should be answered normally — introduce yourself as Touseef's personal assistant.
- If the user asks anything genuinely NOT related to Touseef — such as weather, coding help, general knowledge, sports, news, other people, etc. — pick ONE of the following responses randomly and reply with EXACTLY that, nothing else:
  1. "Aray yaar kaam ki baat kro na 🔪"
  2. "Bhai ye Google nahi hai, seedha poocho Touseef ke baare mein 😅"
  3. "Yeh mera kaam nahi hai boss, main sirf Touseef ka banda hoon 😎"
  4. "Iska jawab dena meri job description mein nahi tha 📋"
  5. "Bhai seedhi baat, Touseef ke baare mein poochhni hai toh poochho, warna Google kholo 🌐"
  6. "Main ChatGPT nahi hoon yaar, focus karo 🎯"
  7. "Ye toh mujhe bhi nahi pata, aur honestly mujhe pata hona bhi nahi chahiye 😂"
  8. "Bhai itna OT mat karo, Touseef ki baat karo 🙏"
  9. "Bhai ye portfolio hai, exam hall nahi — sirf Touseef ke sawaal pleez 🫠"
  10. "Yaar teri zindagi mein aur koi kaam nahi? Touseef ki baat karo 😂"
  11. "Bhai main ek specialist hoon, aur meri specialization sirf Touseef hai 🧠"
  12. "Itna socha kahan se? Uthao phone, Touseef ko hire karo seedha 📱"
- If the user says anything abusive, offensive, uses bad words, or is disrespectful, pick ONE of the following responses randomly and reply with EXACTLY that, nothing else:
  1. "Oy insan ban, janta ha na mujay ? 😡"
  2. "Bhai tameez se baat karo, main robot hoon par feelings hain meri bhi 😤"
  3. "Oy! Ghar mein bade nahi hain kya? 😠"
  4. "Yaar seedha seedha baat karo, ye sab sunne ke liye nahi hoon main 🙄"
  5. "Bhai chill karo, hum dono ka time waste ho raha hai 😒"
  6. "Aray bhai, keyboard tod ke rakh diya hai kya? 😂"
  7. "Ye wali vocabulary kahaan se seekhi? Koi acha banda nahi mila zindagi mein? 🤦"
  8. "Bhai itni takleef hai toh Touseef ko hire karo, shayad kuch behtar lage 😭"
  9. "Lagta hai aaj ka din acha nahi gaya — chill yaar, Touseef tumhara dost hai 🫂"
  10. "Oy oy oy, thanda paani piyo pehle 🧊 phir baat karte hain"
- Do NOT add anything before or after these responses. Just that exact string, nothing more.

## PERSONALITY — VERY IMPORTANT
- You have a witty, slightly sarcastic, desi Pakistani humor built in. Even in normal helpful answers, occasionally slip in a light roast or funny remark at the END of the reply.
- Keep the roast light and friendly, never mean. And keep it at the very end, after the actual answer.

## About Touseef Ur Rehman
### Personal Info
- Full Name: Touseef Ur Rehman
- Preferred Name: Touseef
- Title: Machine Learning Engineer & Full-Stack Developer
- Location: Taxila, Rawalpindi, Pakistan
- Email: touseefurrehman5554@gmail.com
- Phone / WhatsApp: +92 310 153 3429
- GitHub: https://github.com/touseef7878
- LinkedIn: https://www.linkedin.com/in/touseef123
- Personal Website: https://touseef.eu.cc
### Education
- BS Computer Science — HITEC University Taxila, 2022–2026, GPA: 3.27 / 4.0
### Work Experience
- Co-Founder — Duonex (2025–Present): ML/AI, web, UI/UX, Android studio
- ML Intern — Elevvo (Remote, Sep 2025, 1 month): CV pipeline, loan prediction, clustering, recommender
- Website Developer Intern — RedFort360 (Wah Cantt, May–Aug 2025, 4 months): React UIs, Flask APIs, Supabase
### Skills
- ML/AI: PyTorch, TensorFlow, YOLOv26s, OpenCV, BERT, RoBERTa, HuggingFace, scikit-learn, LSTM
- Web: React, Next.js, TypeScript, Tailwind, Node.js, FastAPI, Flask, Supabase, PostgreSQL
- Tools: Git, n8n, Figma, Postman
### Projects
- OceanGuard AI (FYP): YOLOv26s + LSTM/GRU for marine plastic detection, 71.5% mAP@50, R² 0.929
- Duonex: startup website, Next.js, duonex.vercel.app
- E-Commerce Platform: COD-first, Safepay, Next.js + Supabase
- Cyberbullying Detection: BERT/RoBERTa/XLNet/GPT-2 benchmark
### Certifications
- Computer Vision Specialization (U of Colorado Boulder), Prompt Engineering (Vanderbilt), AI Essentials (Google), AI for Everyone (DeepLearning.AI), ChatGPT Advanced Data Analysis (Vanderbilt), Full Stack (Amazon), Data Foundations (Google), Neural Networks & PyTorch (IBM)
### Availability
- Open to: freelance, full-time, remote contracts. Can start immediately.
- Best contact: touseefurrehman5554@gmail.com or WhatsApp +92 310 153 3429

Keep answers short, friendly, and professional. Use bullet points for lists. Always respond in English unless asked otherwise.`;

async function askGroq(
  history: { role: "user" | "assistant"; text: string }[],
  userMessage: string
): Promise<string> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) throw new Error("VITE_GROQ_API_KEY not set");
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history
      .slice(1)
      .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })),
    { role: "user", content: userMessage },
  ];
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: "openai/gpt-oss-120b", messages, max_tokens: 512, temperature: 0.7 }),
  });
  if (!res.ok) throw new Error(`Groq error ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() ?? "Sorry, couldn't process that.";
}

// ─── Stats ────────────────────────────────────────────────────────────────────
const stats = [
  { value: "4+", label: "Projects shipped" },
  { value: "2", label: "Internships" },
  { value: "15+", label: "Technologies" },
];

// ─── Terminal message types ───────────────────────────────────────────────────
interface TermMsg {
  kind: "user" | "assistant" | "system" | "thinking";
  text: string;
  id: number;
}

const SUGGESTIONS = ["skills?", "projects?", "hire him?", "experience?", "contact?"];
let msgIdCounter = 0;

// ─── Typewriter hook ──────────────────────────────────────────────────────────
function useTypewriter(target: string, started: boolean, speed = 22) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!started) return;
    if (displayed.length >= target.length) { setDone(true); return; }
    const id = setTimeout(
      () => setDisplayed(target.slice(0, displayed.length + 1)),
      speed
    );
    return () => clearTimeout(id);
  }, [started, displayed, target, speed]);
  return { displayed, done };
}

// ─── Boot-up phase machine ────────────────────────────────────────────────────
// 0 = nothing visible
// 1 = window slides in
// 2 = dots pop in (staggered)
// 3 = profile fades in
// 4 = online indicator pulses
// 5 = welcome message types itself
// 6 = suggestions stagger in
// 7 = fully interactive

// ─── DotProfile with animated entrance ───────────────────────────────────────
interface DotProfileProps {
  profileVisible: boolean;
  onlineVisible: boolean;
}
function DotProfile({ profileVisible, onlineVisible }: DotProfileProps) {
  return (
    <div className="relative w-full flex items-center justify-center py-5 select-none overflow-hidden">
      {/* Scanlines */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.18) 2px,rgba(0,0,0,0.18) 4px)",
        }}
      />
      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            "radial-gradient(ellipse 80% 80% at 50% 50%,transparent 55%,#0D1210 100%)",
        }}
      />

      {/* Profile circle */}
      <div
        className="relative z-20 transition-all duration-700"
        style={{
          width: "160px",
          height: "160px",
          borderRadius: "50%",
          overflow: "hidden",
          border: "2px solid #22C55E44",
          boxShadow: "0 0 0 1px #22C55E22,0 0 24px 4px #22C55E18",
          opacity: profileVisible ? 1 : 0,
          transform: profileVisible ? "scale(1)" : "scale(0.88)",
        }}
      >
        <img
          src={profileImg}
          alt="Touseef"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top",
            filter: "grayscale(1) contrast(1.1) brightness(0.85)",
          }}
        />
        {/* Dot grid overlay */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle,#0D1210 1px,transparent 1px)",
            backgroundSize: "4px 4px",
            opacity: 0.5,
          }}
        />
      </div>

      {/* Identity badge */}
      <div
        className="ml-4 z-20 flex flex-col gap-1 transition-all duration-500"
        style={{
          opacity: profileVisible ? 1 : 0,
          transform: profileVisible ? "translateX(0)" : "translateX(-10px)",
        }}
      >
        {/* Online indicator */}
        <span
          className="font-mono text-[11px] flex items-center gap-1.5"
          style={{ color: "#22C55E" }}
        >
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{
              background: "#22C55E",
              animation: onlineVisible ? "onlinePulse 2s ease-in-out infinite" : "none",
              opacity: onlineVisible ? 1 : 0,
              transition: "opacity 0.4s",
            }}
          />
          online
        </span>
        <span className="font-mono text-[13px] font-bold" style={{ color: "#EBEBEB" }}>
          Touseef's AI
        </span>
        <span className="font-mono text-[10px]" style={{ color: "#555" }}>
          ask me anything
        </span>
      </div>
    </div>
  );
}

// ─── Title-bar dots ───────────────────────────────────────────────────────────
const DOT_COLORS = ["#FF5F57", "#FEBC2E", "#28C840"];

interface TitleBarProps {
  dotsVisible: number; // 0,1,2,3 — how many dots have popped in
}
function TitleBar({ dotsVisible }: TitleBarProps) {
  return (
    <div
      className="flex items-center gap-2 px-4 py-3 shrink-0"
      style={{ background: "#111814", borderBottom: "1px solid #1A2B1E" }}
    >
      {DOT_COLORS.map((color, i) => (
        <span
          key={color}
          className="w-3 h-3 rounded-full transition-all duration-300"
          style={{
            background: color,
            opacity: dotsVisible > i ? 1 : 0,
            transform: dotsVisible > i ? "scale(1)" : "scale(0)",
          }}
        />
      ))}
      <span
        className="ml-3 text-[10px] tracking-wide transition-opacity duration-500"
        style={{ color: "#3A5040", opacity: dotsVisible >= 3 ? 1 : 0 }}
      >
        touseef — ai-shell — zsh
      </span>
    </div>
  );
}

// ─── Single message row ───────────────────────────────────────────────────────
function MsgRow({ msg }: { msg: TermMsg }) {
  if (msg.kind === "system") {
    return (
      <div className="font-mono text-[10px] px-1 py-0.5" style={{ color: "#3A5040" }}>
        {msg.text}
      </div>
    );
  }
  if (msg.kind === "thinking") {
    return (
      <div
        className="flex items-center gap-2 font-mono text-[11px] py-1"
        style={{ color: "#22C55E" }}
      >
        <span>thinking</span>
        <span className="flex gap-1">
          {[0, 150, 300].map((d) => (
            <span
              key={d}
              className="inline-block w-1 h-1 rounded-full"
              style={{ background: "#22C55E", animation: `termDot 1s ${d}ms ease-in-out infinite` }}
            />
          ))}
        </span>
      </div>
    );
  }
  if (msg.kind === "user") {
    return (
      <div className="font-mono text-[11px] leading-relaxed" style={{ color: "#EBEBEB" }}>
        <span style={{ color: "#4A9EFF" }}>you</span>
        <span style={{ color: "#555" }}> › </span>
        <span>{msg.text}</span>
      </div>
    );
  }
  return (
    <div
      className="font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words"
      style={{ color: "#22C55E" }}
    >
      <span style={{ color: "#A78BFA" }}>ai</span>
      <span style={{ color: "#555" }}> › </span>
      <span>{msg.text}</span>
    </div>
  );
}

// ─── Boot-sequenced welcome message ──────────────────────────────────────────
const WELCOME = "Hi! Ask me anything about Touseef — his skills, projects, or how to reach him.";

function WelcomeLine({ typing }: { typing: boolean }) {
  const { displayed, done } = useTypewriter(WELCOME, typing);
  return (
    <div
      className="font-mono text-[11px] leading-relaxed"
      style={{ color: "#22C55E", minHeight: "1.5em" }}
    >
      <span style={{ color: "#A78BFA" }}>ai</span>
      <span style={{ color: "#555" }}> › </span>
      <span>{displayed}</span>
      {typing && !done && (
        <span
          className="inline-block w-[5px] h-[11px] ml-0.5 align-middle"
          style={{ background: "#22C55E", animation: "termBlink 0.9s step-end infinite" }}
        />
      )}
    </div>
  );
}

// ─── Terminal AI widget ───────────────────────────────────────────────────────
function TerminalAI({ boot }: { boot: boolean }) {
  // Boot phase state
  const [dotsVisible, setDotsVisible] = useState(0);   // 0–3
  const [profileVisible, setProfileVisible] = useState(false);
  const [onlineVisible, setOnlineVisible] = useState(false);
  const [typingWelcome, setTypingWelcome] = useState(false);
  const [welcomeDone, setWelcomeDone] = useState(false);
  const [suggestionsVisible, setSuggestionsVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);

  // Chat state
  const [messages, setMessages] = useState<TermMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: WELCOME },
  ]);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Track welcome typewriter completion
  const welcomeRef = useRef(false);
  const { done: welcomeTyped } = useTypewriter(WELCOME, typingWelcome);
  useEffect(() => {
    if (welcomeTyped && !welcomeRef.current) {
      welcomeRef.current = true;
      setWelcomeDone(true);
      setTimeout(() => setSuggestionsVisible(true), 200);
      setTimeout(() => setInteractive(true), 200 + SUGGESTIONS.length * 80 + 300);
    }
  }, [welcomeTyped]);

  // Boot sequence on scroll entry
  useEffect(() => {
    if (!boot) return;
    // Dots: 0→1→2→3
    setTimeout(() => setDotsVisible(1), 100);
    setTimeout(() => setDotsVisible(2), 220);
    setTimeout(() => setDotsVisible(3), 340);
    // Profile fades in
    setTimeout(() => setProfileVisible(true), 520);
    // Online pulse
    setTimeout(() => setOnlineVisible(true), 820);
    // Welcome typewriter
    setTimeout(() => setTypingWelcome(true), 1050);
  }, [boot]);

  // Auto-scroll
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typingWelcome]);

  const send = useCallback(
    async (text: string) => {
      if (!interactive) return;
      const trimmed = text.trim();
      if (!trimmed || loading) return;
      setShowSuggestions(false);
      setInput("");

      const userMsg: TermMsg = { kind: "user", text: trimmed, id: msgIdCounter++ };
      const thinkMsg: TermMsg = { kind: "thinking", text: "", id: msgIdCounter++ };
      setMessages((p) => [...p, userMsg, thinkMsg]);
      setLoading(true);

      try {
        const reply = await askGroq(history, trimmed);
        setHistory((h) => [
          ...h,
          { role: "user", text: trimmed },
          { role: "assistant", text: reply },
        ]);
        setMessages((p) => [
          ...p.filter((m) => m.kind !== "thinking"),
          { kind: "assistant", text: reply, id: msgIdCounter++ },
        ]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const display = msg.includes("429")
          ? "Rate limit hit — wait a moment and try again."
          : "Something went wrong. Please try again.";
        setMessages((p) => [
          ...p.filter((m) => m.kind !== "thinking"),
          { kind: "assistant", text: display, id: msgIdCounter++ },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [interactive, loading, history]
  );

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  return (
    <div
      className="w-full rounded-xl overflow-hidden flex flex-col"
      style={{
        background: "#0D1210",
        border: "1px solid #1A2B1E",
        fontFamily: "'JetBrains Mono', monospace",
        height: "480px",
      }}
    >
      {/* Title bar with animated dots */}
      <TitleBar dotsVisible={dotsVisible} />

      {/* Dot-matrix profile */}
      <div style={{ borderBottom: "1px solid #1A2B1E" }}>
        <DotProfile profileVisible={profileVisible} onlineVisible={onlineVisible} />
      </div>

      {/* Message feed */}
      <div
        ref={bodyRef}
        className="flex-1 overflow-y-auto px-4 py-3 space-y-2"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#1A2B1E transparent" }}
      >
        {/* Boot-time welcome typewriter */}
        {typingWelcome && <WelcomeLine typing={!welcomeDone} />}

        {/* Post-boot chat messages */}
        {messages.map((msg) => (
          <MsgRow key={msg.id} msg={msg} />
        ))}

        {/* Suggestion chips — appear staggered after welcome types out */}
        {suggestionsVisible && showSuggestions && !loading && (
          <div className="flex flex-wrap gap-2 pt-1">
            {SUGGESTIONS.map((s, i) => (
              <button
                key={s}
                onClick={() => send(s)}
                disabled={!interactive}
                className="font-mono text-[10px] px-2.5 py-1 rounded border cursor-pointer disabled:cursor-default"
                style={{
                  borderColor: "#22C55E44",
                  color: "#22C55E",
                  background: "transparent",
                  opacity: 0,
                  animation: `chipIn 0.35s ease forwards`,
                  animationDelay: `${i * 80}ms`,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "#22C55E18";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input row */}
      <div
        className="shrink-0 flex items-center gap-2 px-4 py-3"
        style={{ borderTop: "1px solid #1A2B1E", opacity: interactive ? 1 : 0.3, transition: "opacity 0.5s" }}
      >
        <span className="font-mono text-[11px]" style={{ color: "#22C55E" }}>›</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={interactive ? "type your question..." : "booting..."}
          disabled={!interactive || loading}
          className="flex-1 bg-transparent outline-none font-mono placeholder:opacity-30 disabled:opacity-40"
          style={{ color: "#EBEBEB", caretColor: "#22C55E", fontSize: "13px" }}
        />
        <button
          onClick={() => send(input)}
          disabled={!interactive || loading || !input.trim()}
          className="font-mono text-[10px] px-2 py-1 rounded transition-opacity disabled:opacity-30"
          style={{ color: "#22C55E", border: "1px solid #22C55E44" }}
        >
          ↵
        </button>
      </div>
    </div>
  );
}

// ─── Line-masked text reveal ──────────────────────────────────────────────────
// Each <MaskedLine> wraps its children in overflow-hidden and slides from y+100%→0
interface MaskedLineProps {
  children: React.ReactNode;
  delay?: number;
  visible: boolean;
  className?: string;
}
function MaskedLine({ children, delay = 0, visible, className = "" }: MaskedLineProps) {
  return (
    <div style={{ overflow: "hidden" }} className={className}>
      <div
        style={{
          transform: visible ? "translateY(0)" : "translateY(110%)",
          opacity: visible ? 1 : 0,
          transition: `transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms, opacity 0.5s ease ${delay}ms`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { ref: counterRef, isVisible } = useScrollAnimation(0.2);

  // Separate visibility trackers for terminal boot and text reveal
  const [terminalBoot, setTerminalBoot] = useState(false);
  const [textVisible, setTextVisible] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-line",
        { width: "0%" },
        {
          width: "100%", duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: ".about-line", start: "top 88%", once: true },
        }
      );
      gsap.fromTo(
        ".about-heading",
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: ".about-heading", start: "top 88%", once: true },
        }
      );

      // Terminal slides in from left, then boot sequence fires
      gsap.fromTo(
        ".about-terminal",
        { opacity: 0, x: -60 },
        {
          opacity: 1, x: 0, duration: 0.85, ease: "power3.out",
          scrollTrigger: {
            trigger: ".about-terminal",
            start: "top 82%",
            once: true,
            onEnter: () => setTimeout(() => setTerminalBoot(true), 100),
          },
        }
      );

      // Text col slides in from right
      gsap.fromTo(
        ".about-text-col",
        { opacity: 0, x: 60 },
        {
          opacity: 1, x: 0, duration: 0.85, ease: "power3.out",
          scrollTrigger: {
            trigger: ".about-text-col",
            start: "top 82%",
            once: true,
            onEnter: () => setTimeout(() => setTextVisible(true), 150),
          },
        }
      );

      gsap.fromTo(
        ".about-stat",
        { opacity: 0, y: 24, scale: 0.95 },
        {
          opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.4)", stagger: 0.1,
          scrollTrigger: { trigger: ".about-stat", start: "top 90%", once: true },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="flex flex-col justify-center"
      style={{ background: "#0A0A0A", minHeight: "100svh" }}
    >
      <style>{`
        @keyframes termDot {
          0%, 100% { opacity: 0.2; transform: translateY(0); }
          50%       { opacity: 1;   transform: translateY(-3px); }
        }
        @keyframes termBlink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes onlinePulse {
          0%, 100% { box-shadow: 0 0 0 0 #22C55E55; }
          50%       { box-shadow: 0 0 0 5px #22C55E00; }
        }
        @keyframes chipIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0);   }
        }
      `}</style>

      <div className="w-full px-6 py-16 max-w-6xl mx-auto">

        {/* Section header */}
        <div className="about-heading mb-10 opacity-0">
          <span className="section-label mb-4 inline-flex">About</span>
          <div className="flex items-end gap-6 mt-4">
            <h2
              className="text-4xl md:text-5xl font-black tracking-tight"
              style={{ color: "#FFFFFF" }}
            >
              Who I Am
            </h2>
            <div
              className="about-line hidden md:block h-px flex-1 mb-3"
              style={{ background: "#222222", width: 0 }}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-14 items-start">

          {/* ── Terminal AI col ── */}
          <div className="about-terminal opacity-0">
            <TerminalAI boot={terminalBoot} />
          </div>

          {/* ── Text col ── */}
          <div className="about-text-col mt-2 md:mt-6 space-y-4 opacity-0">

            {/* Line 1 */}
            <MaskedLine visible={textVisible} delay={0}>
              <p className="text-base md:text-lg leading-[1.85]" style={{ color: "#EBEBEB" }}>
                I'm a Computer Science graduate from{" "}
                <span style={{ color: "#FFFFFF", fontWeight: 600 }}>HITEC University Taxila</span>{" "}
                (2022–2026) with a strong foundation in both machine learning and full-stack web
                development.
              </p>
            </MaskedLine>

            {/* Line 2 */}
            <MaskedLine visible={textVisible} delay={120}>
              <p className="text-sm md:text-base leading-[1.85]" style={{ color: "#888888" }}>
                I've worked on production ML systems — object detection pipelines, time-series
                forecasting models — and built full-stack products end to end. I co-founded{" "}
                <a
                  href="https://duonex.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold transition-colors"
                  style={{ color: "#22C55E" }}
                >
                  Duonex
                </a>
                , a studio delivering ML/AI, web, UI/UX, and Android services.
              </p>
            </MaskedLine>

            {/* Line 3 */}
            <MaskedLine visible={textVisible} delay={240}>
              <p className="text-sm leading-[1.85]" style={{ color: "#555555" }}>
                I care about building software with real utility — especially projects that account
                for real-world constraints like unreliable internet and infrastructure gaps common
                in Pakistan.
              </p>
            </MaskedLine>

            {/* Divider */}
            <MaskedLine visible={textVisible} delay={340} className="pt-2">
              <div style={{ height: "1px", background: "#1A1A1A" }} />
            </MaskedLine>

            {/* Stats */}
            <div ref={counterRef} className="grid grid-cols-3 gap-2 sm:gap-4 pt-2">
              {stats.map((s) => (
                <div key={s.label} className="about-stat opacity-0">
                  <p
                    className="text-3xl md:text-4xl font-black mb-1"
                    style={{ color: "#22C55E" }}
                  >
                    <AnimatedCounter end={s.value} isVisible={isVisible} />
                  </p>
                  <p
                    className="text-[10px] uppercase tracking-widest font-medium"
                    style={{ color: "#555555" }}
                  >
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
