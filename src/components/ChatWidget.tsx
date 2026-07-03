"use client";

import { useState, useRef, useEffect, Fragment } from "react";
import { usePathname } from "next/navigation";

function getGreeting(path: string): string {
  if (path.startsWith("/services"))
    return "Curious about what we build? I can walk you through our services or help figure out which one fits your project.";
  if (path.startsWith("/portfolio"))
    return "Want to know more about any of these projects? Ask me about the stack, the challenge, or how we built it.";
  if (path.startsWith("/contact"))
    return "Need help figuring out what to write? I can help you describe your project before you hit send.";
  if (path.startsWith("/about"))
    return "Want to know more about the team or how we work? Ask me anything.";
  if (path.startsWith("/marketplace"))
    return "Exploring the marketplace? I can help you find the right tool or explain how it works.";
  if (path.startsWith("/pricing"))
    return "Questions about pricing? I can help you figure out which package suits your project.";
  return "Hey! I'm Terra, 2-bit's assistant. Ask me anything about our services, portfolio, or how to get started.";
}

function playOpenSound() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.18);
  } catch {}
}

function buildWhatsAppUrl(messages: { role: string; content: string }[]): string {
  const base = "https://wa.me/96170633184";
  if (messages.length === 0) return base;
  const recent = messages.slice(-6);
  const summary = recent
    .map((m) => `${m.role === "user" ? "Visitor" : "Terra"}: ${m.content}`)
    .join("\n");
  const text = `Hi! I was chatting with Terra on your website:\n\n${summary}\n\nI'd like to speak with the team.`;
  return `${base}?text=${encodeURIComponent(text)}`;
}

const URL_RE = /(https?:\/\/[^\s]+)/g;

