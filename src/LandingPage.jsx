import { useState, useEffect, useRef } from "react";

const C = {
  bg: "#050a14",
  bgCard: "rgba(255,255,255,0.04)",
  bgCardHover: "rgba(255,255,255,0.08)",
  border: "rgba(255,255,255,0.08)",
  borderHover: "rgba(124,211,182,0.4)",
  teal: "#7cd3b6",
  tealDim: "rgba(124,211,182,0.15)",
  tealGlow: "rgba(124,211,182,0.35)",
  lavender: "#a78bfa",
  lavDim: "rgba(167,139,250,0.15)",
  rose: "#fb7185",
  roseDim: "rgba(251,113,133,0.15)",
  amber: "#fbbf24",
  sky: "#38bdf8",
  text: "#f0f6ff",
  textMuted: "rgba(240,246,255,0.5)",
  textDim: "rgba(240,246,255,0.3)",
};

function useTypewriter(phrases, speed = 60, pause = 2200) {
  const [display, setDisplay] = useState("");
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIdx];
    let timeout;
    if (!deleting && charIdx < current.length) {
      timeout = setTimeout(() => setCharIdx((c) => c + 1), speed);
    } else if (!deleting && charIdx === current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx((c) => c - 1), speed / 2);
    } else if (deleting && charIdx === 0) {
      setDeleting(false);
      setPhraseIdx((i) => (i + 1) % phrases.length);
    }
    setDisplay(current.slice(0, charIdx));
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, phraseIdx, phrases, speed, pause]);

  return display;
}

function GlassCard({ children, accent = "#7cd3b6", style = {} }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? C.bgCardHover : C.bgCard,
        border: `1px solid ${hovered ? accent + "66" : C.border}`,
        borderRadius: 20,
        backdropFilter: "blur(20px)",
        padding: "28px 26px",
        transition: "all 0.35s ease",
        boxShadow: hovered ? `0 8px 40px ${accent}22` : "none",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function StatBadge({ value, label, color }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{
        fontSize: 32,
        fontWeight: 800,
        background: `linear-gradient(135deg, ${color}, white)`,
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        lineHeight: 1,
      }}>
        {value}
      </div>
      <div style={{
        fontSize: 11,
        color: C.textMuted,
        marginTop: 4,
        letterSpacing: 1,
      }}>
        {label}
      </div>
    </div>
  );
}

