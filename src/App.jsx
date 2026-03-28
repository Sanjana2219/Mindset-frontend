import { useEffect, useRef, useState, useCallback } from "react";
// import "./safespace.css"; // Temporarily commented out to test
import apiService from "./services/api";

// Add debug logging
console.log("App.jsx loaded successfully");

/* ─────────────────── CONSTANTS ─────────────────── */
const AI_REPLIES = [
  "That makes a lot of sense. Many students feel this way. 💙<br><br>Can you think of one time you worried about failing — and things actually turned out okay?",
  "I hear you. Perfectionism adds invisible pressure. 🌿<br><br>Remember: you don't have to be perfect — just do your best. Your best is enough.",
  "Thank you for sharing that. Your feelings are completely valid. 🌊<br><br>Would you like a quick 2-minute breathing exercise? It can help quiet a spiraling mind.",
  "That's a really important insight. 🌱<br><br>Being this self-aware is a sign of strength. What's one small thing that could help you right now?",
];

const COUNSELLOR_MSGS = [
  "I'm reviewing your case. How are you feeling today? 💙",
  "Progress takes time — you're doing great. 🌿",
  "I've scheduled a session for you. Check your booking tab. 📅",
  "Remember to practice the breathing exercise we discussed. 🌊",
];

const MOOD_EMOJIS = {
  joyful: { e: "😊", c: "#fbbf24", label: "Joyful" },
  calm: { e: "😌", c: "#7dd3fc", label: "Calm" },
  anxious: { e: "😰", c: "#f87171", label: "Anxious" },
  sad: { e: "😔", c: "#a78bfa", label: "Sad" },
  overwhelmed: { e: "🌊", c: "#60a5fa", label: "Overwhelmed" },
  hopeful: { e: "🌱", c: "#4ade80", label: "Hopeful" },
};

const FEATURES = [
  { icon: "🧠", title: "AI-Powered Support", desc: "24/7 empathetic AI companion that understands your mental health journey.", color: "var(--lav)" },
  { icon: "🔒", title: "Private & Secure", desc: "Your conversations are end-to-end encrypted. We never share your data.", color: "var(--sky2)" },
  { icon: "📊", title: "Mood Analytics", desc: "Track your emotional patterns over time with beautiful visualizations.", color: "var(--sage2)" },
  { icon: "🗓️", title: "Easy Booking", desc: "Book sessions with certified counsellors in under 60 seconds.", color: "var(--peach)" },
  { icon: "💬", title: "Real-time Chat", desc: "Message your counsellor anytime — no more waiting for appointments.", color: "var(--rose)" },
  { icon: "🎧", title: "Wellness Resources", desc: "Curated audio, video and exercises for your mental well-being.", color: "#a5f3fc" },
];

const STEPS = [
  { n: "01", title: "Create your account", desc: "Sign up as a student in seconds. No credit card required." },
  { n: "02", title: "Meet your AI companion", desc: "Start chatting immediately. Our AI listens without judgment." },
  { n: "03", title: "Connect with a counsellor", desc: "Book a session with a certified professional when you're ready." },
  { n: "04", title: "Track your progress", desc: "Watch your mood improve over time with detailed analytics." },
];

const TESTIMONIALS = [
  { name: "Priya S.", role: "Computer Science, Year 3", text: "MindSet AI helped me through my most stressful semester. The AI felt genuinely caring, not robotic.", avatar: "🧑‍💻" },
  { name: "Arjun M.", role: "Engineering, Year 2", text: "Booking a counsellor used to feel scary. Now it takes 30 seconds and I actually go.", avatar: "👨‍🎓" },
  { name: "Sneha R.", role: "Medicine, Year 1", text: "The mood tracker showed me my anxiety spikes around exams. Now I prepare differently.", avatar: "👩‍⚕️" },
  { name: "Ravi K.", role: "MBA Student", text: "Late night panic attacks? The AI was there at 3am. That means everything to me.", avatar: "👨‍💼" },
];

