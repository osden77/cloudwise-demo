import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, User, Key } from 'lucide-react';
import { mockCopilotResponses } from '../data/mockData';
import { askCopilot } from '../api/claudeApi';

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: 'user',
    text: "Why did my bill spike last week?",
  },
  {
    id: 2,
    role: 'ai',
    text: "**Bill Spike Analysis — Last Week (+34%)**\n\n• **EC2 costs surged +52%** — 3 new instances launched in us-east-1a on March 12th, none terminated\n• **RDS storage doubled** — automated backups retention extended from 7 → 35 days\n• **Root cause:** Untagged dev environment left running over the weekend\n\n**Recommended fix:** Stop the 3 idle EC2 instances immediately → **saves $1,240/mo**. Review RDS backup retention policy → **saves $290/mo**.\n\n*Total recoverable: ~$1,530/mo*",
  },
];

const SUGGESTED_CHIPS = [
  "What's my most expensive service?",
  "How can I reduce EC2 costs?",
  "Show me orphaned resources?",
  "What would I save if I rightsized my RDS?",
];

function renderMarkdown(text) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-2" />;

    // Replace **bold** with strong tags
    const renderLine = (raw) => {
      const parts = raw.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
      return parts.map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={j} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={j} className="text-slate-300 italic">{part.slice(1, -1)}</em>;
        }
        return <span key={j}>{part}</span>;
      });
    };

    if (line.startsWith('• ') || line.startsWith('- ')) {
      const content = line.slice(2);
      return (
        <div key={i} className="flex gap-2 text-slate-300 text-sm leading-relaxed">
          <span className="text-blue-400 flex-shrink-0 mt-0.5">•</span>
          <span>{renderLine(content)}</span>
        </div>
      );
    }

    const isHeading = /^\*\*[^*]+\*\*$/.test(line.trim()) || line.startsWith('**') && line.includes('**') && !line.includes('→');

    return (
      <p key={i} className="text-slate-300 text-sm leading-relaxed">
        {renderLine(line)}
      </p>
    );
  });
}

function Message({ msg }) {
  if (msg.role === 'user') {
    return (
      <div className="flex gap-3 justify-end">
        <div className="max-w-xl">
          <div className="bg-blue-600 rounded-2xl rounded-tr-sm px-4 py-3">
            <p className="text-white text-sm">{msg.text}</p>
          </div>
        </div>
        <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-slate-300" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="max-w-2xl">
        <div className="bg-slate-700 border border-slate-600 rounded-2xl rounded-tl-sm px-4 py-3 space-y-1">
          {renderMarkdown(msg.text)}
        </div>
      </div>
    </div>
  );
}

export default function AICopilot() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(text) {
    if (!text.trim()) return;
    const userMsg = { id: Date.now(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      let responseText;
      if (apiKey.trim()) {
        responseText = await askCopilot(text, apiKey.trim());
      } else {
        // Check mock responses
        const mockKey = Object.keys(mockCopilotResponses).find(
          k => k.toLowerCase() === text.toLowerCase() || text.toLowerCase().includes(k.toLowerCase().slice(0, 20))
        );
        await new Promise(r => setTimeout(r, 800));
        if (mockKey) {
          responseText = mockCopilotResponses[mockKey];
        } else {
          responseText = "💡 Enter your Anthropic API key above to enable live AI responses. (This is a demo — mock responses are shown by default.)";
        }
      }
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', text: responseText }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        text: `**Error:** ${err.message}. Please check your API key and try again.`
      }]);
    } finally {
      setLoading(false);
    }
  }

  function handleChip(chip) {
    sendMessage(chip);
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="flex flex-col h-full p-6 gap-4" style={{ height: 'calc(100vh - 130px)' }}>
      {/* API Key input */}
      <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2">
        <Key className="w-4 h-4 text-slate-500 flex-shrink-0" />
        <input
          type="password"
          value={apiKey}
          onChange={e => setApiKey(e.target.value)}
          placeholder="Enter Anthropic API key for live AI responses"
          className="flex-1 bg-transparent text-slate-300 text-sm placeholder-slate-600 outline-none"
        />
        {apiKey && (
          <span className="text-xs text-green-400 bg-green-500/10 border border-green-500/30 rounded-full px-2 py-0.5 flex-shrink-0">
            Live AI
          </span>
        )}
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {messages.map(msg => (
          <Message key={msg.id} msg={msg} />
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-slate-700 border border-slate-600 rounded-2xl rounded-tl-sm px-4 py-3">
              <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_CHIPS.map(chip => (
          <button
            key={chip}
            onClick={() => handleChip(chip)}
            disabled={loading}
            className="text-xs bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-300 border border-slate-600 hover:border-slate-500 rounded-full px-3 py-1.5 transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about your AWS costs..."
          disabled={loading}
          className="flex-1 bg-slate-800 border border-slate-700 focus:border-blue-500 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl px-4 py-3 transition-colors flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          <span className="text-sm font-medium">Ask</span>
        </button>
      </form>
    </div>
  );
}