function MessageContent({ text }: { text: string }) {
  const parts = text.split(URL_RE);
  return (
    <>
      {parts.map((part, i) =>
        URL_RE.test(part) ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#38bdf8", textDecoration: "underline", wordBreak: "break-all" }}
          >
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

type Message = { role: "user" | "assistant"; content: string; error?: boolean };

export default function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(false);
  const [booted, setBooted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open && !booted) {
      setBooting(true);
      const t = setTimeout(() => {
        setBooting(false);
        setBooted(true);
        setTimeout(() => inputRef.current?.focus(), 80);
      }, 700);
      return () => clearTimeout(t);
    }
    if (open && booted) setTimeout(() => inputRef.current?.focus(), 120);
  }, [open]);

  async function callApi(msgs: Message[]) {
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: msgs.map(({ role, content }) => ({ role, content })) }),
      });

      if (!res.ok || !res.body) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Couldn't get a response.", error: true },
        ]);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: "assistant", content: accumulated };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Couldn't connect.", error: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    await callApi(next);
  }

  async function retry() {
    // Drop the error message, keep the user message, re-call
    const withoutError = messages.slice(0, -1);
    setMessages(withoutError);
    await callApi(withoutError);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <>
      {/* Chat panel */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: "88px",
            right: "24px",
            width: "340px",
            height: "480px",
            zIndex: 60,
            display: "flex",
            flexDirection: "column",
            borderRadius: "12px",
            border: "1px solid rgba(59,130,246,0.3)",
            boxShadow: "0 0 20px rgba(59,130,246,0.15), 0 20px 48px rgba(0,0,0,0.6)",
            background: "#020b18",
            animation: "chatSlideUp 0.2s ease-out",
            overflow: "hidden",
          }}
          className="chat-widget-panel"
        >
          {/* Subtle circuit radial glow */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse 80% 50% at 50% 100%, rgba(59,130,246,0.07) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />

          {/* Header */}
          <div
            style={{
              background: "#030f20",
              borderBottom: "1px solid rgba(59,130,246,0.2)",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  display: "inline-block",
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: "#4ade80",
                  boxShadow: "0 0 6px #4ade80",
                }}
              />
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "#38bdf8",
                }}
              >
                Terra — 2-bit Assistant
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                background: "none",
                border: "none",
                color: "#64748b",
                cursor: "pointer",
                fontSize: "18px",
                lineHeight: 1,
                padding: "2px 4px",
                borderRadius: "4px",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#e2e8f0")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}
              aria-label="Close chat"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(59,130,246,0.2) transparent",
            }}
          >
            {booting ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: "8px", fontFamily: "monospace", fontSize: "13px", color: "#38bdf8", padding: "8px" }}>
                <span style={{ animation: "chatBoot 0.3s ease-out" }}>{">"} Booting Terra v2.0...</span>
                <span style={{ animation: "chatBoot 0.3s ease-out 0.2s both" }}>{">"} Loading knowledge base...</span>
                <span style={{ animation: "chatBoot 0.3s ease-out 0.4s both" }}>{">"} <span style={{ color: "#4ade80" }}>Ready.</span></span>
              </div>
            ) : null}

            {!booting && (
              <>
                <div style={{ display: "flex", justifyContent: "flex-start" }}>
                  <div style={{ maxWidth: "82%", padding: "9px 13px", borderRadius: "12px 12px 12px 2px", fontSize: "14px", lineHeight: "1.5", color: "#f1f5f9", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {getGreeting(pathname)}
                  </div>
                </div>
                {messages.length === 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {["What do you build?", "See pricing", "I have a project idea", "View portfolio", "Tell me about menus"].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          const next: Message[] = [{ role: "user", content: chip }];
                          setMessages(next);
                          callApi(next);
                        }}
                        style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: "20px", padding: "5px 12px", fontSize: "12px", color: "#93c5fd", cursor: "pointer", transition: "background 0.15s, border-color 0.15s" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(59,130,246,0.22)"; e.currentTarget.style.borderColor = "rgba(59,130,246,0.55)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(59,130,246,0.1)"; e.currentTarget.style.borderColor = "rgba(59,130,246,0.3)"; }}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {!booting && messages.map((m, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "82%",
                    padding: "9px 13px",
                    borderRadius: m.role === "user" ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                    fontSize: "14px",
                    lineHeight: "1.5",
                    color: m.error ? "#fca5a5" : "#f1f5f9",
                    background: m.error
                      ? "rgba(239,68,68,0.08)"
                      : m.role === "user"
                      ? "rgba(59,130,246,0.2)"
                      : "rgba(255,255,255,0.04)",
                    border: m.error
                      ? "1px solid rgba(239,68,68,0.3)"
                      : m.role === "user"
                      ? "1px solid rgba(59,130,246,0.4)"
                      : "1px solid rgba(255,255,255,0.08)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  <MessageContent text={m.content} />
                  {m.error && i === messages.length - 1 && (
                    <button
                      type="button"
                      onClick={retry}
                      disabled={loading}
                      style={{
                        display: "block",
                        marginTop: "8px",
                        background: "none",
                        border: "1px solid rgba(239,68,68,0.4)",
                        borderRadius: "6px",
                        padding: "4px 10px",
                        fontSize: "12px",
                        color: "#fca5a5",
                        cursor: "pointer",
                        opacity: loading ? 0.5 : 1,
                      }}
                    >
                      Try again
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: "12px 12px 12px 2px",
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    display: "flex",
                    gap: "5px",
                    alignItems: "center",
                  }}
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      style={{
                        display: "inline-block",
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: "#38bdf8",
                        animation: `chatDot 1.2s ease-in-out ${i * 0.2}s infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input row */}
          <div
            style={{
              borderTop: "1px solid rgba(59,130,246,0.15)",
              padding: "10px 12px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              background: "#030f20",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, 1000))}
                onKeyDown={handleKey}
                placeholder="Ask Terra…"
                disabled={loading}
                style={{
                  flex: 1,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(59,130,246,0.25)",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  fontSize: "14px",
                  color: "#f1f5f9",
                  outline: "none",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "rgba(59,130,246,0.6)";
                  e.currentTarget.style.boxShadow = "0 0 0 2px rgba(59,130,246,0.15)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "rgba(59,130,246,0.25)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
              <button
                type="button"
                onClick={send}
                disabled={loading || !input.trim()}
                style={{
                  background: "rgba(59,130,246,0.2)",
                  border: "1px solid rgba(59,130,246,0.4)",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  color: "#38bdf8",
                  cursor: "pointer",
                  fontSize: "16px",
                  transition: "background 0.2s, box-shadow 0.2s",
                  opacity: loading || !input.trim() ? 0.4 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!loading && input.trim()) {
                    e.currentTarget.style.background = "rgba(59,130,246,0.35)";
                    e.currentTarget.style.boxShadow = "0 0 12px rgba(59,130,246,0.4)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(59,130,246,0.2)";
                  e.currentTarget.style.boxShadow = "none";
                }}
                aria-label="Send"
              >
                ↑
              </button>
            </div>

            {/* Character counter */}
            {input.length > 800 && (
              <div style={{ fontSize: "11px", textAlign: "right", color: input.length > 950 ? "#f87171" : "#fbbf24", marginTop: "-4px" }}>
                {input.length}/1000
              </div>
            )}

            {/* Human handoff link */}
            <a
              href={buildWhatsAppUrl(messages)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: "11px",
                color: "#4fc3f7",
                opacity: 0.6,
                textAlign: "center",
                textDecoration: "none",
                transition: "opacity 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.6")}
            >
              Chat with a human →
            </a>
          </div>
        </div>
      )}

      {/* Toggle button */}
      <button
        type="button"
        onClick={() => setOpen((v) => { if (!v) playOpenSound(); return !v; })}
        aria-label={open ? "Close chat" : "Open chat"}
        className={loading ? "chat-toggle-pulsing" : ""}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          zIndex: 60,
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          background: "#020b18",
          border: "1px solid rgba(59,130,246,0.45)",
          boxShadow: "0 0 16px rgba(59,130,246,0.25), 0 4px 16px rgba(0,0,0,0.5)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "box-shadow 0.2s, transform 0.2s",
          color: "white",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow =
            "0 0 28px rgba(59,130,246,0.55), 0 4px 20px rgba(0,0,0,0.6)";
          e.currentTarget.style.transform = "scale(1.06)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow =
            "0 0 16px rgba(59,130,246,0.25), 0 4px 16px rgba(0,0,0,0.5)";
          e.currentTarget.style.transform = "scale(1)";
        }}
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M5 5l10 10M15 5L5 15" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            {/* Antenna */}
            <line x1="12" y1="3" x2="12" y2="6" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            <circle cx="12" cy="2.5" r="1.2" fill="white"/>
            {/* Head */}
            <rect x="3" y="6" width="18" height="13" rx="2.5" stroke="white" strokeWidth="1.8"/>
            {/* Eyes */}
            <circle cx="8.5" cy="12" r="1.8" fill="white"/>
            <circle cx="15.5" cy="12" r="1.8" fill="white"/>
            {/* Mouth */}
            <rect x="8" y="15.5" width="8" height="1.5" rx="0.75" fill="white"/>
          </svg>
        )}
      </button>

      <style>{`
        @keyframes chatSlideUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes chatDot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40%            { transform: scale(1);   opacity: 1;   }
        }
        @keyframes chatBoot {
          from { opacity: 0; transform: translateX(-6px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes chatPulse {
          0%, 100% { box-shadow: 0 0 16px rgba(59,130,246,0.25), 0 4px 16px rgba(0,0,0,0.5); }
          50%       { box-shadow: 0 0 36px rgba(59,130,246,0.7), 0 4px 20px rgba(0,0,0,0.6); }
        }
        .chat-toggle-pulsing {
          animation: chatPulse 1.2s ease-in-out infinite !important;
        }
        @media (max-width: 400px) {
          .chat-widget-panel {
            width: calc(100vw - 32px) !important;
            right: 16px !important;
          }
        }
      `}</style>
    </>
  );
}