/* ─────────────────── ROOT APP ─────────────────── */
export default function App() {
  console.log("App component rendering");
  
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("home");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState([
    { id: "REQ-1001", studentName: "Priya Sharma", studentEmail: "priya@example.com", preferredDate: "2026-04-02", message: "Feeling anxious about final exams. Need guidance.", status: "New", createdAt: new Date().toISOString() },
    { id: "REQ-1002", studentName: "Arjun Mehta", studentEmail: "arjun@example.com", preferredDate: "2026-04-05", message: "Struggling with motivation and focus lately.", status: "New", createdAt: new Date().toISOString() },
  ]);

  console.log("App state initialized");

  // Check for existing session on mount
  useEffect(() => {
    console.log("useEffect running");
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        apiService.token = token;
      } catch (error) {
        console.error('Failed to parse saved user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, []);

  const STUDENT_NAV = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "chat", label: "Chat", icon: "💬" },
    { id: "mood", label: "Mood Tracker", icon: "📊" },
    { id: "resources", label: "Resources", icon: "🎧" },
    { id: "booking", label: "Book Session", icon: "📅" },
  ];

  const COUNSELLOR_NAV = [
    { id: "home", label: "Dashboard", icon: "🏠" },
    { id: "sessions", label: "Sessions", icon: "🗓️" },
    { id: "requests", label: "Student Requests", icon: "🧾" },
    { id: "chat", label: "Live Chat", icon: "💬" },
    { id: "analytics", label: "Analytics", icon: "📊" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];

  const nav = user?.role === "counsellor" ? COUNSELLOR_NAV : STUDENT_NAV;

  const go = (id) => { setActive(id); setDrawerOpen(false); };

  const handleLogin = async (userData) => { 
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setActive("home"); 
  };

  const handleLogout = () => { 
    apiService.logout();
    console.log("Logout clicked");
    setUser(null); 
    setActive("home"); 
  };

  if (!user) {
    console.log("Rendering LandingPage");
    return <LandingPage onLogin={handleLogin} darkMode={darkMode} setDarkMode={setDarkMode} />;
  }

  return (
    <div className={`app-root ${darkMode ? "dark" : "light"}`}>
      <style>{dashStyles}</style>

      {/* OVERLAY */}
      {drawerOpen && <div className="nav-overlay" onClick={() => setDrawerOpen(false)} />}

      {/* TOPBAR */}
      <header className="dash-topbar">
        <button className="hamburger" onClick={() => setDrawerOpen(v => !v)} aria-label="Menu">
          <span className={drawerOpen ? "open" : ""} />
          <span className={drawerOpen ? "open" : ""} />
          <span className={drawerOpen ? "open" : ""} />
        </button>

        <div className="dash-logo">Mind<em>Set</em> <span>AI</span></div>

        <div className="dash-topbar-center">
          <div className="dash-pill">
            <span className="dot-g" />
            {user.role === "counsellor" ? "Counsellor" : "Student"} · {user.name}
          </div>
        </div>

        <div className="dash-top-actions">
          <button className="icon-btn" onClick={() => setDarkMode(v => !v)} title="Toggle theme">
            {darkMode ? "☀️" : "🌙"}
          </button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="dash-shell">
        {/* SIDEBAR */}
        <nav className={`dash-sidenav ${drawerOpen ? "open" : ""}`}>
          <div className="sn-role">{user.role === "counsellor" ? "Counsellor Portal" : "Student Portal"}</div>
          {nav.map(it => (
            <button
              key={it.id}
              className={`sn-item ${active === it.id ? "on" : ""}`}
              onClick={() => go(it.id)}
            >
              <span className="sn-ico">{it.icon}</span>
              <span className="sn-lbl">{it.label}</span>
              {it.id === "requests" && requests.filter(r => r.status === "New").length > 0 && (
                <span className="sn-badge">{requests.filter(r => r.status === "New").length}</span>
              )}
            </button>
          ))}
        </nav>

        {/* MAIN */}
        <main className="dash-main">
          {user.role === "student" ? (
            <>
              {active === "home" && <StudentHome user={user} go={go} />}
              {active === "chat" && <div className="chat-fill"><ChatPage user={user} /></div>}
              {active === "mood" && <MoodPage />}
              {active === "resources" && <ResourcesPage />}
              {active === "booking" && <BookingPage user={user} requests={requests} setRequests={setRequests} />}
            </>
          ) : (
            <>
              {active === "home" && <CounsellorHome user={user} requests={requests} go={go} />}
              {active === "sessions" && <SessionsPage requests={requests} />}
              {active === "requests" && <RequestsPage requests={requests} setRequests={setRequests} />}
              {active === "chat" && <div className="chat-fill"><ChatPage user={user} isCounsellor /></div>}
              {active === "analytics" && <AnalyticsPage />}
              {active === "profile" && <ProfilePage user={user} />}
            </>
          )}
        </main>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="mobile-bottom-nav">
        {nav.slice(0, 5).map(it => (
          <button key={it.id} className={`mbn-item ${active === it.id ? "on" : ""}`} onClick={() => go(it.id)}>
            <span className="mbn-ico">{it.icon}</span>
            <span className="mbn-lbl">{it.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ─────────────────── LANDING PAGE ─────────────────── */
function LandingPage({ onLogin, darkMode, setDarkMode }) {
  console.log("LandingPage component rendering");
  
  const [showAuth, setShowAuth] = useState(false);
  const [authRole, setAuthRole] = useState("student");
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 40);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  // Simple debug return (temporarily replacing the full landing page)

  return (
    <div className={`landing ${darkMode ? "dark" : "light"}`}>
      <style>{landingStyles}</style>
  
      {/* NAV */}
      <nav className={`land-nav ${scrolled ? "scrolled" : ""}`}>
        <div className="land-logo">Mind<em>Set</em> <span>AI</span></div>
        <div className="land-nav-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#testimonials">Stories</a>
        </div>
        <div className="land-nav-actions">
          <button className="land-login-btn" onClick={() => { setShowAuth(true); setAuthRole("counsellor"); }}>
            Counsellor Login
          </button>
          <button
            className="land-cta-btn"
            onClick={() => { setShowAuth(true); setAuthRole("student"); }}
          >
            Get Started Free
          </button>
        </div>
        <button className="land-hamburger" onClick={() => { setShowAuth(true); setAuthRole("student"); }}>
          Menu
        </button>
      </nav>
  
      {/* SCROLL CONTAINER */}
      <div className="land-scroll" ref={containerRef}>
  
        {/* HERO */}
        <section className="hero-section" id="home">
          <div className="hero-blobs">
            <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
          </div>
          {[...Array(12)].map((_, i) => (
            <div key={i} className="particle" style={{ "--i": i, "--x": `${20 + Math.random() * 60}%`, "--d": `${3 + Math.random() * 4}s`, "--delay": `${Math.random() * 3}s` }} />
          ))}
          <div className="hero-content">
            <div className="hero-badge"><span className="dot-g" /> Available 24/7 for students</div>
            <h1 className="hero-title">Your mental health<br /><em>companion</em> on campus</h1>
            <p className="hero-sub">AI-powered emotional support, professional counsellors, and mood insights — all in one safe, private space.</p>
            <div className="hero-trust-row">
              <span className="hero-trust-item">🔒 End-to-end encrypted</span>
              <span className="hero-trust-sep">·</span>
              <span className="hero-trust-item">🏥 Certified counsellors</span>
              <span className="hero-trust-sep">·</span>
              <span className="hero-trust-item">📱 Works offline</span>
            </div>
            <div className="hero-actions">
              <button className="hero-btn-primary large" onClick={() => { setShowAuth(true); setAuthRole("student"); }}>
                <span className="hero-btn-icon">🧠</span> Start your journey <span className="btn-arrow">→</span>
              </button>
              <button className="hero-btn-ghost large" onClick={() => { setShowAuth(true); setAuthRole("counsellor"); }}>
                I'm a counsellor
              </button>
            </div>
            <div className="hero-stats">
              {[["10k+", "Students"], ["98%", "Satisfaction"], ["24/7", "AI Support"], ["500+", "Sessions"]].map(([v, l]) => (
                <div key={l} className="hero-stat">
                  <div className="hs-val">{v}</div>
                  <div className="hs-lbl">{l}</div>
                </div>
              ))}
            </div>
          </div>
  
          <div className="hero-visual">
            <div className="hero-card-float">
              <div className="hcf-header">
                <div className="hcf-avatar">🧠</div>
                <div>
                  <div className="hcf-name">MindSet AI</div>
                  <div className="hcf-status"><span className="dot-g" /> Online · Listening</div>
                </div>
              </div>
              <div className="hcf-msg ai">How has your day been feeling so far? 💙</div>
              <div className="hcf-msg user">I have exams next week and I can't stop worrying...</div>
              <div className="hcf-typing">
                <span /><span /><span />
              </div>
            </div>
          </div>
          <div className="scroll-hint">
            <div className="scroll-arrow">↓</div>
            <div className="scroll-text">Scroll to explore</div>
          </div>
        </section>
  
        {/* FEATURES */}
        <section className="features-section" id="features">
          <div className="section-inner">
            <div className="section-label">What we offer</div>
            <h2 className="section-title">Everything you need to <em>feel supported</em></h2>
            <div className="features-grid">
              {FEATURES.map(f => (
                <div key={f.title} className="feat-card" style={{ "--accent": f.color }}>
                  <div className="feat-glow" />
                  <div className="feat-icon" style={{ background: `${f.color}18`, color: f.color }}>{f.icon}</div>
                  <div className="feat-title">{f.title}</div>
                  <div className="feat-desc">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
  
        {/* HOW IT WORKS */}
        <section className="how-section" id="how">
          <div className="section-inner">
            <div className="section-label">Simple process</div>
            <h2 className="section-title">Start in <em>minutes</em></h2>
            <div className="steps-grid">
              {STEPS.map(s => (
                <div key={s.n} className="step-card">
                  <div className="step-num">{s.n}</div>
                  <div className="step-title">{s.title}</div>
                  <div className="step-desc">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
  
        {/* TESTIMONIALS */}
        <section className="testimonials-section" id="testimonials">
          <div className="section-inner">
            <div className="section-label">Student stories</div>
            <h2 className="section-title">Real people, <em>real change</em></h2>
            <div className="testi-container">
              {TESTIMONIALS.map((t, i) => (
                <div key={t.name} className={`testi-card ${i === testimonialIdx ? "active" : i === (testimonialIdx - 1 + TESTIMONIALS.length) % TESTIMONIALS.length ? "prev" : "next"}`}>
                  <div className="testi-avatar">{t.avatar}</div>
                  <div className="testi-text">"{t.text}"</div>
                  <div className="testi-name">{t.name}</div>
                  <div className="testi-role">{t.role}</div>
                </div>
              ))}
            </div>
            <div className="testi-dots">
              {TESTIMONIALS.map((_, i) => (
                <button key={i} className={`testi-dot ${i === testimonialIdx ? "on" : ""}`} onClick={() => setTestimonialIdx(i)} />
              ))}
            </div>
          </div>
        </section>
  
        {/* CTA */}
        <section className="cta-section">
          <div className="cta-blob" />
          <div className="section-inner cta-inner">
            <h2 className="cta-title">Your wellbeing matters.<br />Start today.</h2>
            <p className="cta-sub">Join thousands of students who've found their calm, clarity and confidence.</p>
            <div className="cta-actions">
              <button className="hero-btn-primary large" onClick={() => { setShowAuth(true); setAuthRole("student"); }}>
                <span>🎓</span> I'm a Student <span className="btn-arrow">→</span>
              </button>
              <button className="hero-btn-ghost large" onClick={() => { setShowAuth(true); setAuthRole("counsellor"); }}>
                🧑‍⚕️ I'm a Counsellor
              </button>
            </div>
          </div>
        </section>
  
        {/* FOOTER */}
        <footer className="land-footer">
          <div className="footer-logo">Mind<em>Set</em> <span style={{ opacity: .5 }}>AI</span></div>
          <div className="footer-copy">© 2026 MindSet AI · Built with 💙 for student wellbeing</div>
        </footer>
      </div>
  
      {showAuth && (
        <AuthModal
          role={authRole}
          setRole={setAuthRole}
          onLogin={onLogin}
          onClose={() => setShowAuth(false)}
        />
      )}
    </div>
  );
}
  

/* ─────────────────── AUTH MODAL ─────────────────── */
function AuthModal({ role, setRole, onLogin, onClose }) {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const canLogin = form.username.trim() && form.password.trim();
  const canSignup = form.username.trim() && form.email.trim() && form.password.trim();
  const can = authMode === "signup" ? canSignup : canLogin;
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async () => {
    if (!can) return;
    
    setLoading(true);
    setError("");
    
    try {
      if (!form.password.trim()) {
        throw new Error("Password is required");
      }

      if (authMode === "signup" && !isValidEmail(form.email.trim())) {
        throw new Error("Please enter a valid email address");
      }

      if (authMode === "login") {
        console.log("Login form data:", {
          username: form.username.trim(),
          password: form.password.trim(),
          role,
        });
      } else {
        console.log("Sign up form data:", {
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password.trim(),
          role,
        });
      }

      const localUser = {
        id: `${authMode}-${Date.now()}`,
        name: form.username.trim(),
        email: authMode === "signup" ? form.email.trim() : "",
        role,
      };

      localStorage.setItem("user", JSON.stringify(localUser));
      apiService.token = `local-${authMode}-token-${Date.now()}`;
      onLogin(localUser);
    } catch (submitError) {
      setError(submitError.message || "Unable to continue. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (mode) => {
    setAuthMode(mode);
    setError("");
  };

  const actionLabel =
    authMode === "signup"
      ? `Sign Up as ${role === "student" ? "Student" : "Counsellor"} →`
      : `Login as ${role === "student" ? "Student" : "Counsellor"} →`;

  return (
    <div className="auth-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="auth-modal">
        <button className="auth-close" onClick={onClose}>✕</button>

        <div className="auth-logo">Mind<em>Set</em> <span>AI</span></div>
        <div className="auth-tagline">Your safe space starts here</div>

        <div className="auth-tabs">
          <button className={`auth-tab ${role === "student" ? "on" : ""}`} onClick={() => setRole("student")}>
            🎓 Student
          </button>
          <button className={`auth-tab ${role === "counsellor" ? "on" : ""}`} onClick={() => setRole("counsellor")}>
            🧑‍⚕️ Counsellor
          </button>
        </div>

        <div className={`auth-fields auth-fields-${authMode}`} key={authMode}>
          {error && (
            <div className="auth-error" style={{ 
              color: "#ef4444", 
              fontSize: ".85rem", 
              marginBottom: "12px", 
              padding: "8px 12px", 
              background: "rgba(239,68,68,0.1)", 
              borderRadius: "6px",
              border: "1px solid rgba(239,68,68,0.2)"
            }}>
              {error}
            </div>
          )}
          <label className="auth-field">
            <span className="auth-lbl">Username</span>
            <input
              className="auth-input"
              type="text"
              placeholder="Enter username"
              value={form.username}
              onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </label>

          {authMode === "signup" ? (
            <label className="auth-field">
              <span className="auth-lbl">Email</span>
              <input
                className="auth-input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
              />
            </label>
          ) : null}

          <label className="auth-field">
            <span className="auth-lbl">{authMode === "signup" ? "New Password" : "Password"}</span>
            <input
              className="auth-input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </label>

          <button
            className={`auth-submit ${loading ? "loading" : ""}`}
            disabled={!can || loading}
            onClick={handleSubmit}
            type="button"
          >
            {loading ? <span className="spinner" /> : actionLabel}
          </button>

          {authMode === "login" ? (
            <div className="auth-switch-row">
              <span>New user?</span>
              <button type="button" className="auth-switch-link" onClick={() => switchMode("signup")}>
                Sign Up
              </button>
            </div>
          ) : (
            <div className="auth-switch-row">
              <span>Already have an account?</span>
              <button type="button" className="auth-switch-link" onClick={() => switchMode("login")}>
                Login
              </button>
            </div>
          )}
        </div>

        <div className="auth-orbs" aria-hidden="true">
          <div className="auth-orb ao1" />
          <div className="auth-orb ao2" />
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── STUDENT HOME ─────────────────── */
function StudentHome({ user, go }) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div>
          <div className="page-eyebrow">✦ Welcome back</div>
          <h1 className="page-title">{greet}, <em>{user.name.split(" ")[0]}</em> 👋</h1>
          <p className="page-sub">How are you feeling today? Your wellbeing matters.</p>
        </div>
      </div>

      <div className="quick-actions">
        {[
          { icon: "💬", label: "Talk to AI", sub: "Available now", id: "chat", color: "var(--lav)" },
          { icon: "📅", label: "Book Session", sub: "With counsellor", id: "booking", color: "var(--sky2)" },
          { icon: "📊", label: "Mood Check", sub: "Track your day", id: "mood", color: "var(--sage2)" },
          { icon: "🎧", label: "Resources", sub: "Guided content", id: "resources", color: "var(--peach)" },
        ].map(q => (
          <button key={q.id} className="quick-card" onClick={() => go(q.id)} style={{ "--qc": q.color }}>
            <div className="qc-ico" style={{ color: q.color, background: `${q.color}18` }}>{q.icon}</div>
            <div className="qc-label">{q.label}</div>
            <div className="qc-sub">{q.sub}</div>
            <div className="qc-arrow">→</div>
          </button>
        ))}
      </div>

      <div className="dash-grid-2">
        <div className="dash-card">
          <div className="dc-label">💙 Daily Check-in</div>
          <div className="dc-content">
            <p style={{ color: "var(--t2)", fontSize: ".85rem", lineHeight: 1.6, marginBottom: 14 }}>
              Taking a moment to reflect on your feelings can make a big difference. How are you doing today?
            </p>
            <div className="mood-quick-grid">
              {Object.entries(MOOD_EMOJIS).map(([k, v]) => (
                <button key={k} className="mood-quick-btn" onClick={() => go("mood")} style={{ "--mc": v.c }}>
                  <span>{v.e}</span>
                  <span>{v.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="dash-card">
          <div className="dc-label">📅 Upcoming</div>
          <div className="dc-content">
            <div className="upcoming-empty">
              <div style={{ fontSize: "2rem", marginBottom: 8 }}>📭</div>
              <div style={{ color: "var(--t2)", fontSize: ".85rem" }}>No sessions booked yet.</div>
              <button className="btn-sm-primary" onClick={() => go("booking")} style={{ marginTop: 12 }}>Book a session →</button>
            </div>
          </div>
        </div>
      </div>

      <div className="dash-card tips-card">
        <div className="dc-label">✨ Wellness Tip of the Day</div>
        <div className="tip-content">
          <div className="tip-icon">🌿</div>
          <div>
            <div className="tip-title">The 5-4-3-2-1 Grounding Technique</div>
            <div className="tip-desc">Notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. This helps ground you in the present moment.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── COUNSELLOR HOME ─────────────────── */
function CounsellorHome({ user, requests, go }) {
  const newReqs = requests.filter(r => r.status === "New").length;
  const scheduled = requests.filter(r => r.status === "Scheduled").length;

  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div>
          <div className="page-eyebrow">✦ Counsellor Dashboard</div>
          <h1 className="page-title">Welcome, <em>{user.name.split(" ")[0]}</em> 🧑‍⚕️</h1>
          <p className="page-sub">Here's an overview of your student support activity.</p>
        </div>
      </div>

      <div className="kpi-grid">
        {[
          { label: "New Requests", val: newReqs, icon: "🧾", color: "var(--rose)", trend: "+2 today" },
          { label: "Scheduled Sessions", val: scheduled, icon: "🗓️", color: "var(--sky2)", trend: "This week" },
          { label: "Total Students", val: requests.length, icon: "👥", color: "var(--lav)", trend: "Active" },
          { label: "Avg. Response Time", val: "< 2hr", icon: "⚡", color: "var(--sage2)", trend: "Excellent" },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ "--kc": k.color }}>
            <div className="kpi-icon" style={{ color: k.color, background: `${k.color}18` }}>{k.icon}</div>
            <div className="kpi-val" style={{ color: k.color }}>{k.val}</div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-trend">{k.trend}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid-2">
        <div className="dash-card">
          <div className="dc-label">🧾 Pending Requests</div>
          <div className="dc-content">
            {requests.filter(r => r.status === "New").length === 0 ? (
              <div style={{ color: "var(--t2)", fontSize: ".85rem" }}>All caught up! ✅</div>
            ) : (
              requests.filter(r => r.status === "New").slice(0, 3).map(r => (
                <div key={r.id} className="req-row">
                  <div className="req-avatar">👤</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="req-name">{r.studentName}</div>
                    <div className="req-msg">{r.message}</div>
                  </div>
                  <div className="chip new">New</div>
                </div>
              ))
            )}
            {requests.filter(r => r.status === "New").length > 0 && (
              <button className="btn-sm-primary" onClick={() => go("requests")} style={{ marginTop: 10 }}>View all →</button>
            )}
          </div>
        </div>

        <div className="dash-card">
          <div className="dc-label">📊 Quick Analytics</div>
          <div className="dc-content">
            <div className="mini-bars">
              {[65, 82, 44, 91, 73, 58, 87].map((v, i) => (
                <div key={i} className="mini-bar-wrap">
                  <div className="mini-bar" style={{ height: `${v}%` }} />
                  <div className="mini-bar-lbl">{["M","T","W","T","F","S","S"][i]}</div>
                </div>
              ))}
            </div>
            <div style={{ color: "var(--t3)", fontSize: ".72rem", marginTop: 8 }}>Sessions this week</div>
          </div>
        </div>
      </div>

      <div className="dash-card activity-card">
        <div className="dc-label">⚡ Recent Activity</div>
        {[
          { ico: "💬", text: "Priya Sharma started a new chat session", time: "5 min ago", c: "rgba(167,139,250,.14)" },
          { ico: "📅", text: "Arjun Mehta booked a session for Apr 5", time: "1 hr ago", c: "rgba(74,222,128,.14)" },
          { ico: "⭐", text: "Anonymous student left a 5-star review", time: "2 hr ago", c: "rgba(251,191,36,.14)" },
        ].map((a, i) => (
          <div key={i} className="activity-row">
            <div className="act-ico" style={{ background: a.c }}>{a.ico}</div>
            <div style={{ flex: 1 }}>
              <div className="act-text">{a.text}</div>
              <div className="act-time">{a.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────── CHAT PAGE ─────────────────── */
function ChatPage({ user, isCounsellor }) {
  const [messages, setMessages] = useState(() => [
    { id: "ai-1", who: "ai", html: "Hello! I'm here for you. 💙<br><br>This is your safe space — whatever you share stays private. No judgment, only understanding.<br><br><em>How has your day been feeling so far?</em>" },
    { id: "ai-2", who: "ai", html: "I noticed you might be feeling a little overwhelmed. That's completely okay. 🌿<br><br>Would you like to talk, or would a quick breathing exercise help first?" },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [aiIdx, setAiIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const msgsRef = useRef(null);
  const inputRef = useRef(null);
  const replies = isCounsellor ? COUNSELLOR_MSGS : AI_REPLIES;

  // Load chat history on mount
  useEffect(() => {
    const loadChatHistory = async () => {
      try {
        const history = await apiService.getChatHistory();
        if (history && history.length > 0) {
          setMessages(history);
        }
      } catch (error) {
        console.error('Failed to load chat history:', error);
        // Keep using default messages if API fails
      }
    };

    loadChatHistory();
  }, []);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages, typing]);

  const send = useCallback(async () => {
    const txt = input.trim();
    if (!txt || typing || loading) return;
    
    setLoading(true);
    setError("");
    
    // Add user message immediately
    const userMessage = { id: `u-${Date.now()}`, who: "u", text: txt };
    setMessages(m => [...m, userMessage]);
    setInput("");
    setTyping(true);

    try {
      // Send message to API
      const response = await apiService.sendMessage(txt);
      
      // Add AI response
      setTyping(false);
      const aiMessage = { 
        id: `ai-${Date.now()}`, 
        who: "ai", 
        html: response.message || replies[aiIdx % replies.length] 
      };
      setMessages(m => [...m, aiMessage]);
      setAiIdx(i => i + 1);
    } catch (error) {
      setTyping(false);
      setError(error.message || "Failed to send message");
      
      // Fallback to local response
      const fallbackReply = replies[aiIdx % replies.length];
      setAiIdx(i => i + 1);
      setMessages(m => [...m, { id: `ai-${Date.now()}`, who: "ai", html: fallbackReply }]);
    } finally {
      setLoading(false);
    }
  }, [input, typing, loading, aiIdx, replies]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div className="chat-page">
      {error && (
        <div className="chat-error" style={{ 
          position: "absolute", 
          top: "60px", 
          left: "20px", 
          right: "20px", 
          background: "rgba(239,68,68,0.1)", 
          border: "1px solid rgba(239,68,68,0.3)", 
          color: "#ef4444", 
          padding: "10px", 
          borderRadius: "6px", 
          fontSize: ".85rem",
          zIndex: 1000
        }}>
          {error}
          <button 
            onClick={() => setError("")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#ef4444", 
              cursor: "pointer", 
              marginLeft: "10px",
              fontSize: "1rem"
            }}
          >
            ✕
          </button>
        </div>
      )}
      <div className="chat-header">
        <div className="chat-avatar">{isCounsellor ? "👤" : "🧠"}</div>
        <div>
          <div className="chat-name">{isCounsellor ? "Student #A72" : "MindSet AI"}</div>
          <div className="chat-status"><span className="dot-g" /> {typing ? "Typing..." : "Online"}</div>
        </div>
      </div>

      <div className="chat-msgs" ref={msgsRef}>
        {messages.map(m => (
          <div key={m.id} className={`msg-wrap ${m.who === "u" ? "user" : "ai"}`}>
            {m.who === "ai" && <div className="msg-avatar">{isCounsellor ? "👤" : "🧠"}</div>}
            <div className={`msg-bubble ${m.who === "u" ? "user" : "ai"}`}>
              {m.html
                ? <span dangerouslySetInnerHTML={{ __html: m.html }} />
                : <span>{m.text}</span>
              }
            </div>
            <div className="msg-time">{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
          </div>
        ))}
        {typing && (
          <div className="msg-wrap ai">
            <div className="msg-avatar">{isCounsellor ? "👤" : "🧠"}</div>
            <div className="msg-bubble ai typing-bubble">
              <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
            </div>
          </div>
        )}
      </div>

      <div className="chat-input-bar">
        <textarea
          ref={inputRef}
          className="chat-input"
          placeholder={`Message ${isCounsellor ? "student" : "MindSet AI"}...`}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
        />
        <button
          className={`chat-send ${input.trim() && !typing && !loading ? "active" : ""}`}
          onClick={send}
          disabled={!input.trim() || typing || loading}
          type="button"
        >
          {loading ? (
            <span className="spinner" style={{ 
              display: "inline-block", 
              width: "12px", 
              height: "12px", 
              border: "2px solid rgba(255,255,255,0.3)", 
              borderTop: "2px solid white", 
              borderRadius: "50%", 
              animation: "spin 1s linear infinite" 
            }} />
          ) : (
            "↑"
          )}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────── MOOD PAGE ─────────────────── */
function MoodPage() {
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [logged, setLogged] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Load mood history and analytics on mount
  useEffect(() => {
    const loadMoodData = async () => {
      try {
        const endDate = new Date().toISOString().split('T')[0];
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        const [historyData, analyticsData] = await Promise.all([
          apiService.getMoodHistory(startDate, endDate),
          apiService.getMoodAnalytics()
        ]);
        
        if (historyData) setHistory(historyData);
        if (analyticsData) setAnalytics(analyticsData);
      } catch (error) {
        console.error('Failed to load mood data:', error);
        // Keep using fallback data if API fails
        setHistory([
          { date: "Mar 25", mood: "hopeful", note: "Felt good after morning run" },
          { date: "Mar 24", mood: "anxious", note: "Big presentation day" },
          { date: "Mar 23", mood: "calm", note: "Relaxed Sunday" },
        ]);
      }
    };

    loadMoodData();
  }, []);

  const handleLog = async () => {
    if (!selected) return;
    
    setLoading(true);
    setError("");
    
    try {
      const moodData = {
        mood: selected,
        note: note.trim(),
        timestamp: new Date().toISOString(),
      };
      
      await apiService.logMood(moodData);
      
      // Add to local history immediately
      const newEntry = {
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mood: selected,
        note: note.trim() || "No note provided",
      };
      
      setHistory(prev => [newEntry, ...prev]);
      setLogged(true);
      setSelected(null);
      setNote("");
      
      setTimeout(() => setLogged(false), 3000);
    } catch (error) {
      setError(error.message || "Failed to log mood");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div className="page-eyebrow">✦ Emotional wellness</div>
        <h1 className="page-title">Mood <em>Tracker</em></h1>
        <p className="page-sub">Check in with yourself daily. Small reflections create big changes.</p>
      </div>

      {error && (
        <div className="dash-card" style={{ 
          background: "rgba(239,68,68,0.1)", 
          border: "1px solid rgba(239,68,68,0.3)", 
          color: "#ef4444", 
          padding: "12px", 
          borderRadius: "8px",
          marginBottom: "16px"
        }}>
          {error}
          <button 
            onClick={() => setError("")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#ef4444", 
              cursor: "pointer", 
              marginLeft: "10px",
              fontSize: "1rem"
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div className="dash-card">
        <div className="dc-label">How are you feeling right now?</div>
        <div className="mood-grid">
          {Object.entries(MOOD_EMOJIS).map(([k, v]) => (
            <button
              key={k}
              className={`mood-btn ${selected === k ? "on" : ""}`}
              onClick={() => setSelected(k)}
              style={{ "--mc": v.c }}
            >
              <div className="mood-emoji">{v.e}</div>
              <div className="mood-label">{v.label}</div>
            </button>
          ))}
        </div>
        {selected && !logged && (
          <div style={{ marginTop: 16 }}>
            <textarea 
              className="mood-note-input" 
              placeholder="Add a note about how you're feeling... (optional)" 
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button 
              className="btn-primary full-width" 
              onClick={handleLog} 
              disabled={loading}
              style={{ marginTop: 10 }}
            >
              {loading ? (
                <span className="spinner" style={{ 
                  display: "inline-block", 
                  width: "12px", 
                  height: "12px", 
                  border: "2px solid rgba(255,255,255,0.3)", 
                  borderTop: "2px solid white", 
                  borderRadius: "50%", 
                  animation: "spin 1s linear infinite",
                  marginRight: "8px"
                }} />
              ) : null}
              Log mood →
            </button>
          </div>
        )}
        {logged && (
          <div className="success-toast">✅ Mood logged! Keep checking in every day.</div>
        )}
      </div>

      <div className="dash-card">
        <div className="dc-label">📅 Mood History</div>
        {history.map((h, i) => (
          <div key={i} className="mood-history-row">
            <div className="mhr-date">{h.date}</div>
            <div className="mhr-mood" style={{ color: MOOD_EMOJIS[h.mood]?.c }}>
              {MOOD_EMOJIS[h.mood]?.e} {MOOD_EMOJIS[h.mood]?.label}
            </div>
            <div className="mhr-note">{h.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────── RESOURCES PAGE ─────────────────── */
function ResourcesPage() {
  const [tab, setTab] = useState("audio");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resources, setResources] = useState({
    audio: [
      { icon: "🌊", title: "Ocean Breath", sub: "8 min · Anxiety relief", grad: "linear-gradient(135deg,#a78bfa,#7dd3fc)" },
      { icon: "🌿", title: "Forest Sounds", sub: "15 min · Deep relaxation", grad: "linear-gradient(135deg,#86efac,#7dd3fc)" },
      { icon: "🎵", title: "Lo-fi Focus", sub: "30 min · Study music", grad: "linear-gradient(135deg,#a78bfa,#fda4af)" },
    ],
    video: [
      { icon: "🧘", title: "5-Min Meditation", sub: "Guided · Beginner", grad: "linear-gradient(135deg,#7dd3fc,#a78bfa)" },
      { icon: "🌙", title: "Sleep Wind-down", sub: "20 min · Evening routine", grad: "linear-gradient(135deg,#fda4af,#a78bfa)" },
    ],
    exercises: [
      { icon: "💨", title: "4-7-8 Breathing", sub: "Stress relief · 3 min", grad: "linear-gradient(135deg,#86efac,#a78bfa)" },
      { icon: "📝", title: "Gratitude Journal", sub: "Daily practice · 5 min", grad: "linear-gradient(135deg,#fed7aa,#fda4af)" },
      { icon: "🚶", title: "Mindful Walk", sub: "Exercise · 20 min", grad: "linear-gradient(135deg,#7dd3fc,#86efac)" },
    ],
  });

  // Load resources on mount
  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      setError("");
      
      try {
        const resourcesData = await apiService.getResources();
        if (resourcesData) {
          // Organize resources by category
          const organizedResources = {
            audio: resourcesData.filter(r => r.category === 'audio') || resources.audio,
            video: resourcesData.filter(r => r.category === 'video') || resources.video,
            exercises: resourcesData.filter(r => r.category === 'exercise') || resources.exercises,
          };
          setResources(organizedResources);
        }
      } catch (error) {
        console.error('Failed to load resources:', error);
        setError("Failed to load resources. Using offline content.");
        // Keep using fallback resources
      } finally {
        setLoading(false);
      }
    };

    loadResources();
  }, []);

  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div className="page-eyebrow">✦ Wellness library</div>
        <h1 className="page-title">Resources <em>for you</em></h1>
      </div>

      {error && (
        <div className="dash-card" style={{ 
          background: "rgba(239,68,68,0.1)", 
          border: "1px solid rgba(239,68,68,0.3)", 
          color: "#ef4444", 
          padding: "12px", 
          borderRadius: "8px",
          marginBottom: "16px"
        }}>
          {error}
          <button 
            onClick={() => setError("")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#ef4444", 
              cursor: "pointer", 
              marginLeft: "10px",
              fontSize: "1rem"
            }}
          >
            ✕
          </button>
        </div>
      )}

      {loading && (
        <div className="dash-card" style={{ textAlign: "center", padding: "40px" }}>
          <div className="spinner" style={{ 
            display: "inline-block", 
            width: "24px", 
            height: "24px", 
            border: "3px solid rgba(167,139,250,0.3)", 
            borderTop: "3px solid #a78bfa", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite",
            marginBottom: "16px"
          }} />
          <div style={{ color: "var(--t2)" }}>Loading resources...</div>
        </div>
      )}

      <div className="tab-bar">
        {[["audio", "🎧 Audio"], ["video", "🎬 Video"], ["exercises", "🏃 Exercises"]].map(([k, l]) => (
          <button key={k} className={`tab-btn ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      <div className="resources-grid">
        {(resources[tab] || []).map((r, i) => (
          <div key={i} className="resource-card">
            <div className="rc-thumb" style={{ background: r.grad }}>
              <span className="rc-icon">{r.icon}</span>
              <div className="rc-play">▶</div>
            </div>
            <div className="rc-body">
              <div className="rc-title">{r.title}</div>
              <div className="rc-sub">{r.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────── BOOKING PAGE ─────────────────── */
function BookingPage({ user, requests, setRequests }) {
  const [step, setStep] = useState(1);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [sessionType, setSessionType] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [token] = useState(() => "MND-" + Math.random().toString(36).toUpperCase().slice(2, 8));

  const SESSION_TYPES = [
    { id: "anxiety", icon: "🌊", label: "Anxiety & Stress", desc: "Exam pressure, social anxiety" },
    { id: "academic", icon: "📚", label: "Academic Support", desc: "Focus, motivation, burnout" },
    { id: "personal", icon: "💛", label: "Personal Growth", desc: "Self-esteem, relationships" },
    { id: "crisis", icon: "🆘", label: "Crisis Support", desc: "Immediate emotional support" },
  ];

  const TIMES = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"];

  const submit = async () => {
    if (!date || !time || !message.trim()) return;
    
    setLoading(true);
    setError("");
    
    try {
      const sessionData = {
        preferredDate: date,
        preferredTime: time,
        sessionType,
        message: message.trim(),
        bookingReference: token,
      };
      
      const response = await apiService.bookSession(sessionData);
      
      // Add to local state
      const newRequest = {
        id: response.id || `REQ-${1003 + requests.length}`,
        studentName: user.name,
        studentEmail: user.email,
        preferredDate: date,
        preferredTime: time,
        sessionType,
        message: message.trim(),
        status: "New",
        createdAt: new Date().toISOString(),
        bookingReference: token,
      };
      
      setRequests(r => [...r, newRequest]);
      setSubmitted(true);
    } catch (error) {
      setError(error.message || "Failed to book session");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setSubmitted(false); setStep(1); setDate(""); setTime(""); setSessionType(""); setMessage(""); };

  /* ── Success Screen ── */
  if (submitted) {
    return (
      <div className="page-wrap center-content">
        <style>{bookingStyles}</style>
        <div className="bk-success-card">
          <div className="bk-success-rings" aria-hidden="true">
            <div className="bk-ring r1" /><div className="bk-ring r2" /><div className="bk-ring r3" />
          </div>
          <div className="bk-success-check">✓</div>
          <h2 className="bk-success-title">Session Requested!</h2>
          <p className="bk-success-sub">Your counsellor will confirm within 24 hours.</p>
          <div className="bk-token-box">
            <div className="bk-token-lbl">Your booking reference</div>
            <div className="bk-token-id">{token}</div>
            <div className="bk-token-hint">Screenshot this for your records</div>
          </div>
          <div className="bk-success-meta">
            <div className="bk-meta-pill">📅 {date}</div>
            <div className="bk-meta-pill">🕐 {time}</div>
          </div>
          <button className="bk-btn-primary" onClick={reset}>Book another session →</button>
        </div>
      </div>
    );
  }

  /* ── Step Progress Header ── */
  const steps = [
    { n: 1, label: "Session type", icon: "🏷️" },
    { n: 2, label: "Date & time",  icon: "📅" },
    { n: 3, label: "Your message", icon: "💬" },
  ];

  return (
    <div className="page-wrap">
      <style>{bookingStyles}</style>

      {error && (
        <div className="dash-card" style={{ 
          background: "rgba(239,68,68,0.1)", 
          border: "1px solid rgba(239,68,68,0.3)", 
          color: "#ef4444", 
          padding: "12px", 
          borderRadius: "8px",
          marginBottom: "16px"
        }}>
          {error}
          <button 
            onClick={() => setError("")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#ef4444", 
              cursor: "pointer", 
              marginLeft: "10px",
              fontSize: "1rem"
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Header */}
      <div className="page-hero-bar">
        <div className="page-eyebrow">✦ Connect with support</div>
        <h1 className="page-title">Book a <em>Session</em></h1>
        <p className="page-sub">Fill in 3 quick steps — your counsellor will confirm within 24 hours.</p>
      </div>

      {/* Progress stepper */}
      <div className="bk-stepper">
        {steps.map((s, i) => (
          <div key={s.n} className={`bk-step ${step === s.n ? "active" : step > s.n ? "done" : ""}`}>
            <div className="bk-step-circle">
              {step > s.n ? <span className="bk-check">✓</span> : <span>{s.icon}</span>}
            </div>
            <div className="bk-step-info">
              <div className="bk-step-num">Step {s.n}</div>
              <div className="bk-step-label">{s.label}</div>
            </div>
            {i < steps.length - 1 && <div className={`bk-connector ${step > s.n ? "filled" : ""}`} />}
          </div>
        ))}
      </div>

      {/* ── STEP 1 — Session Type ── */}
      {step === 1 && (
        <div className="bk-card">
          <div className="bk-card-header">
            <div className="bk-card-icon">🏷️</div>
            <div>
              <div className="bk-card-title">What brings you here today?</div>
              <div className="bk-card-sub">Select the type of support you're looking for</div>
            </div>
          </div>

          <div className="bk-type-grid">
            {SESSION_TYPES.map(t => (
              <button
                key={t.id}
                className={`bk-type-card ${sessionType === t.id ? "on" : ""}`}
                onClick={() => setSessionType(t.id)}
              >
                <div className="bk-type-icon">{t.icon}</div>
                <div className="bk-type-label">{t.label}</div>
                <div className="bk-type-desc">{t.desc}</div>
                {sessionType === t.id && <div className="bk-type-check">✓</div>}
              </button>
            ))}
          </div>

          <div className="bk-actions">
            <button
              className="bk-btn-primary"
              disabled={!sessionType}
              onClick={() => setStep(2)}
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 2 — Date & Time ── */}
      {step === 2 && (
        <div className="bk-card">
          <div className="bk-card-header">
            <div className="bk-card-icon">📅</div>
            <div>
              <div className="bk-card-title">When works for you?</div>
              <div className="bk-card-sub">Pick your preferred date and time</div>
            </div>
          </div>

          {/* Date Input */}
          <div className="bk-field-group">
            <label className="bk-field-label">
              <span className="bk-label-icon">📅</span>
              Preferred Date
            </label>
            <div className={`bk-input-wrap ${date ? "has-value" : ""}`}>
              <input
                type="date"
                className="bk-date-input"
                value={date}
                min={new Date().toISOString().split("T")[0]}
                onChange={e => setDate(e.target.value)}
              />
              <div className="bk-input-glow" />
            </div>
            {date && (
              <div className="bk-field-hint">
                ✨ {new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </div>
            )}
          </div>

          {/* Time Grid */}
          <div className="bk-field-group">
            <label className="bk-field-label">
              <span className="bk-label-icon">🕐</span>
              Preferred Time
            </label>
            <div className="bk-time-grid">
              {TIMES.map(t => (
                <button
                  key={t}
                  className={`bk-time-chip ${time === t ? "on" : ""}`}
                  onClick={() => setTime(t)}
                >
                  {time === t && <span className="bk-chip-dot" />}
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="bk-actions">
            <button className="bk-btn-ghost" onClick={() => setStep(1)}>← Back</button>
            <button className="bk-btn-primary" disabled={!date || !time} onClick={() => setStep(3)}>Continue →</button>
          </div>
        </div>
      )}

      {/* ── STEP 3 — Message ── */}
      {step === 3 && (
        <div className="bk-card">
          <div className="bk-card-header">
            <div className="bk-card-icon">💬</div>
            <div>
              <div className="bk-card-title">Tell your counsellor</div>
              <div className="bk-card-sub">Share what's on your mind — this stays private</div>
            </div>
          </div>

          {/* Summary strip */}
          <div className="bk-summary-strip">
            <div className="bk-sum-item">
              <span>🏷️</span>
              <span>{SESSION_TYPES.find(t => t.id === sessionType)?.label}</span>
            </div>
            <div className="bk-sum-divider" />
            <div className="bk-sum-item">
              <span>📅</span>
              <span>{date}</span>
            </div>
            <div className="bk-sum-divider" />
            <div className="bk-sum-item">
              <span>🕐</span>
              <span>{time}</span>
            </div>
          </div>

          {/* Message textarea */}
          <div className="bk-field-group">
            <label className="bk-field-label">
              <span className="bk-label-icon">✍️</span>
              Your message
              <span className="bk-char-count">{message.length}/500</span>
            </label>
            <div className={`bk-textarea-wrap ${message.length > 0 ? "has-value" : ""}`}>
              <textarea
                className="bk-textarea"
                rows={5}
                maxLength={500}
                placeholder="e.g. I've been feeling really anxious about my upcoming exams and can't sleep well. I'd like some strategies to manage stress..."
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
              <div className="bk-textarea-glow" />
            </div>
          </div>

          {/* Counsellor info */}
          <div className="bk-counsellor-preview">
            <div className="bk-cp-avatar">🧑‍⚕️</div>
            <div className="bk-cp-info">
              <div className="bk-cp-name">Your assigned counsellor</div>
              <div className="bk-cp-detail">Certified · 2+ years experience · Responds within 2 hrs</div>
            </div>
            <div className="bk-cp-badge">
              <span className="dot-g" /> Available
            </div>
          </div>

          <div className="bk-actions">
            <button className="bk-btn-ghost" onClick={() => setStep(2)}>← Back</button>
            <button className="bk-btn-primary bk-submit" disabled={!message.trim() || loading} onClick={submit}>
              {loading ? (
                <span className="spinner" style={{ 
                  display: "inline-block", 
                  width: "14px", 
                  height: "14px", 
                  border: "2px solid rgba(255,255,255,0.3)", 
                  borderTop: "2px solid white", 
                  borderRadius: "50%", 
                  animation: "spin 1s linear infinite",
                  marginRight: "8px"
                }} />
              ) : null}
              <span>{loading ? "Submitting..." : "Confirm Booking"}</span>
              {!loading && <span className="bk-submit-arrow">→</span>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────── SESSIONS PAGE (COUNSELLOR) ─────────────────── */
function SessionsPage({ requests }) {
  const scheduled = requests.filter(r => r.status === "Scheduled");
  const pending = requests.filter(r => r.status !== "Scheduled");
  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div className="page-eyebrow">✦ Schedule</div>
        <h1 className="page-title">Upcoming <em>Sessions</em></h1>
      </div>
      <div className="dash-grid-2">
        <div className="dash-card">
          <div className="dc-label">✅ Scheduled</div>
          {scheduled.length === 0 ? <div style={{ color: "var(--t2)", fontSize: ".85rem" }}>No scheduled sessions.</div> : scheduled.map(r => (
            <div key={r.id} className="session-row">
              <div className="sr-date">{r.preferredDate}</div>
              <div className="sr-name">{r.studentName}</div>
              <div className="chip scheduled">Scheduled</div>
            </div>
          ))}
        </div>
        <div className="dash-card">
          <div className="dc-label">🕒 Pending Confirmation</div>
          {pending.map(r => (
            <div key={r.id} className="session-row">
              <div className="sr-date">{r.preferredDate}</div>
              <div className="sr-name">{r.studentName}</div>
              <div className="chip new">{r.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── REQUESTS PAGE (COUNSELLOR) ─────────────────── */
function RequestsPage({ requests, setRequests }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = async (id, status) => {
    setLoading(true);
    setError("");
    
    try {
      await apiService.updateRequestStatus(id, status);
      setRequests(rs => rs.map(r => r.id === id ? { ...r, status } : r));
    } catch (error) {
      setError(error.message || "Failed to update request status");
    } finally {
      setLoading(false);
    }
  };

  // Load requests on mount
  useEffect(() => {
    const loadRequests = async () => {
      try {
        const requestsData = await apiService.getStudentRequests();
        if (requestsData) {
          setRequests(requestsData);
        }
      } catch (error) {
        console.error('Failed to load requests:', error);
        setError("Failed to load student requests");
      }
    };

    loadRequests();
  }, [setRequests]);

  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div className="page-eyebrow">✦ Student support</div>
        <h1 className="page-title">Student <em>Requests</em></h1>
      </div>

      {error && (
        <div className="dash-card" style={{ 
          background: "rgba(239,68,68,0.1)", 
          border: "1px solid rgba(239,68,68,0.3)", 
          color: "#ef4444", 
          padding: "12px", 
          borderRadius: "8px",
          marginBottom: "16px"
        }}>
          {error}
          <button 
            onClick={() => setError("")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#ef4444", 
              cursor: "pointer", 
              marginLeft: "10px",
              fontSize: "1rem"
            }}
          >
            ✕
          </button>
        </div>
      )}

      {requests.map(r => (
        <div key={r.id} className="request-card">
          <div className="rq-header">
            <div className="rq-avatar">👤</div>
            <div style={{ flex: 1 }}>
              <div className="rq-name">{r.studentName}</div>
              <div className="rq-email">{r.studentEmail}</div>
            </div>
            <div className={`chip ${r.status === "New" ? "new" : r.status === "Scheduled" ? "scheduled" : "declined"}`}>{r.status}</div>
          </div>
          <div className="rq-msg">"{r.message}"</div>
          <div className="rq-meta">📅 {r.preferredDate}</div>
          {r.status === "New" && (
            <div className="rq-actions">
              <button 
                className="btn-sm-success" 
                onClick={() => update(r.id, "Scheduled")}
                disabled={loading}
              >
                {loading ? (
                  <span className="spinner" style={{ 
                    display: "inline-block", 
                    width: "10px", 
                    height: "10px", 
                    border: "2px solid rgba(255,255,255,0.3)", 
                    borderTop: "2px solid white", 
                    borderRadius: "50%", 
                    animation: "spin 1s linear infinite",
                    marginRight: "4px"
                  }} />
                ) : null}
                {loading ? "Processing..." : "✓ Schedule"}
              </button>
              <button 
                className="btn-sm-danger" 
                onClick={() => update(r.id, "Declined")}
                disabled={loading}
              >
                ✕ Decline
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─────────────────── ANALYTICS PAGE (COUNSELLOR) ─────────────────── */
function AnalyticsPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analyticsData, setAnalyticsData] = useState({
    bars: [45, 62, 38, 71, 55, 28, 67, 80, 44, 59, 73, 33, 24, 88],
    days: ["M","T","W","T","F","S","S","M","T","W","T","F","S","S"],
    kpis: [
      { label: "Total Sessions", val: "142", icon: "💬", color: "var(--lav)" },
      { label: "Avg Mood Score", val: "7.2", icon: "📊", color: "var(--sky2)" },
      { label: "At-Risk Students", val: "4", icon: "⚠️", color: "var(--rose)" },
      { label: "Completion Rate", val: "94%", icon: "✅", color: "var(--sage2)" },
    ]
  });

  // Load analytics data on mount
  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      setError("");
      
      try {
        const data = await apiService.getAnalytics();
        if (data) {
          setAnalyticsData(prev => ({
            ...prev,
            ...data,
            kpis: data.kpis || prev.kpis,
            bars: data.weeklySessions || prev.bars,
          }));
        }
      } catch (error) {
        console.error('Failed to load analytics:', error);
        setError("Failed to load analytics data");
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, []);

  const { bars, days, kpis } = analyticsData;
  const max = Math.max(...bars);

  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div className="page-eyebrow">✦ Data insights</div>
        <h1 className="page-title">Analytics <em>Overview</em></h1>
      </div>

      {error && (
        <div className="dash-card" style={{ 
          background: "rgba(239,68,68,0.1)", 
          border: "1px solid rgba(239,68,68,0.3)", 
          color: "#ef4444", 
          padding: "12px", 
          borderRadius: "8px",
          marginBottom: "16px"
        }}>
          {error}
          <button 
            onClick={() => setError("")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#ef4444", 
              cursor: "pointer", 
              marginLeft: "10px",
              fontSize: "1rem"
            }}
          >
            ✕
          </button>
        </div>
      )}

      {loading && (
        <div className="dash-card" style={{ textAlign: "center", padding: "40px" }}>
          <div className="spinner" style={{ 
            display: "inline-block", 
            width: "24px", 
            height: "24px", 
            border: "3px solid rgba(167,139,250,0.3)", 
            borderTop: "3px solid #a78bfa", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite",
            marginBottom: "16px"
          }} />
          <div style={{ color: "var(--t2)" }}>Loading analytics...</div>
        </div>
      )}

      <div className="kpi-grid">
        {kpis.map(k => (
          <div key={k.label} className="kpi-card" style={{ "--kc": k.color }}>
            <div className="kpi-icon" style={{ color: k.color, background: `${k.color}18` }}>{k.icon}</div>
            <div className="kpi-val" style={{ color: k.color }}>{k.val}</div>
            <div className="kpi-label">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-card">
        <div className="dc-label">📈 Sessions This Week</div>
        <div className="bar-chart">
          {bars.map((v, i) => (
            <div key={i} className="bc-col">
              <div className="bc-bar" style={{ height: `${(v / max) * 100}%` }} />
              <div className="bc-lbl">{days[i]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-card">
        <div className="dc-label">⚠️ At-Risk Students</div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Token</th><th>Score</th><th>Trend</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[
                { t: "MND-B34", s: 2.8, d: "↓ -3.1", st: "Critical", c: "#f87171" },
                { t: "MND-F91", s: 3.9, d: "↓ -1.8", st: "Watch", c: "#fbbf24" },
                { t: "MND-K22", s: 4.1, d: "↑ +0.4", st: "Watch", c: "#fbbf24" },
                { t: "MND-P55", s: 3.2, d: "↓ -2.4", st: "Critical", c: "#f87171" },
              ].map(r => (
                <tr key={r.t}>
                  <td style={{ fontFamily: "monospace", color: "var(--lav)", fontSize: ".75rem" }}>{r.t}</td>
                  <td style={{ color: r.c, fontWeight: 600 }}>{r.s}</td>
                  <td style={{ color: r.d.startsWith("↓") ? "#f87171" : "#4ade80" }}>{r.d}</td>
                  <td><span className="rdot" style={{ background: r.c, boxShadow: `0 0 5px ${r.c}` }} />{r.st}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── PROFILE PAGE (COUNSELLOR) ─────────────────── */
function ProfilePage({ user }) {
  return (
    <div className="page-wrap">
      <div className="page-hero-bar">
        <div className="page-eyebrow">✦ Account</div>
        <h1 className="page-title">Your <em>Profile</em></h1>
      </div>
      <div className="dash-card">
        <div className="profile-hero">
          <div className="profile-avatar">🧑‍⚕️</div>
          <div>
            <div className="profile-name">{user.name}</div>
            <div className="profile-email">{user.email}</div>
            <div className="chip scheduled" style={{ marginTop: 8 }}>Certified Counsellor</div>
          </div>
        </div>
        <div className="profile-stats">
          {[["142", "Sessions"], ["98%", "Rating"], ["2yr", "Experience"]].map(([v, l]) => (
            <div key={l} className="ps-item">
              <div className="ps-val">{v}</div>
              <div className="ps-lbl">{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════ BOOKING STYLES ══════════════════ */
const bookingStyles = `

/* ── Stepper ── */
.bk-stepper{
  display:flex;align-items:center;gap:0;
  background:var(--card);border:1px solid var(--border);
  border-radius:20px;padding:16px 20px;
  flex-wrap:wrap;gap:8px;
}
.bk-step{
  display:flex;align-items:center;gap:10px;flex:1;min-width:120px;position:relative;
}
.bk-step-circle{
  width:44px;height:44px;border-radius:14px;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;font-size:1.1rem;
  background:rgba(255,255,255,.06);border:1px solid var(--border);
  transition:all .35s cubic-bezier(.25,.46,.45,.94);
}
.bk-step.active .bk-step-circle{
  background:linear-gradient(135deg,rgba(124,58,237,.5),rgba(2,132,199,.4));
  border-color:rgba(167,139,250,.5);
  box-shadow:0 0 0 4px rgba(167,139,250,.12),0 6px 20px rgba(124,58,237,.28);
  transform:scale(1.06);
}
.bk-step.done .bk-step-circle{
  background:linear-gradient(135deg,rgba(74,222,128,.3),rgba(16,185,129,.2));
  border-color:rgba(74,222,128,.45);
}
.bk-check{color:#4ade80;font-weight:700;font-size:1rem;}
.bk-step-info{min-width:0;}
.bk-step-num{font-size:.6rem;color:var(--t3);text-transform:uppercase;letter-spacing:.1em;margin-bottom:2px;}
.bk-step-label{font-size:.82rem;font-weight:600;color:var(--t2);transition:color .25s;}
.bk-step.active .bk-step-label{color:var(--lav);}
.bk-step.done .bk-step-label{color:var(--sage2);}
.bk-connector{
  height:2px;flex:1;margin:0 12px;border-radius:2px;
  background:var(--border);transition:background .4s ease;min-width:24px;
}
.bk-connector.filled{background:linear-gradient(90deg,rgba(167,139,250,.6),rgba(74,222,128,.5));}
@media(max-width:600px){
  .bk-connector{display:none;}
  .bk-stepper{gap:6px;}
  .bk-step{flex:0 0 auto;}
}

/* ── Card ── */
.bk-card{
  background:var(--card);
  border:1px solid var(--border);
  border-radius:22px;padding:28px;
  backdrop-filter:blur(12px);
  animation:slideUp .3s cubic-bezier(.25,.46,.45,.94);
  position:relative;overflow:hidden;
}
.bk-card::before{
  content:'';position:absolute;top:0;left:0;right:0;height:1px;
  background:linear-gradient(90deg,transparent,rgba(167,139,250,.35),rgba(125,211,252,.25),transparent);
}
@keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.bk-card-header{display:flex;align-items:center;gap:14px;margin-bottom:24px;}
.bk-card-icon{
  width:48px;height:48px;border-radius:14px;flex-shrink:0;
  background:linear-gradient(135deg,rgba(167,139,250,.18),rgba(125,211,252,.12));
  border:1px solid rgba(167,139,250,.25);
  display:flex;align-items:center;justify-content:center;font-size:1.3rem;
}
.bk-card-title{font-weight:700;font-size:1rem;margin-bottom:3px;}
.bk-card-sub{font-size:.78rem;color:var(--t2);}

/* ── Session type grid ── */
.bk-type-grid{
  display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;
  margin-bottom:24px;
}
.bk-type-card{
  background:rgba(255,255,255,.035);
  border:1.5px solid var(--border);border-radius:16px;
  padding:18px 16px;text-align:left;cursor:pointer;
  transition:all .25s cubic-bezier(.25,.46,.45,.94);
  position:relative;overflow:hidden;
}
.bk-type-card:hover{
  background:rgba(167,139,250,.07);
  border-color:rgba(167,139,250,.35);
  transform:translateY(-2px);
  box-shadow:0 10px 30px rgba(0,0,0,.18);
}
.bk-type-card.on{
  background:linear-gradient(135deg,rgba(124,58,237,.14),rgba(2,132,199,.09));
  border-color:rgba(167,139,250,.55);
  box-shadow:0 0 0 3px rgba(167,139,250,.1),0 12px 32px rgba(124,58,237,.2);
  transform:translateY(-2px);
}
.bk-type-icon{font-size:1.8rem;margin-bottom:10px;display:block;}
.bk-type-label{font-size:.88rem;font-weight:700;margin-bottom:4px;color:var(--t1);}
.bk-type-desc{font-size:.72rem;color:var(--t2);line-height:1.4;}
.bk-type-check{
  position:absolute;top:12px;right:12px;
  width:22px;height:22px;border-radius:50%;
  background:linear-gradient(135deg,#7c3aed,#0284c7);
  color:#fff;font-size:.7rem;font-weight:700;
  display:flex;align-items:center;justify-content:center;
  animation:popIn .2s cubic-bezier(.34,1.56,.64,1);
}
@keyframes popIn{from{transform:scale(0)}to{transform:scale(1)}}

/* ── Field groups ── */
.bk-field-group{margin-bottom:22px;}
.bk-field-label{
  display:flex;align-items:center;gap:7px;
  font-size:.72rem;color:var(--t2);font-weight:700;
  letter-spacing:.04em;text-transform:uppercase;
  margin-bottom:10px;
}
.bk-label-icon{font-size:.95rem;}
.bk-char-count{margin-left:auto;color:var(--t3);font-size:.68rem;font-weight:400;text-transform:none;letter-spacing:0;}

/* ── Date input ── */
.bk-input-wrap{
  position:relative;border-radius:16px;overflow:hidden;
  transition:all .3s;
}
.bk-date-input{
  width:100%;
  background:linear-gradient(135deg,rgba(167,139,250,.06),rgba(125,211,252,.04));
  border:1.5px solid rgba(255,255,255,.1);
  border-radius:16px;
  padding:16px 20px;
  color:var(--t1);
  font-family:inherit;font-size:.92rem;
  outline:none;
  transition:all .3s cubic-bezier(.25,.46,.45,.94);
  cursor:pointer;
  -webkit-appearance:none;
  appearance:none;
}
.bk-date-input:hover{
  background:linear-gradient(135deg,rgba(167,139,250,.1),rgba(125,211,252,.07));
  border-color:rgba(167,139,250,.3);
}
.bk-date-input:focus{
  background:linear-gradient(135deg,rgba(167,139,250,.12),rgba(125,211,252,.08));
  border-color:rgba(167,139,250,.55);
  box-shadow:0 0 0 4px rgba(167,139,250,.1),0 8px 24px rgba(124,58,237,.15);
}
.bk-input-wrap.has-value .bk-date-input{
  border-color:rgba(74,222,128,.35);
  background:linear-gradient(135deg,rgba(74,222,128,.06),rgba(16,185,129,.04));
}
.bk-input-glow{
  position:absolute;inset:0;border-radius:16px;pointer-events:none;
  background:radial-gradient(ellipse at 50% 0%,rgba(167,139,250,.08),transparent 70%);
  opacity:0;transition:opacity .3s;
}
.bk-date-input:focus ~ .bk-input-glow{opacity:1;}
/* Placeholder / empty state color */
.bk-date-input:not([value]):not(:focus),.bk-date-input[value=""]{color:var(--t3);}
.bk-field-hint{
  margin-top:8px;font-size:.75rem;color:var(--sage2);
  padding:6px 12px;background:rgba(74,222,128,.07);
  border:1px solid rgba(74,222,128,.18);border-radius:8px;
  display:inline-block;animation:fadeIn .25s ease;
}
@keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}

/* ── Time chips ── */
.bk-time-grid{
  display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;
}
.bk-time-chip{
  position:relative;
  background:linear-gradient(135deg,rgba(255,255,255,.04),rgba(255,255,255,.02));
  border:1.5px solid rgba(255,255,255,.09);
  border-radius:14px;padding:12px 8px;
  font-size:.82rem;font-weight:500;color:var(--t2);
  cursor:pointer;transition:all .22s cubic-bezier(.25,.46,.45,.94);
  display:flex;align-items:center;justify-content:center;gap:5px;
}
.bk-time-chip:hover{
  background:linear-gradient(135deg,rgba(167,139,250,.1),rgba(125,211,252,.06));
  border-color:rgba(167,139,250,.3);color:var(--t1);
  transform:translateY(-1px);
}
.bk-time-chip.on{
  background:linear-gradient(135deg,rgba(124,58,237,.25),rgba(2,132,199,.18));
  border-color:rgba(167,139,250,.6);color:#fff;
  box-shadow:0 0 0 3px rgba(167,139,250,.1),0 6px 18px rgba(124,58,237,.22);
  transform:translateY(-1px);font-weight:700;
}
.bk-chip-dot{
  width:6px;height:6px;border-radius:50%;
  background:var(--lav);box-shadow:0 0 6px var(--lav);flex-shrink:0;
  animation:popIn .2s ease;
}

/* ── Summary strip ── */
.bk-summary-strip{
  display:flex;align-items:center;gap:0;
  background:linear-gradient(135deg,rgba(167,139,250,.07),rgba(125,211,252,.05));
  border:1px solid rgba(167,139,250,.2);border-radius:14px;
  padding:12px 16px;margin-bottom:20px;flex-wrap:wrap;gap:6px;
}
.bk-sum-item{display:flex;align-items:center;gap:6px;font-size:.78rem;color:var(--t2);}
.bk-sum-divider{width:1px;height:14px;background:var(--border);margin:0 12px;flex-shrink:0;}
@media(max-width:500px){.bk-sum-divider{display:none;}.bk-summary-strip{flex-direction:column;align-items:flex-start;}}

/* ── Textarea ── */
.bk-textarea-wrap{position:relative;border-radius:16px;overflow:hidden;}
.bk-textarea{
  width:100%;
  background:linear-gradient(135deg,rgba(167,139,250,.06),rgba(125,211,252,.04));
  border:1.5px solid rgba(255,255,255,.1);border-radius:16px;
  padding:16px 20px;color:var(--t1);
  font-family:inherit;font-size:.9rem;line-height:1.65;
  outline:none;resize:vertical;min-height:130px;
  transition:all .3s cubic-bezier(.25,.46,.45,.94);
}
.bk-textarea::placeholder{color:var(--t3);font-style:italic;}
.bk-textarea:hover{
  background:linear-gradient(135deg,rgba(167,139,250,.1),rgba(125,211,252,.07));
  border-color:rgba(167,139,250,.3);
}
.bk-textarea:focus{
  background:linear-gradient(135deg,rgba(167,139,250,.1),rgba(125,211,252,.07));
  border-color:rgba(167,139,250,.55);
  box-shadow:0 0 0 4px rgba(167,139,250,.1),0 8px 28px rgba(124,58,237,.14);
}
.bk-textarea-wrap.has-value .bk-textarea{border-color:rgba(167,139,250,.3);}
.bk-textarea-glow{
  position:absolute;bottom:0;left:0;right:0;height:40px;
  background:linear-gradient(transparent,rgba(167,139,250,.04));
  pointer-events:none;border-radius:0 0 16px 16px;
}

/* ── Counsellor preview ── */
.bk-counsellor-preview{
  display:flex;align-items:center;gap:12px;
  background:linear-gradient(135deg,rgba(125,211,252,.06),rgba(167,139,250,.04));
  border:1px solid rgba(125,211,252,.18);border-radius:14px;
  padding:14px 16px;margin-bottom:22px;
}
.bk-cp-avatar{
  width:42px;height:42px;border-radius:13px;flex-shrink:0;
  background:rgba(125,211,252,.12);
  display:flex;align-items:center;justify-content:center;font-size:1.2rem;
  border:1px solid rgba(125,211,252,.2);
}
.bk-cp-info{flex:1;min-width:0;}
.bk-cp-name{font-size:.85rem;font-weight:700;margin-bottom:2px;}
.bk-cp-detail{font-size:.7rem;color:var(--t2);}
.bk-cp-badge{display:flex;align-items:center;gap:5px;font-size:.72rem;color:var(--sage2);flex-shrink:0;}

/* ── Actions ── */
.bk-actions{display:flex;gap:10px;flex-wrap:wrap;}
.bk-btn-primary{
  display:inline-flex;align-items:center;gap:8px;
  background:linear-gradient(135deg,#7c3aed,#0284c7);
  color:#fff;border:none;padding:14px 26px;border-radius:14px;
  font-size:.9rem;font-weight:700;cursor:pointer;
  transition:all .25s cubic-bezier(.25,.46,.45,.94);
  box-shadow:0 6px 24px rgba(124,58,237,.3);
  position:relative;overflow:hidden;
}
.bk-btn-primary::before{
  content:'';position:absolute;inset:0;
  background:linear-gradient(135deg,rgba(255,255,255,.12),transparent);
  border-radius:14px;
}
.bk-btn-primary:hover:not(:disabled){
  transform:translateY(-2px);
  box-shadow:0 10px 32px rgba(124,58,237,.45);
  filter:brightness(1.08);
}
.bk-btn-primary:active:not(:disabled){transform:translateY(0);}
.bk-btn-primary:disabled{opacity:.45;cursor:not-allowed;box-shadow:none;}
.bk-submit{flex:1;justify-content:center;}
.bk-submit-arrow{transition:transform .2s;}
.bk-btn-primary:hover:not(:disabled) .bk-submit-arrow{transform:translateX(4px);}
.bk-btn-ghost{
  display:inline-flex;align-items:center;
  background:rgba(255,255,255,.04);
  border:1.5px solid rgba(255,255,255,.1);color:var(--t2);
  padding:14px 22px;border-radius:14px;font-size:.9rem;
  cursor:pointer;transition:all .22s;
}
.bk-btn-ghost:hover{background:rgba(255,255,255,.08);color:var(--t1);border-color:rgba(255,255,255,.2);}

/* ── Success card ── */
.bk-success-card{
  background:var(--card);border:1px solid var(--border);
  border-radius:26px;padding:44px 36px;text-align:center;
  max-width:420px;width:100%;position:relative;overflow:hidden;
  animation:slideUp .4s cubic-bezier(.25,.46,.45,.94);
}
.bk-success-rings{position:absolute;inset:0;pointer-events:none;}
.bk-ring{
  position:absolute;border-radius:50%;border:1px solid rgba(74,222,128,.12);
  top:50%;left:50%;transform:translate(-50%,-50%);
}
.bk-ring.r1{width:200px;height:200px;animation:pulseRing 3s ease-in-out infinite;}
.bk-ring.r2{width:300px;height:300px;animation:pulseRing 3s ease-in-out infinite .6s;}
.bk-ring.r3{width:420px;height:420px;animation:pulseRing 3s ease-in-out infinite 1.2s;}
@keyframes pulseRing{0%,100%{opacity:.4;transform:translate(-50%,-50%) scale(1)}50%{opacity:.15;transform:translate(-50%,-50%) scale(1.06)}}
.bk-success-check{
  width:72px;height:72px;border-radius:22px;
  background:linear-gradient(135deg,rgba(74,222,128,.25),rgba(16,185,129,.15));
  border:1px solid rgba(74,222,128,.4);
  display:flex;align-items:center;justify-content:center;
  font-size:1.8rem;color:#4ade80;font-weight:700;
  margin:0 auto 20px;position:relative;z-index:1;
  box-shadow:0 0 0 6px rgba(74,222,128,.08),0 12px 32px rgba(74,222,128,.2);
}
.bk-success-title{font-family:'Fraunces',serif;font-size:1.8rem;font-weight:300;margin-bottom:8px;position:relative;z-index:1;}
.bk-success-sub{color:var(--t2);font-size:.88rem;margin-bottom:24px;position:relative;z-index:1;}
.bk-token-box{
  background:linear-gradient(135deg,rgba(167,139,250,.09),rgba(125,211,252,.06));
  border:1px solid rgba(167,139,250,.25);border-radius:16px;
  padding:18px;margin-bottom:18px;position:relative;z-index:1;
}
.bk-token-lbl{font-size:.65rem;color:var(--t3);text-transform:uppercase;letter-spacing:.12em;margin-bottom:8px;}
.bk-token-id{
  font-family:'Courier New',monospace;font-size:1.4rem;
  color:var(--lav);letter-spacing:.2em;font-weight:700;
  margin-bottom:6px;
}
.bk-token-hint{font-size:.7rem;color:var(--t3);}
.bk-success-meta{
  display:flex;gap:10px;justify-content:center;flex-wrap:wrap;
  margin-bottom:24px;position:relative;z-index:1;
}
.bk-meta-pill{
  display:flex;align-items:center;gap:6px;
  background:rgba(255,255,255,.05);border:1px solid var(--border);
  padding:7px 14px;border-radius:100px;font-size:.8rem;color:var(--t2);
}
`;

/* ══════════════════ STYLES ══════════════════ */
const landingStyles = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,400;1,300;1,400&family=DM+Sans:wght@300;400;500;700&display=swap');

*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}

.landing{
  font-family:'DM Sans',sans-serif;
  --lav:#c4b5fd;--lav2:#a78bfa;--sky2:#7dd3fc;--sage2:#86efac;
  --peach:#fed7aa;--rose:#fda4af;
  min-height:100vh;
  overflow:hidden;
}
.landing.dark{
  --bg:#080b14;--bg2:#0d1120;--t1:rgba(255,255,255,.95);--t2:rgba(255,255,255,.55);--t3:rgba(255,255,255,.28);
  --card:rgba(255,255,255,.055);--glass:rgba(255,255,255,.08);--border:rgba(255,255,255,.09);
  background:var(--bg);color:var(--t1);
}
.landing.light{
  --bg:#f8f9ff;--bg2:#f0f4ff;--t1:rgba(10,10,30,.9);--t2:rgba(10,10,30,.55);--t3:rgba(10,10,30,.3);
  --card:rgba(255,255,255,.8);--glass:rgba(255,255,255,.6);--border:rgba(0,0,50,.1);
  background:var(--bg);color:var(--t1);
}

/* NAV */
.land-nav{
  position:fixed;top:0;left:0;right:0;z-index:200;
  display:flex;align-items:center;gap:24px;padding:16px 40px;
  transition:all .3s;
}
.land-nav.scrolled{
  background:rgba(8,11,20,.85);
  backdrop-filter:blur(24px);
  border-bottom:1px solid var(--border);
  padding:12px 40px;
}
.land-logo{
  font-family:'Fraunces',serif;font-size:1.3rem;font-weight:300;
  background:linear-gradient(135deg,var(--lav),var(--sky2));
  -webkit-background-clip:text;background-clip:text;color:transparent;
  margin-right:auto;
}
.land-logo em{font-style:italic;}
.land-logo span{opacity:.7;}
.land-nav-links{display:flex;gap:28px;}
.land-nav-links a{color:var(--t2);text-decoration:none;font-size:.88rem;transition:color .2s;}
.land-nav-links a:hover{color:var(--t1);}
.land-nav-actions{display:flex;align-items:center;gap:10px;}
.land-login-btn{
  background:var(--card);border:1px solid var(--border);
  color:var(--t2);padding:8px 18px;border-radius:100px;font-size:.82rem;
  cursor:pointer;transition:all .2s;
}
.land-login-btn:hover{color:var(--t1);border-color:var(--border);}
.land-cta-btn{
  background:linear-gradient(135deg,rgba(167,139,250,.36),rgba(125,211,252,.26));
  border:1px solid rgba(167,139,250,.4);color:#fff;
  padding:8px 18px;border-radius:100px;font-size:.82rem;
  cursor:pointer;transition:all .2s;font-weight:600;
}
.land-cta-btn:hover{transform:translateY(-1px);filter:brightness(1.1);}
.land-hamburger{display:none;background:var(--card);border:1px solid var(--border);color:var(--t1);padding:8px 16px;border-radius:100px;cursor:pointer;font-size:.82rem;}
@media(max-width:768px){
  .land-nav{padding:14px 20px;}
  .land-nav-links,.land-nav-actions{display:none;}
  .land-hamburger{display:block;}
}

/* SCROLL CONTAINER */
.land-scroll{
  height:100vh;overflow-y:auto;scroll-behavior:smooth;
  scroll-snap-type:y mandatory;
}
.land-scroll::-webkit-scrollbar{width:3px;}
.land-scroll::-webkit-scrollbar-thumb{background:rgba(167,139,250,.2);border-radius:2px;}

/* HERO */
.hero-section{
  min-height:100vh;display:flex;align-items:center;justify-content:center;
  position:relative;overflow:hidden;padding:80px 40px 40px;
  scroll-snap-align:start;
}
/* Richer mesh background */
.hero-section::before{
  content:'';position:absolute;inset:0;
  background:
    radial-gradient(ellipse 80% 60% at 20% 40%,rgba(124,58,237,.18) 0%,transparent 60%),
    radial-gradient(ellipse 60% 80% at 80% 60%,rgba(2,132,199,.14) 0%,transparent 60%),
    radial-gradient(ellipse 50% 50% at 50% 100%,rgba(22,163,74,.1) 0%,transparent 60%);
  pointer-events:none;
}
.hero-section::after{
  content:'';position:absolute;inset:0;
  background-image:radial-gradient(rgba(167,139,250,.06) 1px,transparent 1px);
  background-size:32px 32px;pointer-events:none;
}
.hero-blobs{position:absolute;inset:0;pointer-events:none;}
.blob{position:absolute;border-radius:50%;filter:blur(90px);}
.blob.b1{width:560px;height:560px;background:radial-gradient(circle,rgba(124,58,237,.28),transparent);top:-160px;left:-140px;animation:blobFloat 22s linear infinite;}
.blob.b2{width:440px;height:440px;background:radial-gradient(circle,rgba(2,132,199,.22),transparent);bottom:-100px;right:-100px;animation:blobFloat 26s linear infinite reverse;animation-delay:-9s;}
.blob.b3{width:380px;height:380px;background:radial-gradient(circle,rgba(22,163,74,.14),transparent);top:35%;left:45%;animation:blobFloat 19s linear infinite;animation-delay:-5s;}
@keyframes blobFloat{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(28px,-36px) scale(1.04)}66%{transform:translate(-22px,22px) scale(.97)}}

.particle{
  position:absolute;border-radius:50%;
  background:rgba(196,181,253,.5);top:var(--x);left:calc(var(--i) * 5.8%);
  animation:particleFloat var(--d) ease-in-out infinite;animation-delay:var(--delay);
}
.particle:nth-child(odd){width:3px;height:3px;}
.particle:nth-child(even){width:2px;height:2px;background:rgba(125,211,252,.45);}
@keyframes particleFloat{0%,100%{opacity:0;transform:translateY(0) scale(0)}50%{opacity:1;transform:translateY(-70px) scale(1)}}

.hero-content{max-width:560px;position:relative;z-index:2;}
.hero-badge{
  display:inline-flex;align-items:center;gap:7px;font-size:.78rem;color:var(--lav);
  background:linear-gradient(135deg,rgba(167,139,250,.12),rgba(125,211,252,.07));
  border:1px solid rgba(167,139,250,.3);
  padding:7px 16px;border-radius:100px;margin-bottom:22px;
  box-shadow:0 4px 16px rgba(167,139,250,.1);
}
.hero-title{
  font-family:'Fraunces',serif;font-size:clamp(2.6rem,5.5vw,4rem);
  font-weight:300;line-height:1.1;margin-bottom:18px;
}
.hero-title em{
  font-style:italic;
  background:linear-gradient(135deg,var(--lav) 0%,#38bdf8 50%,var(--sage2) 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  background-size:200%;animation:gradShift 5s ease-in-out infinite;
}
@keyframes gradShift{0%,100%{background-position:0%}50%{background-position:100%}}
.hero-sub{color:var(--t2);font-size:1rem;line-height:1.7;margin-bottom:28px;max-width:460px;}
.hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:22px;}
.hero-btn-primary{
  background:linear-gradient(135deg,#7c3aed,#0284c7);
  color:#fff;border:none;padding:15px 28px;border-radius:14px;
  font-size:.95rem;font-weight:700;cursor:pointer;
  display:flex;align-items:center;gap:8px;
  transition:all .28s cubic-bezier(.25,.46,.45,.94);
  box-shadow:0 8px 30px rgba(124,58,237,.4),inset 0 1px 0 rgba(255,255,255,.15);
  position:relative;overflow:hidden;
}
.hero-btn-primary::after{
  content:'';position:absolute;inset:0;
  background:linear-gradient(135deg,rgba(255,255,255,.1),transparent 60%);
  border-radius:14px;
}
.hero-btn-primary:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 16px 44px rgba(124,58,237,.55);}
.hero-btn-primary.large{font-size:1rem;padding:16px 32px;}
.hero-btn-icon{font-size:1rem;}
.btn-arrow{transition:transform .2s;font-size:1rem;}
.hero-btn-primary:hover .btn-arrow{transform:translateX(5px);}
.hero-btn-ghost{
  background:rgba(255,255,255,.07);
  border:1.5px solid rgba(255,255,255,.18);
  color:var(--t1);padding:15px 28px;border-radius:14px;
  font-size:.95rem;cursor:pointer;transition:all .28s;
  display:flex;align-items:center;gap:8px;
  backdrop-filter:blur(8px);
}
.hero-btn-ghost:hover{background:rgba(255,255,255,.12);border-color:rgba(167,139,250,.45);transform:translateY(-2px);}
.hero-btn-ghost.large{font-size:1rem;padding:16px 32px;}

/* TRUST ROW */
.hero-trust-row{
  display:flex;align-items:center;gap:6px;flex-wrap:wrap;
  margin-bottom:28px;
}
.hero-trust-item{
  font-size:.76rem;color:var(--t2);
  padding:5px 12px;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.09);border-radius:100px;
}
.hero-trust-sep{color:var(--t3);font-size:.8rem;}

.hero-stats{display:flex;gap:32px;flex-wrap:wrap;}
.hero-stat{text-align:center;}
.hs-val{font-family:'Fraunces',serif;font-size:1.7rem;font-weight:300;color:var(--lav);line-height:1;}
.hs-lbl{font-size:.7rem;color:var(--t3);margin-top:3px;}

.hero-visual{
  position:absolute;right:4%;top:50%;transform:translateY(-50%);
  max-width:340px;width:100%;
}
@media(max-width:960px){.hero-visual{display:none;}}

.hero-card-float{
  background:rgba(255,255,255,.07);
  border:1px solid rgba(255,255,255,.14);
  border-radius:24px;padding:22px;
  backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
  box-shadow:
    0 32px 80px rgba(0,0,0,.45),
    0 0 0 1px rgba(255,255,255,.06) inset,
    0 8px 32px rgba(124,58,237,.2);
  animation:floatCard 7s ease-in-out infinite;
  position:relative;
}
.hero-card-float::before{
  content:'';position:absolute;inset:-1px;border-radius:25px;
  background:linear-gradient(135deg,rgba(167,139,250,.2),transparent 50%,rgba(125,211,252,.1));
  z-index:-1;pointer-events:none;
}
@keyframes floatCard{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-14px) rotate(.5deg)}}
.hcf-header{display:flex;align-items:center;gap:12px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,.08);}
.hcf-avatar{
  width:40px;height:40px;border-radius:12px;
  background:linear-gradient(135deg,rgba(167,139,250,.25),rgba(125,211,252,.15));
  border:1px solid rgba(167,139,250,.25);
  display:flex;align-items:center;justify-content:center;font-size:1.15rem;
}
.hcf-name{font-size:.88rem;font-weight:700;color:var(--lav);margin-bottom:2px;}
.hcf-status{display:flex;align-items:center;gap:5px;font-size:.7rem;color:var(--t2);}
.hcf-msg{border-radius:14px;padding:10px 14px;margin-bottom:8px;font-size:.8rem;line-height:1.5;max-width:88%;}
.hcf-msg.ai{
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);
  color:var(--t1);border-bottom-left-radius:4px;
}
.hcf-msg.user{
  background:linear-gradient(135deg,rgba(124,58,237,.45),rgba(2,132,199,.35));
  color:#fff;margin-left:auto;border-bottom-right-radius:4px;
  box-shadow:0 4px 12px rgba(124,58,237,.2);
}
.hcf-typing{display:flex;gap:4px;padding:10px 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);border-radius:14px;border-bottom-left-radius:4px;width:fit-content;margin-top:4px;}
.hcf-typing span{width:7px;height:7px;border-radius:50%;background:rgba(196,181,253,.55);animation:typAnim 1.2s infinite;}
.hcf-typing span:nth-child(2){animation-delay:.2s;}
.hcf-typing span:nth-child(3){animation-delay:.4s;}
@keyframes typAnim{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-7px);opacity:1}}

/* Side label badges on hero card */
.hero-card-badge{
  position:absolute;
  display:flex;align-items:center;gap:6px;
  background:rgba(13,17,32,.9);border:1px solid rgba(255,255,255,.1);
  border-radius:100px;padding:6px 12px;font-size:.72rem;
  backdrop-filter:blur(10px);white-space:nowrap;
  box-shadow:0 8px 24px rgba(0,0,0,.3);
}
.hero-card-badge.left{left:-60px;top:30%;}
.hero-card-badge.bottom{right:-20px;bottom:-20px;}

.scroll-hint{
  position:absolute;bottom:32px;left:50%;transform:translateX(-50%);
  display:flex;flex-direction:column;align-items:center;gap:5px;
  animation:scrollBounce 2.5s ease-in-out infinite;color:var(--t3);font-size:.7rem;
  z-index:2;
}
.scroll-arrow{font-size:1.1rem;opacity:.6;}
.scroll-text{letter-spacing:.08em;text-transform:uppercase;font-size:.6rem;}
@keyframes scrollBounce{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(9px)}}

/* SECTIONS */
.features-section,.how-section,.testimonials-section,.cta-section{
  padding:100px 40px;scroll-snap-align:start;position:relative;
}
.section-inner{max-width:1100px;margin:0 auto;}
.section-label{font-size:.78rem;color:var(--lav);letter-spacing:.12em;text-transform:uppercase;margin-bottom:12px;}
.section-title{font-family:'Fraunces',serif;font-size:clamp(1.8rem,4vw,3rem);font-weight:300;margin-bottom:48px;line-height:1.2;}
.section-title em{font-style:italic;background:linear-gradient(135deg,var(--lav),var(--sky2));-webkit-background-clip:text;background-clip:text;color:transparent;}
@media(max-width:768px){.features-section,.how-section,.testimonials-section,.cta-section{padding:70px 20px;}}

/* FEATURES GRID */
.features-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:18px;}
.feat-card{
  background:linear-gradient(145deg,rgba(255,255,255,.06),rgba(255,255,255,.03));
  border:1px solid rgba(255,255,255,.08);
  border-radius:22px;padding:30px;position:relative;overflow:hidden;
  transition:all .32s cubic-bezier(.25,.46,.45,.94);cursor:default;
}
.feat-card::before{
  content:'';position:absolute;top:0;left:0;right:0;height:1px;
  background:linear-gradient(90deg,transparent,var(--accent),transparent);
  opacity:.5;
}
.feat-card:hover{
  transform:translateY(-5px);
  border-color:var(--accent);
  box-shadow:0 20px 50px rgba(0,0,0,.28),0 0 0 1px rgba(255,255,255,.05) inset;
  background:linear-gradient(145deg,rgba(255,255,255,.08),rgba(255,255,255,.04));
}
.feat-icon{
  width:52px;height:52px;border-radius:16px;
  display:flex;align-items:center;justify-content:center;font-size:1.5rem;
  margin-bottom:18px;transition:transform .3s;
  box-shadow:0 4px 16px rgba(0,0,0,.15);
}
.feat-card:hover .feat-icon{transform:scale(1.12) rotate(-3deg);}
.feat-title{font-weight:700;margin-bottom:9px;font-size:1rem;color:var(--t1);}
.feat-desc{color:var(--t2);font-size:.84rem;line-height:1.65;}
.feat-glow{
  position:absolute;top:-50px;right:-50px;width:150px;height:150px;
  border-radius:50%;background:var(--accent);
  opacity:0;filter:blur(45px);transition:opacity .35s;
}
.feat-card:hover .feat-glow{opacity:.1;}

/* STEPS */
.steps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:24px;}
.step-card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:28px;position:relative;}
.step-num{font-family:'Fraunces',serif;font-size:2.8rem;font-weight:300;color:var(--lav);opacity:.6;margin-bottom:12px;}
.step-title{font-weight:700;margin-bottom:8px;}
.step-desc{color:var(--t2);font-size:.85rem;line-height:1.6;}

/* TESTIMONIALS */
.testi-container{position:relative;height:220px;overflow:hidden;margin-bottom:24px;}
.testi-card{
  position:absolute;inset:0;
  background:var(--card);border:1px solid var(--border);border-radius:20px;padding:28px;
  display:flex;flex-direction:column;justify-content:center;
  transition:all .6s cubic-bezier(.25,.46,.45,.94);
  opacity:0;transform:translateX(60px);
}
.testi-card.active{opacity:1;transform:translateX(0);}
.testi-card.prev{opacity:0;transform:translateX(-60px);}
.testi-card.next{opacity:0;transform:translateX(60px);}
.testi-avatar{font-size:2rem;margin-bottom:10px;}
.testi-text{color:var(--t1);font-size:.92rem;line-height:1.65;margin-bottom:12px;font-style:italic;}
.testi-name{font-weight:700;font-size:.88rem;color:var(--lav);}
.testi-role{color:var(--t2);font-size:.75rem;}
.testi-dots{display:flex;gap:8px;justify-content:center;}
.testi-dot{width:8px;height:8px;border-radius:50%;background:var(--border);border:none;cursor:pointer;transition:all .3s;}
.testi-dot.on{background:var(--lav);transform:scale(1.3);}

/* CTA */
.cta-section{background:var(--bg2);overflow:hidden;position:relative;}
.cta-blob{
  position:absolute;inset:0;
  background:
    radial-gradient(circle at 30% 50%,rgba(124,58,237,.14),transparent 60%),
    radial-gradient(circle at 70% 50%,rgba(2,132,199,.1),transparent 60%);
  pointer-events:none;
}
.cta-inner{text-align:center;position:relative;z-index:1;}
.cta-title{
  font-family:'Fraunces',serif;font-size:clamp(2rem,5vw,3.4rem);font-weight:300;margin-bottom:14px;
  background:linear-gradient(135deg,var(--t1),var(--lav));
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
.cta-sub{color:var(--t2);font-size:1rem;margin-bottom:36px;max-width:440px;margin-left:auto;margin-right:auto;}
.cta-actions{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;}

/* FOOTER */
.land-footer{padding:32px 40px;border-top:1px solid var(--border);display:flex;flex-direction:column;align-items:center;gap:8px;scroll-snap-align:start;}
.footer-logo{font-size:1.1rem;}
.footer-copy{color:var(--t3);font-size:.78rem;}

/* AUTH MODAL */
.auth-overlay{
  position:fixed;inset:0;z-index:500;
  background:rgba(0,0,0,.6);backdrop-filter:blur(8px);
  display:flex;align-items:center;justify-content:center;padding:20px;
  animation:fadeIn .2s ease;
}
@keyframes fadeIn{from{opacity:0}}
.auth-modal{
  width:min(480px,100%);
  background:rgba(13,17,32,.95);
  border:1px solid rgba(255,255,255,.1);border-radius:24px;padding:36px;
  position:relative;overflow:hidden;
  box-shadow:0 30px 80px rgba(0,0,0,.6);
  animation:slideUp .3s cubic-bezier(.25,.46,.45,.94);
}
@keyframes slideUp{from{transform:translateY(30px);opacity:0}}
.auth-close{
  position:absolute;top:16px;right:16px;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);
  color:rgba(255,255,255,.5);width:32px;height:32px;border-radius:50%;
  cursor:pointer;font-size:.85rem;display:flex;align-items:center;justify-content:center;
  transition:all .2s;
}
.auth-close:hover{background:rgba(255,255,255,.12);color:#fff;}
.auth-logo{
  font-family:'Fraunces',serif;font-size:1.5rem;font-weight:300;margin-bottom:4px;
  background:linear-gradient(135deg,var(--lav),var(--sky2));
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
.auth-logo em{font-style:italic;}
.auth-logo span{opacity:.7;}
.auth-tagline{color:rgba(255,255,255,.4);font-size:.82rem;margin-bottom:20px;}
.auth-tabs{display:flex;gap:6px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:4px;margin-bottom:18px;}
.auth-tab{flex:1;border:none;background:transparent;color:rgba(255,255,255,.45);padding:10px;border-radius:11px;cursor:pointer;font-size:.85rem;font-weight:600;transition:all .2s;}
.auth-tab.on{background:linear-gradient(135deg,rgba(167,139,250,.28),rgba(125,211,252,.18));color:#fff;}
.auth-fields{display:flex;flex-direction:column;gap:14px;}
.auth-fields-login,.auth-fields-signup{animation:authFade .24s ease;}
@keyframes authFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.auth-field{display:flex;flex-direction:column;gap:6px;}
.auth-lbl{font-size:.73rem;color:rgba(255,255,255,.55);font-weight:600;letter-spacing:.04em;}
.auth-input{
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);
  border-radius:12px;padding:12px 14px;color:rgba(255,255,255,.9);
  outline:none;font-family:'DM Sans',sans-serif;font-size:.9rem;width:100%;
  transition:border-color .2s;
}
.auth-input:focus{border-color:rgba(167,139,250,.45);}
.auth-submit{
  border:none;border-radius:100px;padding:14px;font-weight:700;font-size:.92rem;
  cursor:pointer;background:linear-gradient(135deg,#7c3aed,#0284c7);color:#fff;
  transition:all .25s;display:flex;align-items:center;justify-content:center;
  box-shadow:0 8px 24px rgba(124,58,237,.35);
}
.auth-submit:not(:disabled):hover{transform:translateY(-1px);box-shadow:0 12px 32px rgba(124,58,237,.5);}
.auth-submit:disabled{opacity:.5;cursor:not-allowed;}
.auth-submit.loading{cursor:wait;}
.auth-switch-row{
  margin-top:2px;display:flex;align-items:center;justify-content:center;gap:6px;
  font-size:.82rem;color:#fff;line-height:1.4;text-align:center;flex-wrap:wrap;
}
.auth-switch-link{
  border:none;background:transparent;color:var(--sky2);font-weight:700;cursor:pointer;
  padding:0 2px;text-decoration:underline;text-underline-offset:2px;
}
.auth-switch-link:hover{color:#93c5fd;}
.spinner{width:18px;height:18px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
.auth-orbs{position:absolute;inset:0;pointer-events:none;z-index:-1;}
.auth-orb{position:absolute;border-radius:50%;filter:blur(80px);}
.auth-orb.ao1{width:300px;height:300px;background:rgba(124,58,237,.2);top:-100px;right:-100px;}
.auth-orb.ao2{width:250px;height:250px;background:rgba(2,132,199,.15);bottom:-80px;left:-60px;}

.dot-g{width:6px;height:6px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px #4ade80;animation:blink 2s infinite;display:inline-block;}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
`;

const dashStyles = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,400;1,300;1,400&family=DM+Sans:wght@300;400;500;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}

/* ── Critical height chain ── */
html{height:100%;overflow:hidden;}
body{height:100%;overflow:hidden;}

.app-root{
  height:100vh;
  max-height:100vh;
  display:flex;
  flex-direction:column;
  font-family:'DM Sans',sans-serif;
  overflow:hidden;
}
.app-root.dark{
  --bg:#080b14;--bg2:#0d1120;--t1:rgba(255,255,255,.95);--t2:rgba(255,255,255,.55);--t3:rgba(255,255,255,.28);
  --card:rgba(255,255,255,.055);--glass:rgba(255,255,255,.08);--border:rgba(255,255,255,.1);
  --lav:#c4b5fd;--lav2:#a78bfa;--sky2:#7dd3fc;--sage2:#86efac;--peach:#fed7aa;--rose:#fda4af;
  background:var(--bg);color:var(--t1);
}
.app-root.light{
  --bg:#f0f4ff;--bg2:#e8eeff;--t1:rgba(10,10,30,.9);--t2:rgba(10,10,30,.55);--t3:rgba(10,10,30,.3);
  --card:rgba(255,255,255,.9);--glass:rgba(255,255,255,.7);--border:rgba(0,0,50,.1);
  --lav:#7c3aed;--lav2:#6d28d9;--sky2:#0284c7;--sage2:#16a34a;--peach:#d97706;--rose:#e11d48;
  background:var(--bg);color:var(--t1);
}

/* TOPBAR */
.dash-topbar{
  height:56px;border-bottom:1px solid var(--border);
  display:flex;align-items:center;gap:12px;padding:0 20px;
  flex-shrink:0;background:rgba(8,11,20,.85);backdrop-filter:blur(20px);
  position:relative;z-index:100;
}
.app-root.light .dash-topbar{background:rgba(240,244,255,.92);}
.dash-logo{
  font-family:'Fraunces',serif;font-size:1.15rem;font-weight:300;
  background:linear-gradient(135deg,var(--lav),var(--sky2));
  -webkit-background-clip:text;background-clip:text;color:transparent;
  flex-shrink:0;
}
.dash-logo em{font-style:italic;}
.dash-logo span{opacity:.7;}
.dash-topbar-center{flex:1;display:flex;justify-content:center;}
.dash-pill{
  display:flex;align-items:center;gap:7px;font-size:.72rem;
  color:var(--t2);background:var(--card);border:1px solid var(--border);
  padding:5px 14px;border-radius:100px;
}
.dash-top-actions{display:flex;align-items:center;gap:8px;}
.icon-btn{background:var(--card);border:1px solid var(--border);border-radius:100px;width:34px;height:34px;cursor:pointer;color:var(--t1);font-size:.9rem;display:flex;align-items:center;justify-content:center;transition:all .2s;}
.icon-btn:hover{background:var(--glass);}
.logout-btn{
  background:var(--card);border:1px solid var(--border);color:var(--t2);
  padding:6px 14px;border-radius:100px;font-size:.75rem;cursor:pointer;
  transition:all .2s;white-space:nowrap;
}
.logout-btn:hover{color:var(--t1);}
.hamburger{display:none;flex-direction:column;gap:4px;padding:6px;cursor:pointer;background:none;border:none;}
.hamburger span{width:20px;height:2px;background:var(--t2);border-radius:2px;transition:all .3s;display:block;}
@media(max-width:767px){
  .hamburger{display:flex;}
  .dash-topbar-center{display:none;}
  .dash-pill{display:none;}
}

/* SHELL — must fill remaining height after topbar */
.dash-shell{
  display:flex;
  flex:1 1 0;
  min-height:0;
  overflow:hidden;
}

/* SIDENAV */
.dash-sidenav{
  width:220px;border-right:1px solid var(--border);
  background:rgba(8,11,20,.75);backdrop-filter:blur(20px);
  display:flex;flex-direction:column;padding:14px 10px;gap:3px;
  flex-shrink:0;overflow-y:auto;transition:transform .3s;
}
.app-root.light .dash-sidenav{background:rgba(240,244,255,.85);}
.sn-role{font-size:.58rem;letter-spacing:.14em;color:var(--t3);text-transform:uppercase;padding:10px 10px 6px;}
.sn-item{
  display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:11px;
  color:var(--t2);font-size:.82rem;cursor:pointer;transition:all .2s;
  border:1px solid transparent;background:none;width:100%;text-align:left;
  position:relative;
}
.sn-item:hover{background:var(--glass);color:var(--t1);}
.sn-item.on{background:linear-gradient(135deg,rgba(167,139,250,.18),rgba(125,211,252,.1));border-color:rgba(167,139,250,.3);color:var(--lav);}
.sn-ico{width:28px;height:28px;border-radius:8px;background:var(--card);display:flex;align-items:center;justify-content:center;font-size:.9rem;flex-shrink:0;}
.sn-lbl{flex:1;}
.sn-badge{font-size:.6rem;padding:2px 6px;border-radius:100px;background:rgba(248,113,113,.18);color:#f87171;border:1px solid rgba(248,113,113,.28);}
@media(max-width:767px){
  .dash-sidenav{position:fixed;top:0;left:0;bottom:0;z-index:200;width:260px;transform:translateX(-100%);padding-top:68px;transition:transform .3s ease;}
  .dash-sidenav.open{transform:translateX(0);}
  .nav-overlay{position:fixed;inset:0;z-index:199;background:rgba(0,0,0,.5);}
}

/* MAIN — flex child that fills remaining width, must not overflow */
.dash-main{
  flex:1 1 0;
  min-width:0;
  min-height:0;
  overflow:hidden;
  display:flex;
  flex-direction:column;
}

/* Chat full-height wrapper */
.chat-fill{
  flex:1 1 0;
  min-height:0;
  display:flex;
  flex-direction:column;
  overflow:hidden;
}

/* PAGE WRAP — THE actual scroll container */
.page-wrap{
  flex:1 1 0;
  min-height:0;
  overflow-y:auto;
  overflow-x:hidden;
  padding:24px;
  display:flex;
  flex-direction:column;
  gap:20px;
  -webkit-overflow-scrolling:touch;
  overscroll-behavior-y:contain;
}
.page-wrap::-webkit-scrollbar{width:4px;}
.page-wrap::-webkit-scrollbar-thumb{background:rgba(167,139,250,.3);border-radius:4px;}
.page-wrap::-webkit-scrollbar-track{background:transparent;}
.page-wrap.center-content{align-items:center;justify-content:center;}
@media(max-width:600px){.page-wrap{padding:14px;}}

/* PAGE HERO */
.page-hero-bar{padding-bottom:8px;}
.page-eyebrow{font-size:.7rem;color:var(--lav);letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px;}
.page-title{font-family:'Fraunces',serif;font-size:clamp(1.6rem,4vw,2.4rem);font-weight:300;line-height:1.15;}
.page-title em{font-style:italic;background:linear-gradient(135deg,var(--lav),var(--sky2));-webkit-background-clip:text;background-clip:text;color:transparent;}
.page-sub{color:var(--t2);font-size:.88rem;margin-top:6px;line-height:1.55;}

/* CARDS */
.dash-card{background:var(--card);border:1px solid var(--border);border-radius:18px;padding:20px;transition:all .25s;}
.dash-card:hover{border-color:rgba(167,139,250,.22);}
.dc-label{font-size:.7rem;color:var(--t3);text-transform:uppercase;letter-spacing:.1em;margin-bottom:14px;font-weight:600;}
.dc-content{}
.dash-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;}

/* QUICK ACTIONS */
.quick-actions{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;}
.quick-card{
  background:var(--card);border:1px solid var(--border);border-radius:16px;padding:18px;
  cursor:pointer;transition:all .25s;text-align:left;position:relative;overflow:hidden;
}
.quick-card:hover{transform:translateY(-2px);border-color:var(--qc);box-shadow:0 12px 30px rgba(0,0,0,.2);}
.qc-ico{width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:1.15rem;margin-bottom:12px;}
.qc-label{font-weight:600;font-size:.88rem;margin-bottom:3px;}
.qc-sub{font-size:.72rem;color:var(--t2);}
.qc-arrow{position:absolute;bottom:16px;right:16px;color:var(--qc);font-size:1rem;opacity:0;transition:all .2s;transform:translateX(-6px);}
.quick-card:hover .qc-arrow{opacity:1;transform:translateX(0);}

/* KPI */
.kpi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;}
.kpi-card{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:18px;transition:all .25s;border-top:2px solid var(--kc);}
.kpi-card:hover{transform:translateY(-2px);}
.kpi-icon{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1rem;margin-bottom:10px;}
.kpi-val{font-family:'Fraunces',serif;font-size:1.8rem;font-weight:300;line-height:1;margin-bottom:4px;}
.kpi-label{font-size:.72rem;color:var(--t2);font-weight:500;}
.kpi-trend{font-size:.65rem;color:var(--t3);margin-top:4px;}

/* MOOD */
.mood-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;}
.mood-btn{
  background:var(--card);border:1px solid var(--border);border-radius:14px;
  padding:14px 10px;cursor:pointer;transition:all .25s;display:flex;flex-direction:column;align-items:center;gap:6px;
}
.mood-btn:hover{border-color:var(--mc);transform:translateY(-2px);}
.mood-btn.on{background:color-mix(in srgb, var(--mc) 12%, transparent);border-color:var(--mc);transform:scale(1.04);}
.mood-emoji{font-size:1.8rem;}
.mood-label{font-size:.72rem;color:var(--t2);}
.mood-quick-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
.mood-quick-btn{
  background:var(--card);border:1px solid var(--border);border-radius:10px;
  padding:10px 6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;
  font-size:.68rem;color:var(--t2);transition:all .2s;
}
.mood-quick-btn:hover{border-color:var(--mc);color:var(--t1);}
.mood-note{resize:vertical;width:100%;margin-top:10px;}
.mood-history-row{display:flex;align-items:center;gap:14px;padding:10px 0;border-bottom:1px solid var(--border);}

/* MOOD NOTE INPUT — vivid gradient glass */
.mood-note-input{
  width:100%;resize:vertical;
  background:linear-gradient(135deg,rgba(196,181,253,.12),rgba(125,211,252,.07));
  border:1.5px solid rgba(196,181,253,.3);
  border-radius:16px;padding:14px 16px;
  color:var(--t1);font-family:inherit;font-size:.88rem;line-height:1.6;
  outline:none;transition:all .3s cubic-bezier(.25,.46,.45,.94);
  min-height:90px;
  box-shadow:inset 0 2px 8px rgba(167,139,250,.07);
}
.mood-note-input::placeholder{
  color:rgba(196,181,253,.45);font-style:italic;
}
.mood-note-input:hover{
  border-color:rgba(196,181,253,.5);
  background:linear-gradient(135deg,rgba(196,181,253,.16),rgba(125,211,252,.1));
}
.mood-note-input:focus{
  border-color:rgba(196,181,253,.7);
  background:linear-gradient(135deg,rgba(196,181,253,.14),rgba(125,211,252,.09));
  box-shadow:0 0 0 4px rgba(196,181,253,.12),0 8px 24px rgba(124,58,237,.12);
}
.mood-history-row:last-child{border-bottom:none;}
.mhr-date{font-size:.72rem;color:var(--t3);flex-shrink:0;width:50px;}
.mhr-mood{font-size:.82rem;flex-shrink:0;width:100px;}
.mhr-note{font-size:.78rem;color:var(--t2);flex:1;}

/* CHAT */
.chat-page{
  flex:1 1 0;
  min-height:0;
  display:flex;flex-direction:column;
  overflow:hidden;
}
.chat-header{
  padding:16px 20px;border-bottom:1px solid var(--border);
  display:flex;align-items:center;gap:12px;background:var(--card);backdrop-filter:blur(12px);
  flex-shrink:0;
}
.chat-avatar{width:38px;height:38px;border-radius:11px;background:rgba(167,139,250,.15);display:flex;align-items:center;justify-content:center;font-size:1.1rem;}
.chat-name{font-weight:600;font-size:.9rem;color:var(--lav);}
.chat-status{display:flex;align-items:center;gap:5px;font-size:.7rem;color:var(--t2);}
.chat-msgs{flex:1 1 0;min-height:0;overflow-y:auto;padding:20px;display:flex;flex-direction:column;gap:12px;-webkit-overflow-scrolling:touch;}
.chat-msgs::-webkit-scrollbar{width:3px;}
.chat-msgs::-webkit-scrollbar-thumb{background:rgba(167,139,250,.2);border-radius:2px;}
.msg-wrap{display:flex;align-items:flex-end;gap:8px;}
.msg-wrap.user{flex-direction:row-reverse;}
.msg-avatar{width:28px;height:28px;border-radius:8px;background:rgba(167,139,250,.15);display:flex;align-items:center;justify-content:center;font-size:.85rem;flex-shrink:0;}
.msg-bubble{
  max-width:75%;border-radius:16px;padding:12px 16px;font-size:.85rem;line-height:1.55;
  animation:msgIn .25s cubic-bezier(.25,.46,.45,.94);
}
@keyframes msgIn{from{opacity:0;transform:translateY(8px)}}
.msg-bubble.ai{background:var(--card);border:1px solid var(--border);color:var(--t1);border-bottom-left-radius:4px;}
.msg-bubble.user{background:linear-gradient(135deg,rgba(124,58,237,.5),rgba(2,132,199,.4));color:#fff;border-bottom-right-radius:4px;}
.msg-time{font-size:.6rem;color:var(--t3);padding:0 4px;flex-shrink:0;}
.msg-wrap.user .msg-time{order:-1;}
.typing-bubble{padding:14px 16px;}
.typing-dot{width:7px;height:7px;border-radius:50%;background:rgba(196,181,253,.5);display:inline-block;margin:0 2px;animation:typAnim 1.2s infinite;}
.typing-dot:nth-child(2){animation-delay:.2s;}
.typing-dot:nth-child(3){animation-delay:.4s;}
@keyframes typAnim{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-6px);opacity:1}}
.chat-input-bar{
  padding:14px 16px;border-top:1px solid var(--border);
  display:flex;align-items:flex-end;gap:10px;background:var(--card);backdrop-filter:blur(12px);
  flex-shrink:0;
}
.chat-input{
  flex:1;background:var(--glass);border:1px solid var(--border);border-radius:14px;
  padding:12px 14px;color:var(--t1);font-family:'DM Sans',sans-serif;font-size:.88rem;
  outline:none;resize:none;max-height:120px;transition:border-color .2s;line-height:1.4;
}
.chat-input:focus{border-color:rgba(167,139,250,.4);}
.chat-input::placeholder{color:var(--t3);}
.chat-send{
  width:42px;height:42px;border-radius:12px;border:none;
  background:rgba(167,139,250,.12);border:1px solid rgba(167,139,250,.2);
  color:var(--lav);font-size:1.1rem;cursor:pointer;transition:all .2s;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
}
.chat-send.active{background:linear-gradient(135deg,#7c3aed,#0284c7);color:#fff;border-color:transparent;box-shadow:0 4px 16px rgba(124,58,237,.35);}
.chat-send:disabled{cursor:not-allowed;opacity:.5;}

/* TABS */
.tab-bar{display:flex;gap:6px;background:var(--card);border:1px solid var(--border);border-radius:14px;padding:4px;width:fit-content;flex-wrap:wrap;}
.tab-btn{border:none;background:transparent;color:var(--t2);padding:9px 18px;border-radius:11px;cursor:pointer;font-size:.82rem;font-weight:600;transition:all .2s;}
.tab-btn.on{background:linear-gradient(135deg,rgba(167,139,250,.22),rgba(125,211,252,.14));color:var(--t1);border:1px solid rgba(167,139,250,.28);}

/* RESOURCES */
.resources-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;}
.resource-card{background:var(--card);border:1px solid var(--border);border-radius:18px;overflow:hidden;transition:all .3s;cursor:pointer;}
.resource-card:hover{transform:translateY(-4px);border-color:rgba(167,139,250,.35);box-shadow:0 16px 40px rgba(0,0,0,.25);}
.rc-thumb{height:130px;display:flex;align-items:center;justify-content:center;position:relative;}
.rc-icon{font-size:2.8rem;position:relative;z-index:1;}
.rc-play{
  position:absolute;width:42px;height:42px;border-radius:50%;
  background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.35);
  display:flex;align-items:center;justify-content:center;font-size:.95rem;
  opacity:0;transform:scale(.8);transition:all .3s;backdrop-filter:blur(6px);
}
.resource-card:hover .rc-play{opacity:1;transform:scale(1);}
.rc-body{padding:14px 16px;}
.rc-title{font-size:.88rem;font-weight:600;margin-bottom:4px;}
.rc-sub{font-size:.72rem;color:var(--t2);}

/* BOOKING */
.booking-stepper{display:flex;gap:0;background:var(--card);border:1px solid var(--border);border-radius:14px;padding:4px;width:fit-content;flex-wrap:wrap;gap:4px;}
.step-pill{display:flex;align-items:center;gap:8px;padding:9px 18px;border-radius:11px;font-size:.82rem;color:var(--t3);transition:all .2s;}
.step-pill.active{background:linear-gradient(135deg,rgba(167,139,250,.22),rgba(125,211,252,.14));color:var(--t1);}
.step-pill.done{color:var(--sage2);}
.sp-num{width:22px;height:22px;border-radius:50%;background:var(--glass);display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;flex-shrink:0;}
.step-pill.active .sp-num{background:var(--lav);color:#fff;}
.step-pill.done .sp-num{background:var(--sage2);color:#000;}
.sp-lbl{font-size:.8rem;}
.time-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;}
.time-btn{background:var(--card);border:1px solid var(--border);border-radius:11px;padding:12px;font-size:.82rem;color:var(--t2);cursor:pointer;transition:all .2s;text-align:center;}
.time-btn:hover{border-color:rgba(167,139,250,.35);color:var(--t1);}
.time-btn.on{background:linear-gradient(135deg,rgba(167,139,250,.22),rgba(125,211,252,.14));border-color:rgba(167,139,250,.45);color:var(--lav);}
.booking-token{font-family:monospace;font-size:1.2rem;color:var(--lav);letter-spacing:.18em;background:rgba(167,139,250,.1);padding:10px 20px;border-radius:10px;margin:10px auto;}
.success-card{background:var(--card);border:1px solid var(--border);border-radius:22px;padding:40px;text-align:center;max-width:380px;}

/* REQUESTS */
.request-card{background:var(--card);border:1px solid var(--border);border-radius:18px;padding:20px;transition:all .25s;}
.request-card:hover{border-color:rgba(167,139,250,.22);}
.rq-header{display:flex;align-items:center;gap:12px;margin-bottom:12px;}
.rq-avatar{width:40px;height:40px;border-radius:12px;background:rgba(167,139,250,.12);display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;}
.rq-name{font-weight:600;font-size:.9rem;}
.rq-email{font-size:.72rem;color:var(--t2);}
.rq-msg{font-size:.85rem;color:var(--t2);line-height:1.5;margin-bottom:10px;padding:10px 14px;background:var(--glass);border-radius:10px;}
.rq-meta{font-size:.72rem;color:var(--t3);margin-bottom:12px;}
.rq-actions{display:flex;gap:8px;}
.req-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);}
.req-row:last-child{border:none;}
.req-avatar{width:32px;height:32px;border-radius:9px;background:rgba(167,139,250,.12);display:flex;align-items:center;justify-content:center;font-size:.9rem;flex-shrink:0;}
.req-name{font-size:.85rem;font-weight:600;margin-bottom:2px;}
.req-msg{font-size:.72rem;color:var(--t2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.session-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);}
.session-row:last-child{border:none;}
.sr-date{font-size:.72rem;color:var(--t3);flex-shrink:0;width:80px;font-family:monospace;}
.sr-name{flex:1;font-size:.85rem;}

/* ANALYTICS */
.bar-chart{display:flex;align-items:flex-end;gap:6px;height:120px;padding:0 4px;}
.bc-col{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;}
.bc-bar{width:100%;border-radius:4px 4px 0 0;background:linear-gradient(180deg,rgba(167,139,250,.85),rgba(167,139,250,.2));transition:all .3s;min-height:4px;}
.bc-lbl{font-size:.55rem;color:var(--t3);}
.mini-bars{display:flex;align-items:flex-end;gap:5px;height:80px;}
.mini-bar-wrap{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;height:100%;}
.mini-bar{width:100%;border-radius:3px 3px 0 0;background:linear-gradient(180deg,rgba(125,211,252,.8),rgba(125,211,252,.2));}
.mini-bar-lbl{font-size:.5rem;color:var(--t3);}
.data-table{width:100%;border-collapse:collapse;}
.data-table th{font-size:.6rem;letter-spacing:.09em;text-transform:uppercase;color:var(--t3);padding:8px 10px;text-align:left;border-bottom:1px solid var(--border);}
.data-table td{padding:9px 10px;font-size:.8rem;color:var(--t2);border-bottom:1px solid rgba(255,255,255,.04);}
.rdot{width:7px;height:7px;border-radius:50%;display:inline-block;margin-right:6px;}

/* PROFILE */
.profile-hero{display:flex;align-items:center;gap:16px;margin-bottom:20px;padding-bottom:20px;border-bottom:1px solid var(--border);}
.profile-avatar{width:56px;height:56px;border-radius:16px;background:rgba(167,139,250,.12);display:flex;align-items:center;justify-content:center;font-size:1.6rem;flex-shrink:0;}
.profile-name{font-weight:700;font-size:1rem;margin-bottom:3px;}
.profile-email{font-size:.78rem;color:var(--t2);}
.profile-stats{display:flex;gap:24px;}
.ps-item{text-align:center;}
.ps-val{font-family:'Fraunces',serif;font-size:1.4rem;font-weight:300;color:var(--lav);}
.ps-lbl{font-size:.68rem;color:var(--t3);}

/* CHIPS */
.chip{font-size:.62rem;padding:3px 9px;border-radius:100px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap;}
.chip.new{background:rgba(248,113,113,.14);color:#f87171;border:1px solid rgba(248,113,113,.28);}
.chip.scheduled{background:rgba(74,222,128,.14);color:#4ade80;border:1px solid rgba(74,222,128,.28);}
.chip.declined{background:rgba(255,255,255,.06);color:var(--t2);border:1px solid var(--border);}

/* BUTTONS */
.btn-primary{
  display:inline-flex;align-items:center;justify-content:center;
  background:linear-gradient(135deg,rgba(124,58,237,.6),rgba(2,132,199,.5));
  border:1px solid rgba(167,139,250,.35);color:#fff;padding:11px 22px;
  border-radius:100px;font-size:.85rem;font-weight:700;cursor:pointer;transition:all .2s;
}
.btn-primary:hover:not(:disabled){transform:translateY(-1px);filter:brightness(1.1);}
.btn-primary:disabled{opacity:.4;cursor:not-allowed;}
.btn-primary.full-width{width:100%;}
.btn-ghost{
  display:inline-flex;align-items:center;justify-content:center;
  background:var(--card);border:1px solid var(--border);color:var(--t2);
  padding:11px 22px;border-radius:100px;font-size:.85rem;cursor:pointer;transition:all .2s;
}
.btn-ghost:hover{color:var(--t1);}
.btn-sm-primary{
  display:inline-flex;align-items:center;
  background:rgba(167,139,250,.12);border:1px solid rgba(167,139,250,.28);
  color:var(--lav);padding:7px 14px;border-radius:100px;font-size:.75rem;
  cursor:pointer;transition:all .2s;font-weight:600;
}
.btn-sm-success{
  display:inline-flex;align-items:center;gap:4px;
  background:rgba(74,222,128,.1);border:1px solid rgba(74,222,128,.28);
  color:#4ade80;padding:7px 14px;border-radius:100px;font-size:.78rem;
  cursor:pointer;transition:all .2s;font-weight:600;
}
.btn-sm-danger{
  display:inline-flex;align-items:center;gap:4px;
  background:rgba(248,113,113,.1);border:1px solid rgba(248,113,113,.28);
  color:#f87171;padding:7px 14px;border-radius:100px;font-size:.78rem;
  cursor:pointer;transition:all .2s;font-weight:600;
}

/* MISC */
.success-toast{background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.3);color:#4ade80;border-radius:12px;padding:12px 16px;font-size:.85rem;margin-top:10px;}
.tips-card{background:linear-gradient(135deg,rgba(167,139,250,.06),rgba(125,211,252,.04));}
.tip-content{display:flex;align-items:flex-start;gap:14px;}
.tip-icon{font-size:1.8rem;flex-shrink:0;}
.tip-title{font-weight:600;font-size:.88rem;margin-bottom:5px;}
.tip-desc{font-size:.8rem;color:var(--t2);line-height:1.6;}
.upcoming-empty{text-align:center;padding:16px 0;}
.activity-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);}
.activity-row:last-child{border:none;}
.act-ico{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:.9rem;flex-shrink:0;}
.act-text{font-size:.82rem;color:var(--t1);margin-bottom:2px;}
.act-time{font-size:.68rem;color:var(--t3);}

/* MOBILE BOTTOM NAV */
.mobile-bottom-nav{display:none;border-top:1px solid var(--border);background:rgba(8,11,20,.9);backdrop-filter:blur(20px);flex-shrink:0;}
.app-root.light .mobile-bottom-nav{background:rgba(240,244,255,.92);}
.mbn-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 4px;border:none;background:none;color:var(--t2);cursor:pointer;transition:all .2s;}
.mbn-item.on{color:var(--lav);}
.mbn-ico{font-size:1.1rem;}
.mbn-lbl{font-size:.56rem;font-weight:600;}
@media(max-width:767px){
  .dash-sidenav{display:none;}
  .dash-sidenav.open{display:flex;}
  .mobile-bottom-nav{display:flex;}
}
`;