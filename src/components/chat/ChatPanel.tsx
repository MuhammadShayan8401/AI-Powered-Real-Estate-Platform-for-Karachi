"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import type { ChatMessage } from "@/types";
import { askAssistant } from "@/lib/assistant";
import { KEYS } from "@/lib/storage";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Button } from "@/components/ui/Button";
import { ShimmerText } from "@/components/motion/ShimmerText";

export const CHAT_SUGGESTIONS = ["Compare DHA and Clifton", "Is renting better than buying?", "How do I check an asking price?", "Tell me about Gulshan-e-Iqbal"];
const WELCOME: ChatMessage = { id: "welcome", role: "assistant", text: "Salam! Ask me about areas, buying, renting or price checks." };

/** Chat logic carried over from the old Assistant page (scripted demo replies; no real AI model is connected). */
export function ChatPanel({ autoFocus = false }: { autoFocus?: boolean }) {
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>(KEYS.chat, [WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const list = Array.isArray(messages) && messages.length ? messages : [WELCOME];
  const onlyWelcome = list.length <= 1;
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [list.length, loading]);
  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q) { setError("Please type a question first."); return; }
    setError(""); setInput(""); setLoading(true);
    setMessages((m) => [...(Array.isArray(m) && m.length ? m : [WELCOME]), { id: `u${Date.now()}`, role: "user", text: q }]);
    try {
      const reply = await askAssistant(q);
      setMessages((m) => [...m, { id: `a${Date.now()}`, role: "assistant", text: reply }]);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong, so please try again."); }
    finally { setLoading(false); }
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); void send(input); };

  return (
    <div className="chat-panel">
      <div className="chat__log" role="log" aria-live="polite" aria-label="Conversation">
        {list.map((m) => <div key={m.id} className={`bubble bubble--${m.role}`}>{m.text}</div>)}
        {onlyWelcome && <p className="muted chat__empty">Pick an example or type a question.</p>}
        {loading && <div className="bubble bubble--assistant bubble--typing" aria-label="Assistant is typing"><i /><i /><i /><ShimmerText>Thinking</ShimmerText></div>}
        <div ref={endRef} />
      </div>
      {error && <p className="field__error" role="alert">{error}</p>}
      <div className="chips chat__chips">{CHAT_SUGGESTIONS.map((s) => <button key={s} className="chip" disabled={loading} onClick={() => void send(s)}>{s}</button>)}</div>
      <form className="chat__form" onSubmit={onSubmit}>
        <input ref={inputRef} className="control control--pill" aria-label="Message" placeholder="Type your question" value={input} onChange={(e) => setInput(e.target.value)} disabled={loading} />
        <Button variant="accent" aria-label="Send message" disabled={loading}><Send size={18} /></Button>
      </form>
      <div className="chat__foot"><span className="muted">Demo assistant with scripted replies.</span>{!onlyWelcome && <button className="link-btn" onClick={() => setMessages([WELCOME])}>Clear</button>}</div>
    </div>
  );
}
