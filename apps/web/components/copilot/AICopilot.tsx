"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Role, CopilotResponse, CopilotToolCall } from "../../lib/types";
import { api } from "../../lib/api";
import { 
  Bot, Send, User, ChevronDown, ChevronUp, 
  Terminal, ShieldAlert 
} from "lucide-react";

interface AICopilotProps {
  activeRole: Role;
  selectedKpiId: string;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
}

interface MessageItem {
  id: string;
  sender: "user" | "copilot";
  content?: string;
  response?: CopilotResponse;
  timestamp: string;
}

export const AICopilot: React.FC<AICopilotProps> = ({
  activeRole,
  selectedKpiId,
  initialPrompt,
  onClearInitialPrompt
}) => {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [expandedToolsMap, setExpandedToolsMap] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "msg_init",
          sender: "copilot",
          content: `Hello ${activeRole}! I am KAIROS Decision Copilot. All quantitative claims and numbers are strictly verified against deterministic analytical engines and governed SQL lineage. How can I assist your investigation?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, [activeRole, messages.length]);

  // Handle initial prompt from other screens
  useEffect(() => {
    if (initialPrompt) {
      handleSendMessage(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: MessageItem = {
      id: `usr_${Date.now()}`,
      sender: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const resp = await api.sendCopilotMessage(text, activeRole, "usr_ceo", selectedKpiId);
      const botMsg: MessageItem = {
        id: `bot_${Date.now()}`,
        sender: "copilot",
        response: resp,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error("Copilot error", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleToolTrace = (msgId: string) => {
    setExpandedToolsMap(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] bg-surface-card border border-border rounded-xl overflow-hidden shadow-2xl">
      {/* Copilot Header */}
      <div className="px-5 py-3.5 border-b border-border bg-surface flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center shadow-glow-cyan/50">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-100">KAIROS AI Decision Copilot</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-700/50 font-mono">
                Persona: {activeRole}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Strict zero-hallucination tool calling with auditable citations</p>
          </div>
        </div>

        <div className="text-[11px] font-mono text-slate-400 hidden sm:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Deterministic Tool Pipeline Active</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {messages.map((msg, msgIdx) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className={`flex gap-3 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.sender === "copilot" && (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-600 to-indigo-600 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-md">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div className={`max-w-3xl space-y-2.5 ${msg.sender === "user" ? "items-end" : "items-start"}`}>
              {/* Message Bubble */}
              <div
                className={`p-4 rounded-xl text-xs leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-tr-none shadow-md"
                    : "bg-surface-elevated border border-border text-slate-200 rounded-tl-none space-y-3"
                }`}
              >
                {msg.content && <p>{msg.content}</p>}

                {/* Structured Copilot Response */}
                {msg.response && (
                  <div className="space-y-3">
                    {/* Abstention Card (Scenario C) */}
                    {msg.response.abstention_flag && (
                      <div className="p-3.5 rounded-lg bg-purple-950/60 border border-purple-700/60 space-y-2 text-purple-200">
                        <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-purple-300">
                          <ShieldAlert className="w-4 h-4 text-purple-400" />
                          Mandatory Evidence Abstention Guardrail
                        </div>
                        <p className="text-xs">{msg.response.summary}</p>
                      </div>
                    )}

                    {/* Standard Narrative Summary */}
                    {!msg.response.abstention_flag && (
                      <p className="text-slate-100 font-medium text-xs leading-relaxed">
                        {msg.response.summary}
                      </p>
                    )}

                    {/* Key Findings List */}
                    {msg.response.key_findings.length > 0 && (
                      <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5 font-mono text-[11px]">
                        <div className="text-slate-400 font-bold uppercase text-[10px]">Verified Analytical Evidence:</div>
                        {msg.response.key_findings.map((f, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-slate-300">
                            <span className="text-cyan-400">✓</span>
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Uncertainty & Guardrail Disclaimers */}
                    {msg.response.uncertainty.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-800/40 text-[11px] font-mono text-amber-300 space-y-1">
                        <div className="text-[10px] uppercase font-bold text-amber-400">Evidence Uncertainty & Gaps:</div>
                        {msg.response.uncertainty.map((u, i) => (
                          <p key={i}>• {u}</p>
                        ))}
                      </div>
                    )}

                    {/* Recommended Actions */}
                    {msg.response.recommended_actions.length > 0 && (
                      <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-[11px] font-mono space-y-1 text-emerald-300">
                        <div className="text-[10px] uppercase font-bold text-emerald-400">Prescribed Actions ({msg.response.persona_adaptation_applied}):</div>
                        {msg.response.recommended_actions.map((a, i) => (
                          <p key={i}>→ {a}</p>
                        ))}
                      </div>
                    )}

                    {/* Evidence Citations */}
                    {msg.response.evidence_ids.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono text-slate-400 pt-1">
                        <span>Citations:</span>
                        {msg.response.evidence_ids.map(e => (
                          <span key={e} className="px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                            [{e}]
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Tool Execution Trace Inspector Accordion */}
              {msg.response && msg.response.tool_calls_executed && (
                <div className="text-[11px] font-mono">
                  <button
                    onClick={() => toggleToolTrace(msg.id)}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-400 transition-colors py-0.5 px-1"
                  >
                    <Terminal className="w-3 h-3 text-cyan-400" />
                    <span>{msg.response.tool_calls_executed.length} Analytical Tools Executed</span>
                    {expandedToolsMap[msg.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    <span className="text-[10px] text-slate-500 ml-1">
                      ({msg.response.telemetry.total_latency_ms}ms • {msg.response.telemetry.input_tokens + msg.response.telemetry.output_tokens} tok)
                    </span>
                  </button>

                  {expandedToolsMap[msg.id] && (
                    <div className="mt-2 p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-[11px] animate-in fade-in">
                      <div className="text-[10px] uppercase text-slate-500 font-bold border-b border-slate-800 pb-1">
                        Deterministic Tool Orchestration Sequence:
                      </div>
                      {msg.response.tool_calls_executed.map((tc, i) => (
                        <div key={i} className="p-2 rounded bg-slate-900 border border-slate-800/80 space-y-1">
                          <div className="flex items-center justify-between text-cyan-300 font-bold">
                            <span>#{i + 1} {tc.tool}()</span>
                            <span className="text-slate-500 text-[10px]">{tc.latency_ms}ms</span>
                          </div>
                          <div className="text-slate-400 text-[10px]">
                            args: <code className="text-slate-300">{JSON.stringify(tc.arguments)}</code>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {msg.sender === "user" && (
              <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </motion.div>
        ))}

        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center gap-3"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-600 to-indigo-600 flex items-center justify-center text-white shrink-0 animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3 rounded-xl bg-surface-elevated border border-border text-xs font-mono text-cyan-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>Orchestrating analytical tools & synthesizing persona narrative...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Preset Query Chips */}
      <div className="px-4 py-2 bg-surface/50 border-t border-border flex items-center gap-2 overflow-x-auto text-[11px] font-mono">
        <span className="text-slate-500 shrink-0">Suggestions:</span>
        {[
          "Why did revenue decline?",
          "Explain Gross Margin mix shift",
          "Why is AI adoption at 23%?",
          "What is the cross-source reconciliation discrepancy?",
          "What actions can we take within budget limits?"
        ].map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-border text-slate-300 hover:text-cyan-300 transition-all shrink-0 whitespace-nowrap"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3 bg-surface border-t border-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask KAIROS as ${activeRole} (e.g. 'Why did revenue decline?')...`}
            className="flex-1 px-4 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-cyan-500 focus:outline-none text-xs text-slate-100 placeholder-slate-500 font-sans"
          />
          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-medium text-xs flex items-center gap-1.5 disabled:opacity-50 transition-all shadow-glow-cyan"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
