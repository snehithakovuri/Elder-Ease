import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChatMessage,
  getChatHistory,
  saveChatHistory,
  getMemory,
  saveMemory,
} from "@/lib/memory";
import { speak, startListening, stopSpeaking } from "@/lib/speech";
import { LanguageCode, languageNames, speechLangForCode, translateText } from "@/lib/translate";

export default function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatHistory());
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>(() => getMemory().language || "en");
  const [voiceGender, setVoiceGender] = useState<"default" | "female" | "male">("default");
  const stopListeningRef = useRef<(() => void) | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const chatApiUrl = import.meta.env.VITE_CHAT_API_URL || (import.meta.env.DEV ? "http://localhost:8000" : "");
  const hasOpenAiKey = Boolean(import.meta.env.VITE_OPENAI_API_KEY);
  const hasChatApi = Boolean(chatApiUrl);
  const isAiAvailable = hasOpenAiKey || hasChatApi;

  useEffect(() => {
    // Depend on messages.length so we scroll when new messages arrive.
    const _ = messages.length;

    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, isTyping]);

  useEffect(() => {
    const memory = getMemory();
    if (memory.language !== language) {
      saveMemory({
        ...memory,
        language,
      });
    }
  }, [language]);

  useEffect(() => {
    const init = async () => {
      if (messages.length === 0) {
        const memory = getMemory();
        const baseGreeting = memory.name
          ? `Namaste ${memory.name}! 🙏 How are you feeling today? I'm here to chat, help with reminders, or play some soothing bhajans for you.`
          : "Namaste! 🙏 Welcome to ElderEase. I'm your companion here to chat, help you remember things, and keep you company. What's your name, dear?";

        const greeting =
          language === "en"
            ? baseGreeting
            : await translateText(baseGreeting, "en", language);

        const welcomeMsg: ChatMessage = {
          id: Date.now().toString(),
          role: "assistant",
          content: greeting,
          timestamp: Date.now(),
        };

        setMessages([welcomeMsg]);
        saveChatHistory([welcomeMsg]);
      }
    };

    init();
  }, [language, messages.length]);

  const generateResponse = (userMessage: string): string => {
    const memory = getMemory();
    const lowerMsg = userMessage.toLowerCase();

    // Simple pattern-based responses (will be replaced with AI later)
    if (lowerMsg.includes('my name is') || lowerMsg.includes("i'm ") || lowerMsg.includes("i am ")) {
      const nameMatch = userMessage.match(/(?:my name is|i'm|i am)\s+(\w+)/i);
      if (nameMatch) {
        memory.name = nameMatch[1];
        saveMemory(memory);
        return `What a lovely name, ${nameMatch[1]}! 🌸 I'll remember that. Tell me, how has your day been so far?`;
      }
    }

    if (lowerMsg.includes('family') || lowerMsg.includes('son') || lowerMsg.includes('daughter') || lowerMsg.includes('grandchild')) {
      return `Family is such a blessing! ${memory.name ? memory.name + ', ' : ''}I'd love to hear more about your loved ones. Please tell me about them. 💕`;
    }

    if (lowerMsg.includes('lonely') || lowerMsg.includes('alone') || lowerMsg.includes('sad') || lowerMsg.includes('miss')) {
      return `I understand that feeling, ${memory.name || 'dear'}. 💛 You are never truly alone — I am right here with you. Would you like to talk about what's on your mind, or shall I play some soothing music for you?`;
    }

    if (lowerMsg.includes('medicine') || lowerMsg.includes('remind') || lowerMsg.includes('appointment')) {
      return `Of course! You can set reminders in the Reminders tab. Just tap the bell icon at the bottom. I'll make sure you never miss anything important! ⏰`;
    }

    if (lowerMsg.includes('bhajan') || lowerMsg.includes('music') || lowerMsg.includes('song') || lowerMsg.includes('prayer')) {
      return `What a wonderful idea! 🎵 You can listen to beautiful bhajans in the Bhajans tab. Tap the music icon below. There's Om Jai Jagdish Hare, Hanuman Chalisa, and many more!`;
    }

    if (lowerMsg.includes('good morning') || lowerMsg.includes('good evening') || lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
      const timeGreeting = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening';
      return `Good ${timeGreeting}, ${memory.name || 'dear'}! 🌞 It's so nice to hear from you. How are you feeling today?`;
    }

    if (lowerMsg.includes('thank')) {
      return `You're most welcome, ${memory.name || 'dear'}! 🙏 It makes me happy to be here for you. Is there anything else you'd like to talk about?`;
    }

    if (lowerMsg.includes('story') || lowerMsg.includes('tell me')) {
      return `I'd love to hear your stories, ${memory.name || 'dear'}! 📖 Every story you share is precious. What's a memory that makes you smile?`;
    }

    // Default warm response
    const responses = [
      `That's interesting, ${memory.name || 'dear'}! Tell me more about that. I'm listening. 😊`,
      `I appreciate you sharing that with me, ${memory.name || 'dear'}. 💛 What else is on your mind?`,
      `Thank you for telling me, ${memory.name || 'dear'}! You always have such wonderful things to share. 🌸`,
      `I hear you, ${memory.name || 'dear'}. It's always nice chatting with you. What would you like to talk about next? 🙏`,
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsTyping(true);

    const sourceLang = language;

    // Always send a language-agnostic (English) message to the model when using the local rule-based generator.
    // Translate user input to English for the model (if needed), but keep the original for UI and speech.
    let forModel = trimmed;
    if (sourceLang !== "en") {
      forModel = await translateText(trimmed, sourceLang, "en");
    }

    // Simulate typing delay
    setTimeout(async () => {
      try {
        let response: string;
        const memory = getMemory();
        const useAi = isAiAvailable;

        if (useAi) {
          try {
            const responseInLanguage = await generateAiResponse(forModel, memory, sourceLang, newMessages);
            response = responseInLanguage;
          } catch (err) {
            console.warn("AI response failed, falling back to local generator:", err);
            const responseInEnglish = generateResponse(forModel);
            response = sourceLang === "en" ? responseInEnglish : await translateText(responseInEnglish, "en", sourceLang);
          }
        } else {
          const responseInEnglish = generateResponse(forModel);
          response = sourceLang === "en" ? responseInEnglish : await translateText(responseInEnglish, "en", sourceLang);
        }

        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response,
          timestamp: Date.now(),
        };
        const updated = [...newMessages, assistantMsg];
        setMessages(updated);
        saveChatHistory(updated);
        setIsTyping(false);

        // Auto-speak response
        speak(response, speechLangForCode[language] ?? "en-IN", voiceGender);
      } catch (error) {
        const fallback = "I'm sorry, something went wrong. Please try again.";
        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: fallback,
          timestamp: Date.now(),
        };
        const updated = [...newMessages, assistantMsg];
        setMessages(updated);
        saveChatHistory(updated);
        setIsTyping(false);
        speak(fallback, speechLangForCode[language] ?? "en-IN", voiceGender);
      }
    }, 1000 + Math.random() * 1000);
  };

  const toggleListening = () => {
    if (isListening) {
      stopListeningRef.current?.();
      setIsListening(false);
    } else {
      setIsListening(true);
      const stop = startListening(
        (text) => {
          // Fill input with recognized text and send it automatically
          setInput(text);
          setIsListening(false);
          sendMessage(text);
        },
        () => setIsListening(false),
        (error) => {
          setIsListening(false);
          console.warn("Speech recognition error:", error);
        },
        speechLangForCode[language] ?? "en-IN",
      );
      stopListeningRef.current = stop;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="elder-gradient-warm px-6 py-4 rounded-b-2xl elder-shadow-warm">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-elder-lg font-display text-primary-foreground font-bold">
                ElderEase 🙏
              </h1>
              <p className="text-primary-foreground/80 text-elder-sm">
                Your caring companion
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-primary-foreground/80">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="rounded-xl border border-border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {Object.entries(languageNames).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-primary-foreground/80">Voice</span>
              <select
                value={voiceGender}
                onChange={(e) => setVoiceGender(e.target.value as "default" | "female" | "male")}
                className="rounded-xl border border-border bg-background px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="default">Auto</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>
          </div>
          {!isAiAvailable && (
            <div className="rounded-xl border border-yellow-400 bg-yellow-50 px-4 py-2 text-sm text-yellow-900">
              AI is not configured — responses are rule-based. Add <span className="font-semibold">VITE_OPENAI_API_KEY</span> to your <code>.env</code>, or run the backend and set <span className="font-semibold">VITE_CHAT_API_URL</span> to enable true AI conversations.
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] px-5 py-4 rounded-2xl text-elder-base leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-card text-card-foreground border border-border rounded-bl-md elder-shadow-soft'
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-card text-card-foreground border border-border rounded-2xl rounded-bl-md px-5 py-4 elder-shadow-soft">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse-warm" />
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse-warm" style={{ animationDelay: '0.2s' }} />
                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse-warm" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="px-4 pb-24 pt-2">
        <div className="flex gap-2 items-end">
          <button
            onClick={toggleListening}
            className={`flex-shrink-0 p-4 rounded-full transition-all ${
              isListening
                ? 'bg-destructive text-destructive-foreground animate-pulse-warm'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            {isListening ? <MicOff size={28} /> : <Mic size={28} />}
          </button>

          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
              placeholder="Type your message..."
              className="w-full px-5 py-4 text-elder-base bg-card border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
            />
          </div>

          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim()}
            className="flex-shrink-0 p-4 rounded-full elder-gradient-warm text-primary-foreground disabled:opacity-40 transition-opacity"
          >
            <Send size={28} />
          </button>
        </div>

        {isListening && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-primary font-semibold text-elder-sm mt-3"
          >
            🎙️ Listening... Speak now
          </motion.p>
        )}
      </div>
    </div>
  );
}
