import { useEffect, useMemo, useRef, useState } from "react";
import "./safespace.css";
import apiService from "./services/api";

const MOOD_COLORS = {
  joyful: "#fbbf24",
  calm: "#7dd3fc",
  anxious: "#f87171",
  sad: "#a78bfa",
  overwhelmed: "#60a5fa",
  hopeful: "#4ade80",
};

const MOOD_LABELS = {
  joyful: "😊 Joyful",
  calm: "😌 Calm",
  anxious: "😰 Anxious",
  sad: "😔 Sad",
  overwhelmed: "🌊 Overwhelmed",
  hopeful: "🌱 Hopeful",
};

const AI_REPLIES = [
  `That makes a lot of sense. Many students feel this way. 💙<br><br>Can you think of one time you worried about failing — and things actually turned out okay?`,
  `I hear you. Perfectionism adds invisible pressure. 🌿<br><br>Remember: you don't have to be perfect — just do your best. Your best is enough.`,
  `Thank you for sharing that. Your feelings are completely valid. 🌊<br><br>Would you like a quick 2-minute breathing exercise? It can help quiet a spiraling mind.`,
  `That's a really important insight. 🌱<br><br>Being this self-aware is a sign of strength. What's one small thing that could help you right now?`,
];

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export default function SafeSpaceApp() {
  const [activePage, setActivePage] = useState("ph"); // ph pc pm pr pb pa
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatListOpen, setChatListOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [mood, setMood] = useState("anxious");
  const [calmVisible, setCalmVisible] = useState(false); // controls .vis
  const [calmOn, setCalmOn] = useState(false); // controls .on (opacity)
  const [calmText, setCalmText] = useState("Breathe in slowly...");
  const [toast, setToast] = useState({ show: false, text: "" });

  const [input, setInput] = useState("");
  const [aiIdx, setAiIdx] = useState(0);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState(() => [
    {
      id: "ai-1",
      who: "ai",
      html:
        "Hello. I'm really glad you're here. 💙<br><br>This is your safe space — whatever you share stays private. No judgment, only understanding.<br><br><em>How has your day been feeling so far?</em>",
    },
    {
      id: "ai-2",
      who: "ai",
      html:
        "I noticed you might be feeling a little overwhelmed. That's completely okay. 🌿<br><br>Would you like to talk, or would a quick breathing exercise help first?",
    },
    {
      id: "u-1",
      who: "u",
      text:
        "I have exams next week and I can't stop thinking about failing. It's hard to sleep.",
    },
    {
      id: "ai-3",
      who: "ai",
      html:
        "That sounds really exhausting — carrying that weight, especially when it steals your sleep. 🌙<br><br>The fact that you care this much shows how dedicated you are. That matters deeply.<br><br>When you imagine \"failing,\" what does that actually look like for you? Naming the fear often makes it smaller.",
    },
  ]);

  const cmsgsRef = useRef(null);
  const curRef = useRef(null);
  const cur2Ref = useRef(null);
  const orb1Ref = useRef(null);

  const adminBars = useMemo(() => {
    const v = [45, 62, 38, 71, 55, 28, 19, 67, 80, 44, 59, 73, 33, 24];
    const d = ["M", "T", "W", "T", "F", "S", "S", "M", "T", "W", "T", "F", "S", "S"];
    const mx = Math.max(...v);
    return v.map((val, i) => ({ val, label: d[i], h: (val / mx) * 100 }));
  }, []);

  const heatmap = useMemo(() => {
    // Keep stable across renders
    const cells = [];
    for (let i = 0; i < 7 * 8; i++) {
      const a = 0.05 + Math.pow(Math.random(), 1.5) * 0.9;
      cells.push(a);
    }
    return cells;
  }, []);

  const closeDrawer = () => setDrawerOpen(false);
  const toggleDrawer = () => setDrawerOpen((v) => !v);

  const go = (id) => {
    setActivePage(id);
    closeDrawer();
    if (id === "pc") setChatListOpen(false);
  };

  const pickMood = (m) => {
    setMood(m);
    if (orb1Ref.current) {
      orb1Ref.current.style.background = `radial-gradient(circle,${MOOD_COLORS[m]}44,transparent)`;
    }
    
    // Log mood to API
    apiService.logMood({
      mood: m,
      timestamp: new Date().toISOString(),
      note: `Mood changed to ${m} in SafeSpace`
    }).catch(error => {
      console.error('Failed to log mood:', error);
    });
  };

  const showToast = (text) => {
    setToast({ show: true, text });
    window.setTimeout(() => setToast((t) => ({ ...t, show: false })), 3500);
  };

  const openCalm = () => {
    setCalmVisible(true);
    window.setTimeout(() => setCalmOn(true), 10);
  };

  const closeCalm = () => {
    setCalmOn(false);
    window.setTimeout(() => setCalmVisible(false), 800);
  };

  const autoHeight = (ta) => {
    ta.style.height = "auto";
    ta.style.height = `${clamp(ta.scrollHeight, 0, 80)}px`;
  };

  const sendMessage = async () => {
    const txt = input.trim();
    if (!txt || typing) return;

    const id = `u-${Date.now()}`;
    setMessages((m) => [...m, { id, who: "u", text: txt }]);
    setInput("");
    setTyping(true);

    try {
      // Send message to API
      const response = await apiService.sendMessage(txt);
      
      setTyping(false);
      const aiMessage = { 
        id: `ai-${Date.now()}`, 
        who: "ai", 
        html: response.message || AI_REPLIES[aiIdx % AI_REPLIES.length]
      };
      setMessages((m) => [...m, aiMessage]);
      setAiIdx((i) => i + 1);
    } catch (error) {
      setTyping(false);
      console.error('Failed to send message:', error);
      
      // Fallback to local response
      const next = AI_REPLIES[aiIdx % AI_REPLIES.length];
      setAiIdx((i) => i + 1);
      setMessages((m) => [...m, { id: `ai-${Date.now()}`, who: "ai", html: next }]);
    }
  };

  // Keep chat scrolled to bottom on new messages/typing
  useEffect(() => {
    const el = cmsgsRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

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

  // Breathing label loop (home)
  useEffect(() => {
    const labels = ["Breathe gently", "You are safe", "Take your time", "Be present"];
    let i = 0;
    const t = window.setInterval(() => {
      const el = document.getElementById("blbl");
      if (!el) return;
      el.style.opacity = "0";
      window.setTimeout(() => {
        el.textContent = labels[i % labels.length];
        el.style.opacity = "1";
        el.style.transition = "opacity 1s";
        i++;
      }, 600);
    }, 5000);
    return () => window.clearInterval(t);
  }, []);

  // Calm cycle text loop
  useEffect(() => {
    if (!calmVisible) return;
    const bp = [
      "Breathe in slowly...",
      "Hold gently...",
      "Breathe out...",
      "You are safe. 💙",
      "One more time...",
    ];
    let i = 0;
    let timeoutId;
    const cycle = () => {
      if (!calmVisible) return;
      // mimic opacity fade
      const el = document.getElementById("ctxt");
      if (el) el.style.opacity = "0";
      window.setTimeout(() => {
        setCalmText(bp[i % bp.length]);
        if (el) el.style.opacity = "1";
        i++;
      }, 500);
      timeoutId = window.setTimeout(cycle, 5000);
    };
    cycle();
    return () => window.clearTimeout(timeoutId);
  }, [calmVisible]);

  // Custom cursor behavior (desktop only)
  useEffect(() => {
    const cur = curRef.current;
    const cur2 = cur2Ref.current;
    if (!cur || !cur2) return;
    const fine = window.matchMedia?.("(pointer:fine)")?.matches ?? false;
    if (!fine) return;

    let mx = 0;
    let my = 0;
    let rx = 0;
    let ry = 0;
    let raf = 0;

    const move = (e) => {
      mx = e.clientX;
      my = e.clientY;
      cur.style.left = `${mx}px`;
      cur.style.top = `${my}px`;
    };

    const tick = () => {
      rx += (mx - rx) * 0.13;
      ry += (my - ry) * 0.13;
      cur2.style.left = `${rx}px`;
      cur2.style.top = `${ry}px`;
      raf = window.requestAnimationFrame(tick);
    };

    const grow = () => {
      cur.style.width = "15px";
      cur.style.height = "15px";
      cur2.style.width = "44px";
      cur2.style.height = "44px";
    };
    const shrink = () => {
      cur.style.width = "10px";
      cur.style.height = "10px";
      cur2.style.width = "32px";
      cur2.style.height = "32px";
    };

    document.addEventListener("mousemove", move);
    raf = window.requestAnimationFrame(tick);

    // Delegate hover handling so it also works for dynamic nodes
    const isHoverable = (el) =>
      el.closest(
        "button,[data-cur],.ni,.mpill,.fc,.rc,.cd,.ts,.thc,.ci,.ltb,.cng,.bar,.hc,.ai2,.bn-item",
      );

    const onOver = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (isHoverable(t)) {
        grow();
      }
    };
    const onOut = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (!isHoverable(t)) return;
      const rt = e.relatedTarget;
      if (rt instanceof Element && isHoverable(rt)) return; // still within hoverable area
      shrink();
    };
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const mtag = MOOD_LABELS[mood] ?? "😰 Anxious";
  const mbadge = `${mtag} mode`;

  return (
    <>
      {/* Custom cursor (desktop) */}
      <div id="cur" ref={curRef} />
      <div id="cur2" ref={cur2Ref} />

      {/* Nav overlay for mobile */}
      <div
        className={`nav-overlay ${drawerOpen ? "open" : ""}`}
        id="navOverlay"
        onClick={closeDrawer}
      />

      {/* ═══ TOP BAR ═══ */}
      <div className="topbar">
        <div className="hamburger" id="hamburger" onClick={toggleDrawer} data-cur>
          <span />
          <span />
          <span />
        </div>
        <div className="logo">
          Mind<em>Set</em> AI
        </div>
        <div className="topbar-spacer" />
        <div className="top-actions">
          <a className="auth-btn login" href="/login">
            Login
          </a>
          <a className="auth-btn signup" href="/signup">
            Sign up
          </a>
          <button className="calm-btn" onClick={openCalm} type="button">
            🌊 Calm
          </button>
        </div>
      </div>

      {/* ═══ SHELL ═══ */}
      <div className="shell">
        {/* SIDEBAR */}
        <nav className={`sidenav ${drawerOpen ? "open" : ""}`} id="sidenav">
          <div className="snl">Main</div>
          <div className={`ni ${activePage === "ph" ? "on" : ""}`} onClick={() => go("ph")}>
            <div className="ni-ico">🏠</div>Home
          </div>
          <div className={`ni ${activePage === "pc" ? "on" : ""}`} onClick={() => go("pc")}>
            <div className="ni-ico">💬</div>AI Chat
          </div>
          <div className={`ni ${activePage === "pm" ? "on" : ""}`} onClick={() => go("pm")}>
            <div className="ni-ico">📊</div>Mood Tracker
          </div>
          <div className="snl">Support</div>
          <div className={`ni ${activePage === "pr" ? "on" : ""}`} onClick={() => go("pr")}>
            <div className="ni-ico">🎧</div>Resources
          </div>
          <div className={`ni ${activePage === "pb" ? "on" : ""}`} onClick={() => go("pb")}>
            <div className="ni-ico">📅</div>Book Session
          </div>
          <div className="snl">System</div>
          <div className={`ni ${activePage === "pa" ? "on" : ""}`} onClick={() => go("pa")}>
            <div className="ni-ico">⚡</div>Admin<div className="nbadge">3</div>
          </div>
          <div className="nav-foot">
            <div className="ni" style={{ cursor: "default" }}>
              <div className="ni-ico">🔒</div>
              <span style={{ fontSize: ".74rem", color: "var(--t3)" }}>
                Anonymous &amp; Secure
              </span>
            </div>
          </div>
        </nav>

        {/* MAIN */}
        <div className="main">
          {/* HOME */}
          <div className={`pg ${activePage === "ph" ? "on" : ""}`} id="ph">
            <div className="orbs">
              <div className="orb o1" ref={orb1Ref} />
              <div className="orb o2" />
              <div className="orb o3" />
            </div>
            <div className="home-in">
              <div className="bwrap">
                <div className="br br1" />
                <div className="br br2" />
                <div className="br br3" />
                <div className="bcore" />
                <div className="blbl" id="blbl">
                  Breathe gently
                </div>
              </div>
              <div className="heye">✦ AI-Powered Mental Wellness for Students</div>
              <h1 className="hh1">
                You are
                <br />
                <em>not alone.</em>
              </h1>
              <p className="hp">
                A calm, private space powered by AI — here to listen, understand, and support
                your journey.
              </p>
              <button className="btn-p" onClick={() => go("pc")}>
                <span>✦</span> Talk to MindSet AI
              </button>
              <div className="mask">
                <div className="mask-lbl">How are you feeling right now?</div>
                <div className="mrow">
                  {[
                    ["joyful", "😊 Joyful"],
                    ["calm", "😌 Calm"],
                    ["anxious", "😰 Anxious"],
                    ["sad", "😔 Sad"],
                    ["overwhelmed", "🌊 Overwhelmed"],
                    ["hopeful", "🌱 Hopeful"],
                  ].map(([key, label]) => (
                    <div
                      key={key}
                      className={`mpill ${mood === key ? "sel" : ""}`}
                      onClick={() => pickMood(key)}
                    >
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* CHAT */}
          <div className={`pg ${activePage === "pc" ? "on" : ""}`} id="pc">
            <div className="chat-toggle" onClick={() => setChatListOpen((v) => !v)}>
              <span>💬</span>{" "}
              <span id="ctlbl">
                {chatListOpen ? "Hide conversations ▴" : "Show past conversations ▾"}
              </span>
            </div>
            <div className={`clist ${chatListOpen ? "open" : ""}`} id="clist">
              <div className="cl-h">Conversations</div>
              <div className="ci on">
                <div
                  className="cia"
                  style={{
                    background:
                      "linear-gradient(135deg,rgba(167,139,250,.28),rgba(125,211,252,.18))",
                  }}
                >
                  🌿
                </div>
                <div className="ci-info" style={{ flex: 1, minWidth: 0 }}>
                  <div className="ci-n">MindSet AI</div>
                  <div className="ci-p">Morning check-in</div>
                </div>
                <div className="ci-t">Now</div>
              </div>
              <div className="ci">
                <div className="cia" style={{ background: "rgba(74,222,128,.14)" }}>
                  🧘
                </div>
                <div className="ci-info" style={{ flex: 1, minWidth: 0 }}>
                  <div className="ci-n">Exam Anxiety</div>
                  <div className="ci-p">That helps, thanks</div>
                </div>
                <div className="ci-t">2h</div>
              </div>
              <div className="ci">
                <div className="cia" style={{ background: "rgba(251,191,36,.14)" }}>
                  😴
                </div>
                <div className="ci-info" style={{ flex: 1, minWidth: 0 }}>
                  <div className="ci-n">Sleep Issues</div>
                  <div className="ci-p">I'll try tonight</div>
                </div>
                <div className="ci-t">1d</div>
              </div>
              <div className="ci">
                <div className="cia" style={{ background: "rgba(248,113,113,.14)" }}>
                  💭
                </div>
                <div className="ci-info" style={{ flex: 1, minWidth: 0 }}>
                  <div className="ci-n">Social Anxiety</div>
                  <div className="ci-p">Feeling better now</div>
                </div>
                <div className="ci-t">3d</div>
              </div>
              <div style={{ padding: "10px 6px 4px" }}>
                <div
                  style={{
                    fontSize: ".58rem",
                    color: "var(--t3)",
                    letterSpacing: ".1em",
                    textTransform: "uppercase",
                    marginBottom: "6px",
                    padding: "0 3px",
                  }}
                >
                  Language
                </div>
                <div className="ltog">
                  <div
                    className={`ltb ${lang === "en" ? "on" : ""}`}
                    id="len"
                    onClick={() => setLang("en")}
                  >
                    English
                  </div>
                  <div
                    className={`ltb ${lang === "hi" ? "on" : ""}`}
                    id="lhi"
                    onClick={() => setLang("hi")}
                  >
                    हिंदी
                  </div>
                </div>
              </div>
            </div>

            <div className="chat-a">
              <div className="ctop">
                <div className="aav">🌿</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="an">MindSet AI</div>
                  <div className="ast">
                    <div className="adot" />
                    Active — here for you
                  </div>
                </div>
                <div className="mbadge" id="mbadge">
                  {mbadge}
                </div>
              </div>

              <div className="cmsgs" id="cmsgs" ref={cmsgsRef}>
                {messages.map((m) => {
                  if (m.who === "ai") {
                    return (
                      <div className="msg ai" key={m.id}>
                        <div
                          className="mav"
                          style={{
                            background:
                              "linear-gradient(135deg,rgba(167,139,250,.28),rgba(125,211,252,.18))",
                          }}
                        >
                          🌿
                        </div>
                        <div className="mb" dangerouslySetInnerHTML={{ __html: m.html }} />
                      </div>
                    );
                  }
                  return (
                    <div className="msg u" key={m.id}>
                      <div
                        className="mav"
                        style={{ background: "linear-gradient(135deg,#6d28d9,#2563eb)" }}
                      >
                        S
                      </div>
                      <div className="mb">{m.text}</div>
                    </div>
                  );
                })}

                {typing ? (
                  <div className="msg ai">
                    <div
                      className="mav"
                      style={{
                        background:
                          "linear-gradient(135deg,rgba(167,139,250,.28),rgba(125,211,252,.18))",
                      }}
                    >
                      🌿
                    </div>
                    <div className="typing-ind">
                      <div className="td" />
                      <div className="td" />
                      <div className="td" />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="cinput">
                <div className="ihint">
                  Mood: <span id="mtag">{mtag}</span> · UI adapting to you
                </div>
                <div className="ibox">
                  <textarea
                    id="ui"
                    placeholder="Share what's on your mind..."
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onInput={(e) => autoHeight(e.currentTarget)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                  />
                  <button className="sbtn" onClick={sendMessage} aria-label="Send">
                    ↑
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MOOD */}
          <div className={`pg ${activePage === "pm" ? "on" : ""}`} id="pm">
            <div className="wrap">
              <div className="phead">
                <div className="peye">✦ Your emotional journey</div>
                <div className="ptitle">
                  Mood <em>Tracker</em>
                </div>
                <div className="psub">See your patterns, celebrate your progress.</div>
              </div>
              <div className="ibnr">
                <div className="ib-em">💙</div>
                <div>
                  <div className="ib-title">Your week looked calmer overall</div>
                  <div className="ib-sub">
                    Anxiety dropped 23% vs last week. Sleep score improved 18%. Keep going —
                    you're doing great.
                  </div>
                </div>
              </div>
              <div className="g4" style={{ marginBottom: 16 }}>
                <div className="card">
                  <div className="clbl">Today's Score</div>
                  <div className="cval" style={{ color: "var(--lav)" }}>
                    7.2
                  </div>
                  <div className="csub">Calm &amp; Focused</div>
                  <div className="chip cg">↑ 12% from yesterday</div>
                </div>
                <div className="card">
                  <div className="clbl">Weekly Avg</div>
                  <div className="cval" style={{ color: "var(--sky2)" }}>
                    6.8
                  </div>
                  <div className="csub">Better than last week</div>
                  <div className="chip cg">↑ 8%</div>
                </div>
                <div className="card">
                  <div className="clbl">Streak</div>
                  <div className="cval" style={{ color: "var(--sage2)" }}>
                    14
                  </div>
                  <div className="csub">days in a row 🔥</div>
                  <div className="chip ca">Personal best!</div>
                </div>
                <div className="card">
                  <div className="clbl">Sessions</div>
                  <div className="cval" style={{ color: "var(--peach)" }}>
                    31
                  </div>
                  <div className="csub">this month</div>
                  <div className="chip cv">↑ 5 more than Oct</div>
                </div>
              </div>
              <div className="g2" style={{ marginBottom: 16 }}>
                <div className="card">
                  <div className="clbl">7-Day Emotional Trend</div>
                  <div className="wc">
                    <svg className="wsv" viewBox="0 0 400 110" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="wg" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" style={{ stopColor: "#c4b5fd" }} />
                          <stop offset="50%" style={{ stopColor: "#7dd3fc" }} />
                          <stop offset="100%" style={{ stopColor: "#86efac" }} />
                        </linearGradient>
                        <linearGradient id="ag" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" style={{ stopColor: "#c4b5fd", stopOpacity: 0.42 }} />
                          <stop offset="100%" style={{ stopColor: "#c4b5fd", stopOpacity: 0 }} />
                        </linearGradient>
                      </defs>
                      <path
                        className="wa"
                        d="M0,75 C50,85 80,35 130,45 C170,55 195,22 240,28 C275,34 305,60 345,38 C368,24 385,48 400,44 L400,110 L0,110 Z"
                      />
                      <path
                        className="wp"
                        d="M0,75 C50,85 80,35 130,45 C170,55 195,22 240,28 C275,34 305,60 345,38 C368,24 385,48 400,44"
                      />
                    </svg>
                  </div>
                  <div className="cdays">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>
                <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div className="clbl" style={{ alignSelf: "flex-start" }}>
                    Emotion Breakdown
                  </div>
                  <div className="dwrap" style={{ position: "relative" }}>
                    <svg className="dsv" viewBox="0 0 150 150">
                      <circle cx="75" cy="75" r="52" fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="20" />
                      <circle cx="75" cy="75" r="52" fill="none" stroke="rgba(167,139,250,.8)" strokeWidth="20" strokeDasharray="98 228" strokeDashoffset="0" transform="rotate(-90,75,75)" />
                      <circle cx="75" cy="75" r="52" fill="none" stroke="rgba(125,211,252,.7)" strokeWidth="20" strokeDasharray="65 261" strokeDashoffset="-98" transform="rotate(-90,75,75)" />
                      <circle cx="75" cy="75" r="52" fill="none" stroke="rgba(134,239,172,.7)" strokeWidth="20" strokeDasharray="43 283" strokeDashoffset="-163" transform="rotate(-90,75,75)" />
                      <circle cx="75" cy="75" r="52" fill="none" stroke="rgba(253,186,116,.7)" strokeWidth="20" strokeDasharray="35 291" strokeDashoffset="-206" transform="rotate(-90,75,75)" />
                    </svg>
                    <div className="dc">
                      <div style={{ fontSize: "1.4rem" }}>😌</div>
                      <div style={{ fontSize: ".56rem", color: "var(--t3)", textTransform: "uppercase", letterSpacing: ".07em", marginTop: 3 }}>
                        Calm
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", marginTop: 8 }}>
                    <div className="leg">
                      <div className="ldot" style={{ background: "rgba(167,139,250,.9)" }} />Calm 43%
                    </div>
                    <div className="leg">
                      <div className="ldot" style={{ background: "rgba(125,211,252,.9)" }} />Focused 28%
                    </div>
                    <div className="leg">
                      <div className="ldot" style={{ background: "rgba(134,239,172,.9)" }} />Happy 19%
                    </div>
                    <div className="leg">
                      <div className="ldot" style={{ background: "rgba(253,186,116,.9)" }} />Anxious 15%
                    </div>
                  </div>
                </div>
              </div>
              <div className="clbl" style={{ marginBottom: 10 }}>
                Recent Journal Entries
              </div>
              <div className="jl">
                <div className="je">
                  <div className="ji" style={{ background: "rgba(167,139,250,.14)" }}>
                    😌
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="jd">Today · 9:14 AM</div>
                    <div className="jt">
                      Felt quite calm after the breathing exercise. Still anxious about the presentation but manageable.
                    </div>
                  </div>
                  <div className="js">7.2</div>
                </div>
                <div className="je">
                  <div className="ji" style={{ background: "rgba(248,113,113,.14)" }}>
                    😰
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="jd">Yesterday · 11:42 PM</div>
                    <div className="jt">
                      Couldn't sleep again. Kept thinking about deadlines. Tried the ocean sounds — helped after 30 minutes.
                    </div>
                  </div>
                  <div className="js" style={{ color: "var(--rose)" }}>
                    4.1
                  </div>
                </div>
                <div className="je">
                  <div className="ji" style={{ background: "rgba(134,239,172,.14)" }}>
                    😊
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="jd">2 days ago · 6:30 PM</div>
                    <div className="jt">
                      Great day! Got my assignment submitted early. Went for a walk. Felt genuinely happy.
                    </div>
                  </div>
                  <div className="js" style={{ color: "var(--sage2)" }}>
                    8.9
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RESOURCES */}
          <div className={`pg ${activePage === "pr" ? "on" : ""}`} id="pr">
            <div className="wrap">
              <div className="phead">
                <div className="peye">✦ Curated for your wellbeing</div>
                <div className="ptitle">
                  Resource <em>Hub</em>
                </div>
                <div className="psub">Audio, video, and reads for student mental health.</div>
              </div>
              <div className="rft">
                <div className="rft-ico">🌊</div>
                <div>
                  <div className="rft-tag">✦ Featured · Trending Today</div>
                  <div className="rft-title">Ocean Breath — Deep Calm</div>
                  <div className="rft-desc">
                    12-min guided audio using ocean sounds &amp; breathwork to reset your nervous system.
                  </div>
                  <button className="btn-p" style={{ fontSize: ".76rem", padding: "9px 20px" }}>
                    ▶ Play · 12 min
                  </button>
                </div>
              </div>

              <div className="frow">
                <div className="fc on">All</div>
                {["🎧 Audio", "🎥 Video", "📖 Reads", "🧘 Exercises", "😴 Sleep", "🧠 Anxiety"].map((t) => (
                  <div className="fc" key={t}>
                    {t}
                  </div>
                ))}
              </div>

              <div className="g3">
                <div className="rc">
                  <div className="rth">
                    <div
                      className="rtbg"
                      style={{ background: "linear-gradient(135deg,rgba(167,139,250,.28),rgba(125,211,252,.18))" }}
                    />
                    <span style={{ zIndex: 1 }}>🌿</span>
                    <div className="rplay">▶</div>
                  </div>
                  <div className="rb">
                    <div className="rtype">🧘 Exercise</div>
                    <div className="rtitle">5-Min Anxiety Reset</div>
                    <div className="rmeta">
                      <span>⏱ 5 min</span>
                      <span style={{ color: "#fbbf24" }}>★ 4.9</span>
                    </div>
                  </div>
                </div>

                <div className="rc">
                  <div className="rth">
                    <div
                      className="rtbg"
                      style={{ background: "linear-gradient(135deg,rgba(253,186,116,.28),rgba(251,113,133,.18))" }}
                    />
                    <span style={{ zIndex: 1 }}>🌙</span>
                    <div className="rplay">▶</div>
                  </div>
                  <div className="rb">
                    <div className="rtype">🎥 Video</div>
                    <div className="rtitle">Sleep Hygiene for Students</div>
                    <div className="rmeta">
                      <span>⏱ 18 min</span>
                      <span style={{ color: "#fbbf24" }}>★ 4.8</span>
                    </div>
                  </div>
                </div>

                <div className="rc">
                  <div className="rth">
                    <div
                      className="rtbg"
                      style={{ background: "linear-gradient(135deg,rgba(125,211,252,.28),rgba(99,102,241,.18))" }}
                    />
                    <span style={{ zIndex: 1 }}>💭</span>
                    <div className="rplay">▶</div>
                  </div>
                  <div className="rb">
                    <div className="rtype">📖 Read</div>
                    <div className="rtitle">Understanding Exam Anxiety</div>
                    <div className="rmeta">
                      <span>⏱ 8 min</span>
                      <span style={{ color: "#fbbf24" }}>★ 4.7</span>
                    </div>
                  </div>
                </div>

                <div className="rc">
                  <div className="rth">
                    <div
                      className="rtbg"
                      style={{ background: "linear-gradient(135deg,rgba(196,181,253,.28),rgba(167,139,250,.18))" }}
                    />
                    <span style={{ zIndex: 1 }}>🎵</span>
                    <div className="rplay">▶</div>
                  </div>
                  <div className="rb">
                    <div className="rtype">🎧 Audio</div>
                    <div className="rtitle">Lo-fi Focus &amp; Study Sounds</div>
                    <div className="rmeta">
                      <span>⏱ 60 min</span>
                      <span style={{ color: "#fbbf24" }}>★ 5.0</span>
                    </div>
                  </div>
                </div>

                <div className="rc">
                  <div className="rth">
                    <div
                      className="rtbg"
                      style={{ background: "linear-gradient(135deg,rgba(134,239,172,.28),rgba(125,211,252,.18))" }}
                    />
                    <span style={{ zIndex: 1 }}>🧠</span>
                    <div className="rplay">▶</div>
                  </div>
                  <div className="rb">
                    <div className="rtype">🧘 Exercise</div>
                    <div className="rtitle">CBT Thought Challenge</div>
                    <div className="rmeta">
                      <span>⏱ Self-paced</span>
                      <span style={{ color: "#fbbf24" }}>★ 4.9</span>
                    </div>
                  </div>
                </div>

                <div className="rc">
                  <div className="rth">
                    <div
                      className="rtbg"
                      style={{ background: "linear-gradient(135deg,rgba(251,191,36,.2),rgba(248,113,113,.18))" }}
                    />
                    <span style={{ zIndex: 1 }}>☀️</span>
                    <div className="rplay">▶</div>
                  </div>
                  <div className="rb">
                    <div className="rtype">🎥 Video</div>
                    <div className="rtitle">Morning Mindfulness Routine</div>
                    <div className="rmeta">
                      <span>⏱ 10 min</span>
                      <span style={{ color: "#fbbf24" }}>★ 4.8</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BOOKING */}
          <div className={`pg ${activePage === "pb" ? "on" : ""}`} id="pb">
            <div className="wrap">
              <div className="phead">
                <div className="peye">✦ Completely anonymous · No identity stored</div>
                <div className="ptitle">
                  Book a <em>Session</em>
                </div>
                <div className="psub">Connect with a counsellor privately using your anonymous token.</div>
              </div>
              <div className="abar">🔒 No name, no email — ever. We use anonymous tokens to protect you completely.</div>

              <div className="g2" style={{ marginBottom: 16, alignItems: "start" }}>
                <div className="cal-card">
                  <div className="cal-h">
                    <div className="cal-m">April 2025</div>
                    <div style={{ display: "flex", gap: 5 }}>
                      <button className="cng" type="button">
                        ‹
                      </button>
                      <button className="cng" type="button">
                        ›
                      </button>
                    </div>
                  </div>
                  <div className="cg2">
                    <div className="cdl">Su</div>
                    <div className="cdl">Mo</div>
                    <div className="cdl">Tu</div>
                    <div className="cdl">We</div>
                    <div className="cdl">Th</div>
                    <div className="cdl">Fr</div>
                    <div className="cdl">Sa</div>
                    <div className="cd empty" />
                    {[
                      ["past", "1"],
                      ["past", "2"],
                      ["past", "3"],
                      ["past", "4"],
                      ["past", "5"],
                      ["past", "6"],
                      ["past", "7"],
                      ["past", "8"],
                      ["past", "9"],
                      ["past", "10"],
                      ["past", "11"],
                      ["past", "12"],
                      ["past", "13"],
                      ["today", "14"],
                      ["has", "15"],
                      ["has", "16"],
                      ["", "17"],
                      ["has", "18"],
                      ["", "19"],
                      ["", "20"],
                      ["has", "21"],
                      ["", "22"],
                      ["has", "23"],
                      ["", "24"],
                      ["", "25"],
                      ["has", "26"],
                      ["", "27"],
                      ["", "28"],
                      ["has", "29"],
                      ["", "30"],
                    ].map(([cls, day]) => (
                      <div
                        key={day}
                        className={`cd ${cls}`}
                        onClick={(e) => {
                          const el = e.currentTarget;
                          if (el.classList.contains("past") || el.classList.contains("empty")) return;
                          document.querySelectorAll(".cd").forEach((d) => d.classList.remove("selday"));
                          el.classList.add("selday");
                        }}
                      >
                        {day}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="card" style={{ padding: 18 }}>
                    <div className="clbl">Choose Your Therapist</div>
                    {[
                      {
                        name: "Dr. Anika M.",
                        spec: "Anxiety · Academic Stress",
                        ico: "🌿",
                        bg: "rgba(167,139,250,.18)",
                        status: <span style={{ marginLeft: "auto", fontSize: ".62rem", color: "#4ade80", flexShrink: 0 }}>● Available</span>,
                      },
                      {
                        name: "Dr. Rohan S.",
                        spec: "Depression · Self-esteem",
                        ico: "💫",
                        bg: "rgba(125,211,252,.18)",
                        status: <span style={{ marginLeft: "auto", fontSize: ".62rem", color: "#4ade80", flexShrink: 0 }}>● Available</span>,
                      },
                      {
                        name: "Dr. Priya K.",
                        spec: "Relationships · Grief",
                        ico: "🌸",
                        bg: "rgba(134,239,172,.18)",
                        status: <span style={{ marginLeft: "auto", fontSize: ".62rem", color: "var(--t3)", flexShrink: 0 }}>Next: Thu</span>,
                      },
                    ].map((t, idx) => (
                      <div
                        key={t.name}
                        className={`thc ${idx === 0 ? "sel" : ""}`}
                        onClick={(e) => {
                          document.querySelectorAll(".thc").forEach((x) => x.classList.remove("sel"));
                          e.currentTarget.classList.add("sel");
                        }}
                      >
                        <div className="thav" style={{ background: t.bg }}>
                          {t.ico}
                        </div>
                        <div>
                          <div className="thn">{t.name}</div>
                          <div className="ths">{t.spec}</div>
                        </div>
                        {t.status}
                      </div>
                    ))}
                  </div>

                  <div className="card" style={{ padding: 18 }}>
                    <div className="clbl">Available Slots — Apr 15</div>
                    <div className="tg">
                      {["9:00 AM", "10:30 AM", "2:00 PM", "4:00 PM", "5:30 PM", "7:00 PM"].map((t, idx) => (
                        <div
                          key={t}
                          className={`ts ${idx === 1 ? "sel" : ""}`}
                          onClick={(e) => {
                            document.querySelectorAll(".ts").forEach((x) => x.classList.remove("sel"));
                            e.currentTarget.classList.add("sel");
                          }}
                        >
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="tkn">
                    <div style={{ fontSize: "1.7rem", marginBottom: 7 }}>🪙</div>
                    <div style={{ fontSize: ".62rem", color: "var(--t3)", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 5 }}>
                      Your Anonymous Token
                    </div>
                    <div className="tkid">MND-7X4K-9R2</div>
                    <div style={{ fontSize: ".7rem", color: "var(--t3)", lineHeight: 1.55 }}>
                      Use this to join. No name. No email.
                      <br />
                      Just you.
                    </div>
                  </div>

                  <button
                    className="btn-p"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => showToast("Session booked! Token: MND-7X4K-9R2 💙")}
                  >
                    ✦ Confirm Booking
                  </button>
                </div>
              </div>

              <div className="clbl" style={{ marginBottom: 10 }}>
                Session Formats
              </div>
              <div className="g3">
                <div className="card" style={{ textAlign: "center", padding: "18px 14px" }}>
                  <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>💬</div>
                  <div style={{ fontSize: ".84rem", fontWeight: 500, marginBottom: 5 }}>Text Chat</div>
                  <div style={{ fontSize: ".73rem", color: "var(--t2)" }}>
                    Anonymous real-time messaging with a counsellor.
                  </div>
                  <div className="chip cg" style={{ marginTop: 10, display: "inline-flex" }}>
                    Available now
                  </div>
                </div>
                <div className="card" style={{ textAlign: "center", padding: "18px 14px" }}>
                  <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>🎙️</div>
                  <div style={{ fontSize: ".84rem", fontWeight: 500, marginBottom: 5 }}>Voice Call</div>
                  <div style={{ fontSize: ".73rem", color: "var(--t2)" }}>
                    Private voice session, never recorded.
                  </div>
                  <div className="chip cv" style={{ marginTop: 10, display: "inline-flex" }}>
                    Book in advance
                  </div>
                </div>
                <div className="card" style={{ textAlign: "center", padding: "18px 14px" }}>
                  <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>🤖</div>
                  <div style={{ fontSize: ".84rem", fontWeight: 500, marginBottom: 5 }}>AI Session</div>
                  <div style={{ fontSize: ".73rem", color: "var(--t2)" }}>
                    24/7 AI-guided. Instant. Always on.
                  </div>
                  <div className="chip cg" style={{ marginTop: 10, display: "inline-flex" }}>
                    Always on
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ADMIN */}
          <div className={`pg ${activePage === "pa" ? "on" : ""}`} id="pa">
            <div className="wrap" style={{ maxWidth: "none" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  marginBottom: 22,
                  flexWrap: "wrap",
                  gap: 12,
                  paddingTop: 8,
                }}
              >
                <div>
                  <div className="peye">✦ Platform Intelligence</div>
                  <div className="ptitle" style={{ fontSize: "1.55rem" }}>
                    Admin <em>Dashboard</em>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <div
                    style={{
                      fontSize: ".7rem",
                      color: "var(--t3)",
                      background: "rgba(255,255,255,.03)",
                      border: "1px solid rgba(255,255,255,.065)",
                      padding: "6px 12px",
                      borderRadius: 9,
                    }}
                  >
                    📅 Last 30 days
                  </div>
                  <button className="btn-g" type="button">
                    Export
                  </button>
                  <button className="btn-p" type="button" style={{ fontSize: ".76rem", padding: "9px 16px" }}>
                    Report ↗
                  </button>
                </div>
              </div>

              <div className="g4" style={{ marginBottom: 16 }}>
                <div className="kc k1">
                  <div className="kl">Active Students</div>
                  <div className="kv kv1">847</div>
                  <div className="kd dup">↑ 12% this month</div>
                </div>
                <div className="kc k2">
                  <div className="kl">Sessions Done</div>
                  <div className="kv kv2">2.4K</div>
                  <div className="kd dup">↑ 8% vs last month</div>
                </div>
                <div className="kc k3">
                  <div className="kl">Avg Mood Score</div>
                  <div className="kv kv3">6.9</div>
                  <div className="kd dup">↑ 0.4 pts</div>
                </div>
                <div className="kc k4">
                  <div className="kl">At-Risk Flagged</div>
                  <div className="kv kv4">23</div>
                  <div className="kd ddn">↑ 3 need attention</div>
                </div>
              </div>

              <div className="g2" style={{ marginBottom: 16 }}>
                <div className="card">
                  <div className="clbl">Daily Session Volume (14 days)</div>
                  <div className="bchart" id="bc">
                    {adminBars.map((b, idx) => (
                      <div className="bi" key={idx}>
                        <div className="bar" style={{ height: `${b.h}px` }} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7 }} id="bd">
                    {adminBars.map((b, idx) => (
                      <span className="bl" key={idx}>
                        {b.label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="card">
                  <div className="clbl">Session Trend — This Month</div>
                  <svg viewBox="0 0 300 100" preserveAspectRatio="none" style={{ width: "100%", height: 100 }}>
                    <defs>
                      <linearGradient id="areag" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{ stopColor: "#7dd3fc", stopOpacity: 0.38 }} />
                        <stop offset="100%" style={{ stopColor: "#7dd3fc", stopOpacity: 0 }} />
                      </linearGradient>
                      <linearGradient id="lineg" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" style={{ stopColor: "#c4b5fd" }} />
                        <stop offset="100%" style={{ stopColor: "#7dd3fc" }} />
                      </linearGradient>
                    </defs>
                    <path className="aarea" d="M0,80 C40,75 60,55 90,48 C120,42 140,60 170,45 C200,32 220,18 250,22 C275,26 290,38 300,30 L300,100 L0,100 Z" />
                    <path className="aline-chart" d="M0,80 C40,75 60,55 90,48 C120,42 140,60 170,45 C200,32 220,18 250,22 C275,26 290,38 300,30" />
                  </svg>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".58rem", color: "var(--t3)", marginTop: 3 }}>
                    <span>Apr 1</span>
                    <span>Apr 8</span>
                    <span>Apr 15</span>
                    <span>Apr 22</span>
                    <span>Apr 30</span>
                  </div>
                </div>
              </div>

              <div className="g3" style={{ marginBottom: 16 }}>
                <div className="card">
                  <div className="clbl">Engagement Heatmap</div>
                  <div style={{ fontSize: ".55rem", color: "var(--t3)", display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span>M</span>
                    <span>T</span>
                    <span>W</span>
                    <span>T</span>
                    <span>F</span>
                    <span>S</span>
                    <span>S</span>
                  </div>
                  <div className="hmap" id="hm">
                    {heatmap.map((a, idx) => (
                      <div key={idx} className="hc" style={{ background: `rgba(167,139,250,${a.toFixed(2)})` }} />
                    ))}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: ".58rem", color: "var(--t3)" }}>
                    <span>Low</span>
                    <div style={{ display: "flex", gap: 2 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: "rgba(167,139,250,.1)" }} />
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: "rgba(167,139,250,.35)" }} />
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: "rgba(167,139,250,.65)" }} />
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: "rgba(167,139,250,.9)" }} />
                    </div>
                    <span>High</span>
                  </div>
                </div>

                <div className="card">
                  <div className="clbl">Mood Distribution</div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "6px 0" }}>
                    <svg width="100" height="100" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="16" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(167,139,250,.85)" strokeWidth="16" strokeDasharray="85 141" strokeDashoffset="0" transform="rotate(-90,50,50)" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(125,211,252,.75)" strokeWidth="16" strokeDasharray="57 169" strokeDashoffset="-85" transform="rotate(-90,50,50)" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(134,239,172,.75)" strokeWidth="16" strokeDasharray="40 186" strokeDashoffset="-142" transform="rotate(-90,50,50)" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(253,186,116,.75)" strokeWidth="16" strokeDasharray="46 180" strokeDashoffset="-182" transform="rotate(-90,50,50)" />
                      <text x="50" y="46" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="Fraunces,serif">
                        6.9
                      </text>
                      <text x="50" y="56" textAnchor="middle" fill="rgba(255,255,255,.3)" fontSize="5.5">
                        AVG MOOD
                      </text>
                    </svg>
                    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                      <div className="leg">
                        <div className="ldot" style={{ background: "rgba(167,139,250,.9)" }} />
                        Calm 43%
                      </div>
                      <div className="leg">
                        <div className="ldot" style={{ background: "rgba(125,211,252,.9)" }} />
                        Focused 29%
                      </div>
                      <div className="leg">
                        <div className="ldot" style={{ background: "rgba(134,239,172,.9)" }} />
                        Happy 20%
                      </div>
                      <div className="leg">
                        <div className="ldot" style={{ background: "rgba(253,186,116,.9)" }} />
                        Anxious 15%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="clbl">Top Resources</div>
                  {[
                    ["🌊", "Ocean Breath", 87, "472", "linear-gradient(90deg,var(--lav),var(--sky2))"],
                    ["🌿", "5-Min Anxiety", 72, "391", "linear-gradient(90deg,var(--sage2),var(--sky2))"],
                    ["🎵", "Lo-fi Focus", 61, "330", "linear-gradient(90deg,var(--lav2),var(--rose))"],
                    ["🌙", "Sleep Video", 45, "244", "linear-gradient(90deg,var(--peach),var(--rose))"],
                  ].map(([ico, title, pct, num, grad]) => (
                    <div className="progress-row" key={title}>
                      <span style={{ fontSize: ".75rem" }}>{ico}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="bar-h">{title}</div>
                        <div className="prog-bar-bg">
                          <div className="prog-bar" style={{ width: `${pct}%`, background: grad }} />
                        </div>
                      </div>
                      <div className="prog-num">{num}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="g2">
                <div className="card">
                  <div className="clbl">Recent Anonymized Activity</div>
                  {[
                    ["💬", "Student #A72 completed 24-min AI session", "2 min ago", "Chat", "rgba(167,139,250,.14)", "var(--lav)", "rgba(167,139,250,.28)"],
                    ["📅", "New booking — Token MND-8X2J", "15 min ago", "Booking", "rgba(74,222,128,.14)", "#4ade80", "rgba(74,222,128,.28)"],
                    ["⚠️", "At-risk: Student #B34 — mood 2.8", "1 hr ago", "Alert", "rgba(248,113,133,.14)", "var(--rose)", "rgba(253,164,175,.28)"],
                    ["🎧", "\"Ocean Breath\" played 47× today", "Trending", "Resource", "rgba(125,211,252,.14)", "var(--sky2)", "rgba(125,211,252,.28)"],
                    ["⭐", "5-star rating from Student #C91", "2 hr ago", "Feedback", "rgba(251,191,36,.14)", "#fbbf24", "rgba(251,191,36,.28)"],
                  ].map(([ico, title, meta, tag, bg, c, bc]) => (
                    <div className="ai2" key={title}>
                      <div className="ai-ico" style={{ background: bg }}>
                        {ico}
                      </div>
                      <div>
                        <div className="at">{title}</div>
                        <div className="atm">{meta}</div>
                      </div>
                      <div className="atag" style={{ color: c, borderColor: bc }}>
                        {tag}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <div className="clbl">At-Risk Students (Anonymized)</div>
                  <div style={{ overflowX: "auto" }}>
                    <table className="rtbl">
                      <thead>
                        <tr>
                          <th>Token</th>
                          <th>Score</th>
                          <th>Trend</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <span style={{ fontFamily: "'Courier New',monospace", fontSize: ".7rem", color: "var(--lav)" }}>
                              MND-B34
                            </span>
                          </td>
                          <td style={{ color: "#f87171", fontWeight: 500 }}>2.8</td>
                          <td style={{ color: "#f87171" }}>↓ –3.1</td>
                          <td>
                            <span className="rdot" style={{ background: "#f87171", boxShadow: "0 0 5px #f87171" }} />
                            Critical
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <span style={{ fontFamily: "'Courier New',monospace", fontSize: ".7rem", color: "var(--lav)" }}>
                              MND-F91
                            </span>
                          </td>
                          <td style={{ color: "#fbbf24", fontWeight: 500 }}>3.9</td>
                          <td style={{ color: "#f87171" }}>↓ –1.8</td>
                          <td>
                            <span className="rdot" style={{ background: "#fbbf24", boxShadow: "0 0 5px #fbbf24" }} />
                            Watch
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <span style={{ fontFamily: "'Courier New',monospace", fontSize: ".7rem", color: "var(--lav)" }}>
                              MND-K22
                            </span>
                          </td>
                          <td style={{ color: "#fbbf24", fontWeight: 500 }}>4.1</td>
                          <td style={{ color: "#4ade80" }}>↑ +0.4</td>
                          <td>
                            <span className="rdot" style={{ background: "#fbbf24", boxShadow: "0 0 5px #fbbf24" }} />
                            Watch
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <span style={{ fontFamily: "'Courier New',monospace", fontSize: ".7rem", color: "var(--lav)" }}>
                              MND-P55
                            </span>
                          </td>
                          <td style={{ color: "#f87171", fontWeight: 500 }}>3.2</td>
                          <td style={{ color: "#f87171" }}>↓ –2.4</td>
                          <td>
                            <span className="rdot" style={{ background: "#f87171", boxShadow: "0 0 5px #f87171" }} />
                            Critical
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <span style={{ fontFamily: "'Courier New',monospace", fontSize: ".7rem", color: "var(--lav)" }}>
                              MND-R08
                            </span>
                          </td>
                          <td style={{ color: "#86efac", fontWeight: 500 }}>4.8</td>
                          <td style={{ color: "#4ade80" }}>↑ +1.1</td>
                          <td>
                            <span className="rdot" style={{ background: "#86efac", boxShadow: "0 0 5px #86efac" }} />
                            Improving
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <button className="btn-g" style={{ flex: 1, fontSize: ".73rem" }} type="button">
                      Assign Counsellor
                    </button>
                    <button className="btn-g" style={{ flex: 1, fontSize: ".73rem" }} type="button">
                      Send Alert
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM NAV (mobile) */}
      <div className="bottom-nav">
        {[
          ["ph", "🏠", "Home"],
          ["pc", "💬", "Chat"],
          ["pm", "📊", "Mood"],
          ["pr", "🎧", "Resources"],
          ["pb", "📅", "Book"],
          ["pa", "⚡", "Admin"],
        ].map(([id, ico, lbl]) => (
          <div
            key={id}
            className={`bn-item ${activePage === id ? "on" : ""}`}
            id={`bn-${id}`}
            onClick={() => go(id)}
          >
            <div className="bn-ico">{ico}</div>
            <div className="bn-lbl">{lbl}</div>
          </div>
        ))}
      </div>

      {/* CALM OVERLAY */}
      <div className={`cov ${calmVisible ? "vis" : ""} ${calmOn ? "on" : ""}`} id="cov">
        <button className="cclose" onClick={closeCalm} type="button" aria-label="Close calm overlay">
          ✕
        </button>
        <div style={{ width: 180, height: 180, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="br br1" style={{ borderColor: "rgba(147,197,253,.18)" }} />
          <div className="br br2" style={{ borderColor: "rgba(147,197,253,.28)" }} />
          <div
            className="br br3"
            style={{
              background: "radial-gradient(circle,rgba(147,197,253,.09),transparent)",
              borderColor: "rgba(147,197,253,.36)",
            }}
          />
          <div
            className="bcore"
            style={{
              background: "radial-gradient(circle,rgba(147,197,253,.52),rgba(96,165,250,.28))",
              boxShadow: "0 0 45px rgba(147,197,253,.48)",
            }}
          />
        </div>
        <div className="ch">You are safe.</div>
        <div className="cp">Take a breath. You've got this.</div>
        <div className="ct" id="ctxt">
          {calmText}
        </div>
      </div>

      {/* TOAST */}
      <div className={`toast ${toast.show ? "show" : ""}`} id="toast">
        <span>💙</span>
        <span id="ttxt">{toast.text}</span>
      </div>
    </>
  );
}

