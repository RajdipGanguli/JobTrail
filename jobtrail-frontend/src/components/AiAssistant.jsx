import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, RefreshCw, MessageSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAsk } from "../hooks/useAsk";
import { useDeviceMotionPrefs } from "../hooks/useDeviceMotionPrefs";
import RollingText from "./landing/RollingText";

const QUICK_ACTIONS = [
  {
    label: "Draft follow-up email",
    prompt:
      "Help me write a concise post-interview thank you and follow-up email to the hiring manager.",
  },
  {
    label: "STAR interview tip",
    prompt:
      "Give me 3 top tips for answering 'Tell me about a time you resolved a difficult technical disagreement' using STAR framework.",
  },
  {
    label: "Pipeline cadence",
    prompt:
      "How should I structure and prioritize my current job search pipeline this week?",
  },
];

export default function AiAssistant() {
  const { user } = useAuth();
  const { isOpen, closeAsk, toggleAsk, pillHandlesAsk } = useAsk();
  const { prefersReducedMotion } = useDeviceMotionPrefs();
  const location = useLocation();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const msgCounterRef = useRef(1);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Ask about follow-up emails, interview prep notes, or how to prioritize your applications this week.",
      time: "Now",
    },
  ]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView?.({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      inputRef.current?.focus();
    }
  }, [isOpen, messages, isTyping, prefersReducedMotion]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        closeAsk();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeAsk]);

  const generateAiReply = (query) => {
    const q = query.toLowerCase();

    if (q.includes("follow-up") || q.includes("thank you") || q.includes("email")) {
      return (
        "Here is a concise post-interview follow-up template:\n\n" +
        "Subject: Thank you - [Role Title] Interview - [Your Name]\n\n" +
        "Hi [Interviewer Name],\n\n" +
        "Thank you for your time today discussing the [Role Title] position. I enjoyed learning about [specific project or challenge discussed].\n\n" +
        "Our conversation reinforced my interest in joining [Company Name]. Let me know if you need any additional work samples.\n\n" +
        "Best regards,\n" +
        (user?.name || "[Your Name]")
      );
    }

    if (q.includes("star") || q.includes("interview tip") || q.includes("disagreement") || q.includes("question")) {
      return (
        "STAR framework structure for behavioral rounds:\n\n" +
        "1. Situation (15%): Set the scene briefly—team, scope, and constraints.\n" +
        "2. Task (15%): Name the conflict or technical tradeoff.\n" +
        "3. Action (50%): Detail the steps you took, benchmarks, and consensus.\n" +
        "4. Result (20%): Quantify the outcome."
      );
    }

    if (q.includes("pipeline") || q.includes("status") || q.includes("prioritize")) {
      return (
        "A steady weekly cadence:\n\n" +
        "• Mon–Tue: Add tailored applications to Applied.\n" +
        "• Wed: Follow up on Applied roles older than 7 days.\n" +
        "• Thu: Review interview notes on each active card.\n" +
        "• Fri: Check response rate across roles and sources."
      );
    }

    if (q.includes("salary") || q.includes("negotiat") || q.includes("compensation") || q.includes("offer")) {
      return (
        "Comparing offers:\n\n" +
        "1. Line up base, sign-on bonus, and equity vesting side by side.\n" +
        "2. Ask for written comp details before countering.\n" +
        "3. Reference active timelines directly if you have concurrent loops."
      );
    }

    return (
      `For "${query}", focus on specific outcomes, keep interviewer notes attached to the card, and log your next follow-up date.\n\n` +
      "Ask if you want a follow-up email draft, STAR prep, or offer comparison checklist."
    );
  };

  const nextId = () => {
    msgCounterRef.current += 1;
    return `msg-${msgCounterRef.current}`;
  };

  const handleSend = async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text || isTyping) return;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMessage = {
      id: nextId(),
      role: "user",
      text,
      time: nowLabel,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    const apiKey = import.meta.env.VITE_AI_API_KEY;

    if (apiKey) {
      try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
              { role: "system", content: "You are a concise job application assistant." },
              { role: "user", content: text },
            ],
          }),
        });
        const data = await response.json();
        const replyText = data.choices?.[0]?.message?.content || generateAiReply(text);

        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            text: replyText,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setIsTyping(false);
        return;
      } catch {
        // Fallback to built-in response generator
      }
    }

    setTimeout(() => {
      const replyText = generateAiReply(text);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "assistant",
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setIsTyping(false);
    }, 550);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        text: "Conversation cleared. Ask about your applications, follow-ups, or interviews.",
        time: "Now",
      },
    ]);
  };

  const isSheetRoute = ["/login", "/signup", "/terms", "/privacy"].includes(
    location.pathname
  );
  const showFloatingTrigger = !pillHandlesAsk && !isSheetRoute && !isOpen;

  return (
    <>
      {showFloatingTrigger && (
        <div
          className="fixed right-6 z-40"
          style={{ bottom: "calc(1.5rem + env(safe-area-inset-bottom))" }}
        >
          <button
            type="button"
            onClick={toggleAsk}
            aria-label="Open Ask panel"
            className="rolling-trigger h-12 px-6 rounded-full bg-graphite text-cloud border border-cloud-border hover:border-sunshine transition-colors inline-flex items-center gap-2.5 text-sm font-medium focus-sunshine cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-cloud shrink-0" aria-hidden="true" />
            <RollingText>Ask</RollingText>
          </button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Ask about your applications"
            drag={!prefersReducedMotion ? "x" : false}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 420 }}
            dragElastic={{ left: 0, right: 0.25 }}
            onDragEnd={(_, info) => {
              if (info.offset.x > 100 || info.velocity.x > 300) {
                closeAsk();
              }
            }}
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[400px] bg-graphite-raised border-l border-cloud-border flex flex-col overflow-hidden text-cloud shadow-2xl will-change-transform"
          >
            <div className="px-5 py-4 bg-graphite border-b border-cloud-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-sunshine" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-display font-semibold text-cloud leading-none">
                    Ask
                  </h2>
                  <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-cloud-muted mt-1">
                    Drag right or Esc to close
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-cloud-muted hover:text-cloud rounded-full hover:bg-graphite-surface transition-colors focus-sunshine cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeAsk}
                  title="Close"
                  aria-label="Close Ask panel"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-cloud-muted hover:text-cloud rounded-full hover:bg-graphite-surface transition-colors focus-sunshine cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 text-sm">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 leading-relaxed whitespace-pre-wrap text-xs sm:text-sm ${
                        isUser
                          ? "bg-sunshine text-graphite font-medium rounded-2xl rounded-br-sm"
                          : "bg-graphite text-cloud rounded-2xl rounded-bl-sm border border-cloud-border"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="font-mono text-[10px] text-cloud-muted mt-1 px-1 tabular-nums">
                      {msg.time}
                    </span>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-center gap-1.5 bg-graphite p-3 rounded-2xl rounded-bl-sm w-16 border border-cloud-border">
                  <span className="w-1.5 h-1.5 rounded-full bg-cloud-muted animate-pulse" />
                  <span className="w-1.5 h-1.5 rounded-full bg-sunshine animate-pulse [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cloud-muted animate-pulse [animation-delay:0.3s]" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-3 py-2 border-t border-cloud-border bg-graphite flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {QUICK_ACTIONS.map((action, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(action.prompt)}
                  className="min-h-[36px] text-[11px] font-medium text-cloud-muted hover:text-cloud bg-graphite-raised border border-cloud-border hover:border-cloud-outline rounded-full px-3 py-1 whitespace-nowrap transition-colors focus-sunshine cursor-pointer shrink-0"
                >
                  {action.label}
                </button>
              ))}
            </div>

            <div
              className="p-3 bg-graphite-raised border-t border-cloud-border shrink-0"
              style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2 bg-graphite border border-cloud-border rounded-full pl-4 pr-1.5 py-1.5 focus-within:border-sunshine transition-colors"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about your applications"
                  className="w-full bg-transparent border-none text-sm text-cloud placeholder:text-cloud-muted focus:outline-none py-1"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                  className="min-w-[40px] min-h-[40px] rounded-full bg-sunshine text-graphite disabled:opacity-40 inline-flex items-center justify-center transition-opacity focus-sunshine cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
