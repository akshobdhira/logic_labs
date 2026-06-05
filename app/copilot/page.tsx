'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'agent';
  content: string;
}

const HARDCODED: Record<string, string> = {
  'Which building wastes most?':
    'LC2 Block is your highest waste building at ₹2,29,522 this semester — 72% of total campus waste. The main issue: ACs running Friday 6-9pm with zero classes scheduled, wasting ₹4,200 every week. Recommended action: Set AC auto-shutoff at 6:30pm. Annual saving: ₹50,400.',
  'Explain LC2 anomaly':
    'On Fridays between 6pm-9pm, LC2 Block consumes near-peak energy (246 kWh) despite having zero scheduled classes. This suggests ACs and lights are not being switched off after the last session. This single anomaly wastes ₹4,200/week = ₹2,18,400/year if unaddressed.',
  'How to save ₹1 lakh?':
    'Three actions to save over ₹1 lakh annually: 1) LC2 AC shutoff at 6pm → ₹50,400/year. 2) Close LC2 during semester break → ₹47,333/year. Combined = ₹97,733/year. Add Friday class consolidation into LC1 → total exceeds ₹1,26,533/year.',
  'Best quick win?':
    'Quickest win: Change LC2 AC shutdown schedule from 8pm to 6:30pm. Cost: ₹0. Time to implement: 1 day. Annual saving: ₹50,400. CO₂ reduction: 330 kg/year. This single change addresses your biggest anomaly immediately.',
  'What-if I close LC2 Fridays?':
    'Closing LC2 every Friday would save approximately ₹28,800/year (₹2,400/month). CO₂ reduction: 189 kg/year. Feasibility: Medium — requires consolidating Friday classes into LC1. LC1 has capacity. Implementation: 1 semester of planning. Net result: 9% reduction in total campus energy waste.',
};

const CHIPS = Object.keys(HARDCODED);

function getResponse(input: string): string {
  const trimmed = input.trim();
  if (HARDCODED[trimmed]) return HARDCODED[trimmed];
  const lower = trimmed.toLowerCase();
  if (lower.includes('lc2') || lower.includes('anomaly'))
    return HARDCODED['Explain LC2 anomaly'];
  if (lower.includes('lakh') || lower.includes('lakhs') || lower.includes('save'))
    return HARDCODED['How to save ₹1 lakh?'];
  if (lower.includes('quick') || lower.includes('win'))
    return HARDCODED['Best quick win?'];
  if (lower.includes('friday') || lower.includes('close'))
    return HARDCODED['What-if I close LC2 Fridays?'];
  if (lower.includes('worst') || lower.includes('most waste') || lower.includes('building'))
    return HARDCODED['Which building wastes most?'];
  return "I'm CampusCarbon Copilot, your AI sustainability assistant for Alliance University. I can help you analyze energy waste, explore what-if scenarios, and recommend actions. Try asking: \"Which building wastes most?\" or \"How to save ₹1 lakh?\"";
}

export default function CopilotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isTyping]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { role: 'user', content: text.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((m) => [
        ...m,
        { role: 'agent', content: getResponse(text) },
      ]);
    }, 900);
  };

  const handleChip = (chip: string) => {
    setInput(chip);
    sendMessage(chip);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">🤖 CampusCarbon Copilot</h1>
        <p className="text-gray-400 text-sm">Powered by Microsoft Copilot Studio</p>
      </div>

      {/* Copilot Studio Embed Toggle */}
      <div
        className="rounded-xl p-4"
        style={{ background: '#1E293B', border: '1px solid #334155' }}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-sm font-semibold text-white">Copilot Studio Embed</div>
            <div className="text-xs text-gray-400 mt-0.5">
              Replace <code className="text-blue-400">COPILOT_EMBED_URL</code> in{' '}
              <code className="text-blue-400">app/copilot/page.tsx</code> with your web channel URL
            </div>
          </div>
          <button
            onClick={() => setShowEmbed(!showEmbed)}
            className="px-3 py-1 rounded text-xs font-medium text-white transition-colors"
            style={{ background: showEmbed ? '#374151' : '#2563EB' }}
          >
            {showEmbed ? 'Hide' : 'Show Embed'}
          </button>
        </div>
        {showEmbed && (
          <div
            className="rounded-lg flex items-center justify-center"
            style={{
              background: '#0F172A',
              border: '1px dashed #334155',
              height: 300,
            }}
          >
            {/* Replace the div below with:
                <iframe
                  src="COPILOT_EMBED_URL"
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  title="CampusCarbon Copilot"
                />
            */}
            <div className="text-center text-gray-500 text-sm">
              <div className="text-4xl mb-3">💬</div>
              <div>Copilot Studio agent loads here</div>
              <div className="text-xs mt-1">Set COPILOT_EMBED_URL to activate</div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Window */}
      <div
        className="rounded-xl flex flex-col"
        style={{
          background: '#1E293B',
          border: '1px solid #334155',
          height: '60vh',
          minHeight: 400,
        }}
      >
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full space-y-6 pb-4">
              <div className="text-center">
                <div className="text-4xl mb-2">🤖</div>
                <div className="text-gray-300 font-medium">Ask me anything about campus energy</div>
                <div className="text-gray-500 text-sm mt-1">I know everything about Alliance University&apos;s energy data</div>
              </div>

              {/* Suggestion Chips */}
              <div className="flex flex-wrap gap-2 justify-center max-w-md">
                {CHIPS.map((chip) => (
                  <button
                    key={chip}
                    onClick={() => handleChip(chip)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium text-white transition-colors hover:opacity-90"
                    style={{
                      background: '#0F172A',
                      border: '1px solid #334155',
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'agent' && (
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 mr-2 mt-0.5"
                  style={{ background: '#1d4ed8' }}
                >
                  🤖
                </div>
              )}
              <div
                className="max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed"
                style={
                  msg.role === 'user'
                    ? { background: '#2563EB', color: 'white', borderRadius: '18px 18px 4px 18px' }
                    : {
                        background: '#0F172A',
                        color: '#E2E8F0',
                        borderLeft: '3px solid #3B82F6',
                        borderRadius: '4px 18px 18px 18px',
                      }
                }
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 mr-2 mt-0.5"
                style={{ background: '#1d4ed8' }}
              >
                🤖
              </div>
              <div
                className="px-4 py-3 rounded-xl text-sm"
                style={{
                  background: '#0F172A',
                  borderLeft: '3px solid #3B82F6',
                  borderRadius: '4px 18px 18px 18px',
                }}
              >
                <span className="text-gray-400">Copilot is thinking</span>
                <span className="animate-pulse text-blue-400"> ...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion chips (visible when chatting) */}
        {messages.length > 0 && (
          <div className="px-4 pb-2 flex flex-wrap gap-2 border-t" style={{ borderColor: '#334155' }}>
            <div className="pt-2 flex flex-wrap gap-2">
              {CHIPS.slice(0, 3).map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleChip(chip)}
                  className="px-2.5 py-1 rounded-full text-xs text-gray-300 hover:text-white transition-colors"
                  style={{ background: '#0F172A', border: '1px solid #334155' }}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <div
          className="p-4 border-t"
          style={{ borderColor: '#334155' }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about campus energy, buildings, or savings..."
              className="flex-1 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none"
              style={{
                background: '#0F172A',
                border: '1px solid #334155',
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-40"
              style={{ background: '#2563EB' }}
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