function Nav({ scrollY }) {
  const solid = scrollY > 60;
  return (
    <nav style={{
      position: "fixed",
      top: 0, left: 0, right: 0,
      zIndex: 100,
      padding: "0 5vw",
      height: 64,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: solid ? "rgba(5,10,20,0.85)" : "transparent",
      backdropFilter: solid ? "blur(20px)" : "none",
      borderBottom: solid ? `1px solid ${C.border}` : "none",
      transition: "all 0.4s ease",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 34, height: 34,
          borderRadius: 10,
          background: `linear-gradient(135deg, ${C.teal}, ${C.lavender})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 17,
        }}>
          🧠
        </div>
        <span style={{
          fontSize: 18, fontWeight: 800,
          background: `linear-gradient(90deg, ${C.teal}, ${C.lavender})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          MindSet AI
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        {["Features", "How it works"].map((item) => (
          <a key={item} href="#" style={{
            fontSize: 13, color: C.textMuted,
            textDecoration: "none",
          }}>
            {item}
          </a>
        ))}
        <a href="/login">
          <button style={{
            padding: "8px 20px",
            borderRadius: 100,
            border: `1px solid ${C.teal}66`,
            background: C.tealDim,
            color: C.teal,
            fontSize: 13, fontWeight: 600,
            cursor: "pointer",
          }}>
            Get Started
          </button>
        </a>
      </div>
    </nav>
  );
}

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const typed = useTypewriter([
    "Mental Wellness for Every Student",
    "AI-Powered. Anonymous. Always Here.",
    "Hindi, Hinglish, English — You Choose.",
    "From Stigma to Support, One Chat Away.",
  ]);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const features = [
    { icon: "🤖", title: "AI Counseling Buddy", desc: "Google Gemini 1.5 Flash powered chatbot that listens and responds in Hinglish. Available 24/7.", accent: C.teal, tag: "CORE FEATURE" },
    { icon: "📊", title: "PHQ-9 & GAD-7 Screening", desc: "Clinically validated depression and anxiety screening built into every conversation.", accent: C.lavender, tag: "MENTAL HEALTH" },
    { icon: "🔒", title: "Confidential Booking", desc: "Book counselor appointments using anonymous UUID tokens. Your name is never linked to your score.", accent: C.sky, tag: "PRIVACY FIRST" },
    { icon: "📈", title: "Admin Dashboard", desc: "Colleges get anonymized campus stress trends without ever seeing individual student data.", accent: C.amber, tag: "INSTITUTIONAL" },
    { icon: "🌐", title: "Regional Language Support", desc: "Full Hindi and Hinglish support. Designed for students who think in their mother tongue.", accent: C.rose, tag: "ACCESSIBILITY" },
    { icon: "🛡️", title: "JWT Security", desc: "Spring Security role-based auth. No real names stored with mental health data.", accent: C.teal, tag: "SECURITY" },
  ];

  const steps = [
    { num: "01", title: "Open MindSet AI", desc: "No account required for your first chat. Just open and talk anonymously.", icon: "💬" },
    { num: "02", title: "Chat in Your Language", desc: "Switch between English, Hindi, or Hinglish. The AI understands and responds.", icon: "🗣️" },
    { num: "03", title: "Get Screened & Supported", desc: "PHQ-9 scoring runs quietly. High risk? Counselor booking is one tap away.", icon: "🧩" },
    { num: "04", title: "Stay Anonymous", desc: "Your identity is a UUID. Your counselor sees a token, not your name.", icon: "🔐" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: C.bg,
      color: C.text,
      fontFamily: "'DM Sans', sans-serif",
      overflowX: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes heroFadeIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <Nav scrollY={scrollY} />

      {/* HERO */}
      <section style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        padding: "100px 5vw 60px",
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", width: "100%" }}>
          <div style={{ maxWidth: 680, animation: "heroFadeIn 0.9s ease forwards" }}>

            <h1 style={{
              fontSize: "clamp(36px, 5vw, 62px)",
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              marginBottom: 8,
            }}>
              <span style={{
                background: `linear-gradient(135deg, ${C.text} 30%, ${C.teal})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                Your Mental Health
              </span>
              <br />
              <span style={{
                background: `linear-gradient(135deg, ${C.lavender}, ${C.teal})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                Deserves Better
              </span>
            </h1>

            {/* Typewriter */}
            <div style={{ height: 44, marginBottom: 24, display: "flex", alignItems: "center" }}>
              <span style={{
                fontSize: "clamp(14px, 1.8vw, 20px)",
                color: C.teal, fontWeight: 600,
              }}>
                {typed}
                <span style={{
                  display: "inline-block",
                  width: 2, height: "1em",
                  background: C.teal,
                  marginLeft: 2,
                  verticalAlign: "middle",
                  animation: "pulse 1s infinite",
                }} />
              </span>
            </div>

            <p style={{
              fontSize: 16,
              color: C.textMuted,
              lineHeight: 1.7,
              maxWidth: 520,
              marginBottom: 36,
            }}>
              MindSet AI gives Indian college students a confidential,
              AI-powered mental health companion in Hindi, Hinglish and English.
              PHQ-9 screening, anonymous counselor booking, and zero stigma.
            </p>

            {/* Buttons */}
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 44 }}>
              <a href="/login" style={{ textDecoration: "none" }}>
                <button style={{
                  padding: "14px 32px",
                  borderRadius: 100, border: "none",
                  background: `linear-gradient(135deg, ${C.teal}, ${C.lavender})`,
                  color: C.bg,
                  fontSize: 14, fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: `0 4px 24px ${C.tealGlow}`,
                }}>
                  Start Anonymous Chat
                </button>
              </a>
              <button style={{
                padding: "14px 28px",
                borderRadius: 100,
                border: `1px solid ${C.border}`,
                background: "transparent",
                color: C.text,
                fontSize: 14, fontWeight: 600,
                cursor: "pointer",
              }}>
                Learn More →
              </button>
            </div>

            {/* Stats */}
            <div style={{
              display: "flex",
              gap: 32,
              paddingTop: 32,
              borderTop: `1px solid ${C.border}`,
            }}>
              <StatBadge value="3" label="USER ROLES" color={C.teal} />
              <StatBadge value="4" label="MODULES" color={C.lavender} />
              <StatBadge value="2" label="LANGUAGES" color={C.sky} />
              <StatBadge value="100%" label="ANONYMOUS" color={C.rose} />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding: "80px 5vw" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{
              fontSize: "clamp(28px, 3.5vw, 44px)",
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              letterSpacing: -1,
              marginBottom: 14,
            }}>
              Every Feature Crafted with Care
            </h2>
            <p style={{ color: C.textMuted, fontSize: 15, maxWidth: 500, margin: "0 auto" }}>
              Six modules working in harmony for the mental health needs of Indian college students.
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 18,
          }}>
            {features.map((f, i) => (
              <GlassCard key={i} accent={f.accent}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 14 }}>
                  <div style={{
                    width: 46, height: 46,
                    borderRadius: 13,
                    background: f.accent + "22",
                    border: `1px solid ${f.accent}44`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 22, flexShrink: 0,
                  }}>
                    {f.icon}
                  </div>
                  <div>
                    <div style={{
                      fontSize: 9, letterSpacing: 1.5,
                      fontWeight: 700, color: f.accent, marginBottom: 4,
                    }}>
                      {f.tag}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: C.text }}>
                      {f.title}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: 13.5, color: C.textMuted, lineHeight: 1.7 }}>
                  {f.desc}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: "80px 5vw" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{
              fontSize: "clamp(28px, 3.5vw, 44px)",
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800, letterSpacing: -1,
            }}>
              Four Steps to Feeling Better
            </h2>
          </div>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 18,
          }}>
            {steps.map((s, i) => (
              <GlassCard key={i} accent={C.teal} style={{ textAlign: "center" }}>
                <div style={{
                  fontSize: 9, fontWeight: 800,
                  letterSpacing: 3, color: C.teal, marginBottom: 14,
                }}>
                  STEP {s.num}
                </div>
                <div style={{ fontSize: 36, marginBottom: 14 }}>{s.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>
                  {s.title}
                </div>
                <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.65 }}>
                  {s.desc}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "80px 5vw 120px" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
          <div style={{
            padding: "60px 40px",
            borderRadius: 28,
            background: `radial-gradient(ellipse at center, ${C.teal}0f 0%, transparent 70%)`,
            border: `1px solid ${C.teal}33`,
          }}>
            <div style={{ fontSize: 44, marginBottom: 20 }}>💙</div>
            <h2 style={{
              fontSize: "clamp(26px, 3.5vw, 40px)",
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800, letterSpacing: -1, marginBottom: 16,
            }}>
              You Don't Have to Face It Alone
            </h2>
            <p style={{
              color: C.textMuted, fontSize: 15,
              lineHeight: 1.7, marginBottom: 36,
            }}>
              MindSet AI is completely anonymous. No one will know you are here.
              Your first step toward better mental health takes less than 30 seconds.
            </p>
            <a href="/login" style={{ textDecoration: "none" }}>
              <button style={{
                padding: "15px 38px",
                borderRadius: 100, border: "none",
                background: `linear-gradient(135deg, ${C.teal}, ${C.lavender})`,
                color: C.bg,
                fontSize: 15, fontWeight: 700,
                cursor: "pointer",
                boxShadow: `0 6px 30px ${C.tealGlow}`,
              }}>
                Start for Free — Anonymously
              </button>
            </a>
            <div style={{
              marginTop: 32, padding: "12px 20px",
              borderRadius: 12,
              background: C.roseDim,
              border: `1px solid ${C.rose}33`,
              fontSize: 12.5, color: C.textMuted,
            }}>
              🆘 In crisis? <strong style={{ color: C.rose }}>Call iCall: 9152987821</strong> — free confidential support
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{
        borderTop: `1px solid ${C.border}`,
        padding: "28px 5vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap", gap: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 18 }}>🧠</span>
          <span style={{
            background: `linear-gradient(90deg, ${C.teal}, ${C.lavender})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: 800, fontSize: 15,
          }}>
            MindSet AI
          </span>
        </div>
        <div style={{ fontSize: 12, color: C.textDim }}>
          Built with 💙 for Indian college students
        </div>
        <div style={{ display: "flex", gap: 20 }}>
          {["Privacy", "GitHub", "Team"].map((link) => (
            <a key={link} href="#" style={{
              fontSize: 12, color: C.textDim,
              textDecoration: "none",
            }}>
              {link}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}