import { useState } from "react";

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050a14",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "DM Sans, sans-serif",
    }}>

      {/* Card */}
      <div style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 24,
        padding: "48px 40px",
        width: "100%",
        maxWidth: 420,
        backdropFilter: "blur(20px)",
      }}>

        {/* Logo */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 32,
          justifyContent: "center",
        }}>
          <span style={{ fontSize: 32 }}>🧠</span>
          <span style={{
            fontSize: 22,
            fontWeight: 800,
            background: "linear-gradient(90deg, #7cd3b6, #a78bfa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            MindSet AI
          </span>
        </div>

        {/* Title */}
        <h2 style={{
          color: "white",
          fontSize: 24,
          fontWeight: 800,
          textAlign: "center",
          marginBottom: 8,
        }}>
          Welcome Back 👋
        </h2>
        <p style={{
          color: "rgba(240,246,255,0.5)",
          fontSize: 14,
          textAlign: "center",
          marginBottom: 32,
        }}>
          Login to continue your wellness journey
        </p>

        {/* Username Input */}
        <div style={{ marginBottom: 16 }}>
          <label style={{
            color: "rgba(240,246,255,0.7)",
            fontSize: 13,
            fontWeight: 600,
            display: "block",
            marginBottom: 8,
          }}>
            Username
          </label>
          <input
            type="text"
            placeholder="Enter your username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)",
              color: "white",
              fontSize: 14,
              outline: "none",
              transition: "border 0.2s",
            }}
            onFocus={(e) => e.target.style.border = "1px solid #7cd3b6"}
            onBlur={(e) => e.target.style.border = "1px solid rgba(255,255,255,0.08)"}
          />
        </div>

        {/* Password Input */}
        <div style={{ marginBottom: 24 }}>
          <label style={{
            color: "rgba(240,246,255,0.7)",
            fontSize: 13,
            fontWeight: 600,
            display: "block",
            marginBottom: 8,
          }}>
            Password
          </label>
          <input
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)",
              color: "white",
              fontSize: 14,
              outline: "none",
              transition: "border 0.2s",
            }}
            onFocus={(e) => e.target.style.border = "1px solid #7cd3b6"}
            onBlur={(e) => e.target.style.border = "1px solid rgba(255,255,255,0.08)"}
          />
        </div>

        {/* Login Button */}
        <button
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 100,
            border: "none",
            background: "linear-gradient(135deg, #7cd3b6, #a78bfa)",
            color: "#050a14",
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            marginBottom: 16,
            transition: "transform 0.2s",
          }}
          onMouseEnter={(e) => e.target.style.transform = "scale(1.02)"}
          onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
        >
          Login →
        </button>

        {/* Signup Link */}
        <p style={{
          textAlign: "center",
          color: "rgba(240,246,255,0.5)",
          fontSize: 13,
        }}>
          Don't have an account?{" "}
          <a href="/signup" style={{
            color: "#7cd3b6",
            fontWeight: 600,
            textDecoration: "none",
          }}>
            Sign Up
          </a>
        </p>

      </div>
    </div>
  );
}