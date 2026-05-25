import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Sparkles, 
  User, 
  Globe, 
  BookOpen, 
  Clock, 
  Check, 
  AlertCircle, 
  HelpCircle, 
  Info,
  Layers,
  Sparkle
} from "lucide-react";
import { Message, Treatment, Language } from "./types";
import { TREATMENTS, SUGGESTIONS, WELCOME_MESSAGES, SCENARIOS } from "./data";

export default function App() {
  const [language, setLanguage] = useState<Language>("EN");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      text: WELCOME_MESSAGES.EN,
      sender: "bot",
      timestamp: new Date(),
      timeLabel: "08:27 am"
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showTreatments, setShowTreatments] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("custom");
  const [localTime, setLocalTime] = useState("");
  const [apiStatus, setApiStatus] = useState<{ hasApiKey: boolean | null; loaded: boolean }>({
    hasApiKey: null,
    loaded: false
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chats on change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Fetch server configuration info & check API keys
  useEffect(() => {
    fetch("/api/config")
      .then((res) => {
        if (!res.ok) throw new Error("Server communication issue");
        return res.json();
      })
      .then((data) => {
        setApiStatus({
          hasApiKey: data.hasApiKey,
          loaded: true
        });
      })
      .catch((err) => {
        console.error("Failed to fetch server config:", err);
        setApiStatus({ hasApiKey: false, loaded: true });
      });
  }, []);

  // Set initial formatted clock time based on prompt metadata
  useEffect(() => {
    const formatTimePart = () => {
      // Prompt metadata date helper
      const date = new Date("2026-05-25T01:23:40Z");
      const hrs = date.getUTCHours();
      const mins = date.getUTCMinutes();
      const ampm = hrs >= 12 ? "pm" : "am";
      const displayHours = hrs % 12 === 0 ? 12 : hrs % 12;
      const displayMins = mins < 10 ? `0${mins}` : mins;
      setLocalTime(`${displayHours}:${displayMins} ${ampm}`);
    };
    formatTimePart();
  }, []);

  // Update starting welcome message when language changes if chat is untouched
  useEffect(() => {
    if (messages.length === 1 && (messages[0].id === "init" || messages[0].id === "init-bm")) {
      setMessages([
        {
          id: language === "EN" ? "init" : "init-bm",
          text: WELCOME_MESSAGES[language],
          sender: "bot",
          timestamp: new Date(),
          timeLabel: "08:27 am"
        }
      ]);
    }
  }, [language]);

  // Handle preset scenario loaded
  const handleLoadScenario = (scenId: string) => {
    setSelectedScenarioId(scenId);
    if (scenId === "custom") {
      // Clear to clean start state
      setMessages([
        {
          id: language === "EN" ? "init" : "init-bm",
          text: WELCOME_MESSAGES[language],
          sender: "bot",
          timestamp: new Date(),
          timeLabel: "08:27 am"
        }
      ]);
      return;
    }

    const scenario = SCENARIOS.find((s) => s.id === scenId);
    if (scenario) {
      setLanguage(scenario.language);
      const scenarioMessages: Message[] = scenario.messages.map((m, idx) => ({
        id: `scen-${scenId}-${idx}`,
        text: m.text,
        sender: m.sender,
        timestamp: new Date(),
        timeLabel: m.timeLabel
      }));
      setMessages(scenarioMessages);
    }
  };

  // Helper to format timestamp
  const getFormattedTimeLabel = () => {
    const d = new Date();
    let hrs = d.getHours();
    const mins = d.getMinutes();
    const ampm = hrs >= 12 ? "pm" : "am";
    hrs = hrs % 12;
    hrs = hrs === 0 ? 12 : hrs;
    const minsStr = mins < 10 ? `0${mins}` : mins;
    const hrsStr = hrs < 10 ? `0${hrs}` : hrs;
    return `${hrsStr}:${minsStr} ${ampm}`;
  };

  // Chat message submission
  const handleSendMessage = async (textToSend?: string) => {
    const finalInput = (textToSend || userInput).trim();
    if (!finalInput) return;

    if (!textToSend) {
      setUserInput("");
    }

    // Add user message to UI
    const timeLabel = getFormattedTimeLabel();
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: finalInput,
      sender: "user",
      timestamp: new Date(),
      timeLabel: timeLabel
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((msg) => ({
            sender: msg.sender,
            text: msg.text
          })),
          activeLanguage: language
        })
      });

      if (!response.ok) {
        throw new Error("API return error response");
      }

      const data = await response.json();
      
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        text: data.text,
        sender: "bot",
        timestamp: new Date(),
        timeLabel: getFormattedTimeLabel()
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error("Chat error:", err);
      // Inline custom fallback
      const botMessage: Message = {
        id: `bot-err-${Date.now()}`,
        text: language === "BM" 
          ? "Maaf, terdapat masalah sambungan talian. Bolehkah anda hantar semula atau cuba sebentar lagi?" 
          : "I apologize, but I encountered a connection issue. Could you please send that again or try in a moment?",
        sender: "bot",
        timestamp: new Date(),
        timeLabel: getFormattedTimeLabel()
      };
      setMessages((prev) => [...prev, botMessage]);
    } finally {
      setLoading(false);
      setSelectedScenarioId("custom"); // Set as modified
    }
  };

  // Language toggler
  const handleLangToggle = (lang: Language) => {
    setLanguage(lang);
  };

  // Safe renderer to parse **bold** texts, numbering lists and paragraphs cleanly matching screenshots
  const renderFormattedText = (text: string) => {
    const paragraphs = text.split("\n\n");
    return paragraphs.map((para, pIdx) => {
      // Check if this paragraph is a numbered list item
      const isListMatch = para.trim().match(/^(\d+)\.\s*(.*)/);
      if (para.trim().startsWith("1.") || para.trim().startsWith("2.") || (isListMatch)) {
        // Render as a clean custom list blocks
        const listItems = para.split("\n");
        return (
          <ol key={pIdx} className="space-y-3 my-2 list-none pl-0">
            {listItems.map((li, liIdx) => {
              const itemMatch = li.trim().match(/^(\d+)\.\s*(.*)/);
              if (itemMatch) {
                const num = itemMatch[1];
                const cleanContent = itemMatch[2];
                return (
                  <li key={liIdx} className="flex items-start text-[14px] leading-relaxed text-stone-700">
                    <span className="font-semibold text-[#5a5c43] mr-2 shrink-0">{num}.</span>
                    <span>{parseInlineBold(cleanContent)}</span>
                  </li>
                );
              }
              return (
                <div key={liIdx} className="text-[14px] text-stone-700 leading-relaxed font-normal">
                  {parseInlineBold(li)}
                </div>
              );
            })}
          </ol>
        );
      }

      return (
        <p key={pIdx} className="text-[14px] leading-relaxed text-stone-700 font-normal whitespace-pre-wrap">
          {parseInlineBold(para)}
        </p>
      );
    });
  };

  // Parse double asterisks inline to bold elements safely
  const parseInlineBold = (text: string) => {
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, idx) => {
      if (idx % 2 === 1) {
        return (
          <strong key={idx} className="font-semibold text-stone-900 bg-stone-50 px-1 rounded border border-stone-200/40">
            {part}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div className="min-h-screen bg-[#f3f2eb] text-[#3c3e34] font-sans flex flex-col items-center justify-between p-3 sm:p-6 select-none relative overflow-x-hidden">
      
      {/* Background visual graphics */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-[#e8e7dd]/60 to-transparent pointer-events-none -z-10" />
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#e1dfd4]/40 blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full bg-[#ebefe2]/50 blur-3xl pointer-events-none -z-10" />

      {/* Elegant Header Area (Scenario selector widget to showcase 100% screenshots parity) */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkle className="w-4 h-4 text-[#8c8a6f]" />
          <span className="text-xs uppercase tracking-[0.25em] font-medium text-stone-500 font-mono">
            Interactive AI Mode &amp; Demo Scenarios
          </span>
        </div>
        
        {/* Scenario Switcher Board */}
        <div className="w-full bg-white/70 backdrop-blur-md rounded-2xl p-2.5 border border-stone-200/50 shadow-sm flex flex-wrap justify-center items-center gap-1.5 md:gap-3">
          <button
            onClick={() => handleLoadScenario("custom")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectedScenarioId === "custom"
                ? "bg-[#51543a] text-white shadow-sm"
                : "bg-white/40 hover:bg-stone-100 text-[#4c4e36]"
            }`}
          >
            💬 Dynamic Live AI
          </button>
          
          <div className="h-4 w-px bg-stone-200 hidden sm:block" />

          {SCENARIOS.map((scen) => (
            <button
              key={scen.id}
              onClick={() => handleLoadScenario(scen.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                selectedScenarioId === scen.id
                  ? "bg-[#51543a] text-white shadow-sm"
                  : "bg-white/40 hover:bg-stone-100 text-stone-600"
              }`}
              title={scen.description}
            >
              <Layers className="w-3 h-3 shrink-0 opacity-75" />
              <span>{language === "BM" ? scen.nameMs : scen.name}</span>
            </button>
          ))}
        </div>

        {/* Floating helper warning if local API key is simulated */}
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-stone-500">
          <div className={`w-2 h-2 rounded-full ${apiStatus.hasApiKey ? "bg-emerald-500" : "bg-amber-400"}`} />
          <span>
            {apiStatus.hasApiKey 
              ? "Gemini API Active (Full dynamic responses enabled)"
              : "Using Simulated Spa Assistant (Responsive dialogue active)"}
          </span>
        </div>
      </div>

      {/* Main Tablet Mockup Viewport Centered */}
      <div className="w-full max-w-[850px] aspect-[4/3] min-h-[580px] max-h-[82vh] bg-white rounded-[32px] shadow-2xl shadow-stone-300/80 border border-stone-200/60 overflow-hidden flex flex-col transition-all relative">
        
        {/* TOP HEADER: Premium Spa Branding (Responsive, perfectly matches screenshots) */}
        <header className="bg-white border-b border-stone-100 px-6 py-4 flex items-center justify-between shrink-0 relative z-10 transition-colors">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTreatments(!showTreatments)}
              className="p-1.5 rounded-lg bg-stone-50 text-stone-600 hover:bg-[#51543a] hover:text-white transition-all flex items-center gap-1 shadow-sm border border-stone-100"
              title={language === "BM" ? "Semak Menu Rawatan" : "Browse Treatments Menu"}
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-[11px] font-medium hidden sm:inline">{language === "BM" ? "Rawatan" : "Treatments"}</span>
            </button>
          </div>

          {/* Centered Logo '🍃 AiNur 🍃' and brand motto */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1">
              <span className="text-xl text-[#828568] select-none font-serif rotate-[25deg]">🍃</span>
              <h1 className="text-[25px] font-normal text-[#4c4e36] tracking-wide font-serif leading-none">
                AiNur
              </h1>
              <span className="text-xl text-[#828568] select-none font-serif -rotate-[25deg]">🍃</span>
            </div>
            <p className="text-[9px] font-bold tracking-[0.22em] text-[#a4a28f] uppercase mt-1">
              Boutique Skincare Concierge
            </p>
          </div>

          {/* Right hand side control: 🌐 EN/BM Language Switcher */}
          <div className="flex items-center gap-1.5 bg-stone-100/80 rounded-full p-1 border border-stone-200/40">
            <Globe className="w-3.5 h-3.5 text-[#86836c] ml-1.5 shrink-0" />
            <div className="flex bg-transparent rounded-full overflow-hidden">
              <button
                onClick={() => handleLangToggle("EN")}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${
                  language === "EN" 
                    ? "bg-[#51543a] text-white shadow-sm" 
                    : "text-stone-500 hover:text-stone-800"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => handleLangToggle("BM")}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${
                  language === "BM" 
                    ? "bg-[#51543a] text-white shadow-sm" 
                    : "text-stone-500 hover:text-stone-800"
                }`}
              >
                BM
              </button>
            </div>
          </div>
        </header>

        {/* CHAT MESSAGES PANEL */}
        <div className="flex-1 bg-[#fbfbfa] overflow-y-auto px-4 py-5 md:px-7 space-y-6 relative flex flex-col">
          
          {messages.map((msg, index) => {
            const isBot = msg.sender === "bot";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 items-start ${isBot ? "justify-start" : "justify-end"} animate-fade-in-up`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Bot sparkle avatar icon on left */}
                {isBot && (
                  <div className="w-9 h-9 rounded-full bg-white border border-rose-100/30 flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(212,207,185,0.4)] text-[#b49e83] mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                {/* Message Box bubble container */}
                <div className="flex flex-col max-w-[82%] relative">
                  
                  {isBot ? (
                    // Bot Message bubble: high-contrast white body, beautifully spaced
                    <div className="bg-white text-stone-800 px-5 py-4 rounded-[22px] rounded-tl-[4px] border border-stone-100/70 shadow-[0_4px_16px_rgba(200,195,170,0.12)]">
                      <div className="space-y-3 font-sans leading-relaxed text-stone-800 text-[14px]">
                        {renderFormattedText(msg.text)}
                      </div>
                      
                      {/* Bot Muted Timestamp below content block */}
                      <span className="text-[10px] text-stone-400 block font-mono mt-3 text-right">
                        {msg.timeLabel}
                      </span>
                    </div>
                  ) : (
                    // User Message bubble: premium look (warm brown-green matching screenshot)
                    <div className="bg-[#51543a] text-stone-100 px-5 py-3.5 rounded-[22px] rounded-tr-[4px] shadow-md border border-[#434630]/20">
                      <p className="text-[14px] leading-relaxed select-text pr-2 font-light">
                        {msg.text}
                      </p>
                      
                      {/* User Muted Timestamp inside bubble */}
                      <span className="text-[9px] text-[#cfcec5] block font-mono mt-2.5 text-right">
                        {msg.timeLabel}
                      </span>
                    </div>
                  )}

                </div>

                {/* User avatar on right */}
                {!isBot && (
                  <div className="w-9 h-9 rounded-full bg-[#51543a] flex items-center justify-center shrink-0 shadow-sm border border-[#444632] mt-0.5">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}

              </div>
            );
          })}

          {/* Animated custom Bot reply typing indicator */}
          {loading && (
            <div className="flex gap-3 items-start justify-start animate-pulse">
              <div className="w-9 h-9 rounded-full bg-white border border-stone-100 flex items-center justify-center shrink-0 shadow-sm text-[#b49e83]">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="bg-white text-stone-800 px-5 py-3.5 rounded-[22px] rounded-tl-[4px] border border-stone-100 shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex items-center gap-1.5 min-w-[80px]">
                <div className="w-2 h-2 rounded-full bg-[#51543a] animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 rounded-full bg-[#51543a] animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 rounded-full bg-[#51543a] animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Chips Panel (If conversation is at standard initial level, show quick tags) */}
        {messages.length <= 3 && (
          <div className="px-6 py-2 bg-gradient-to-b from-transparent to-[#faf9f5]/90 flex flex-wrap gap-2 justify-center shrink-0 absolute bottom-[88px] left-0 right-0 z-15">
            {SUGGESTIONS[language].map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="bg-white/90 hover:bg-[#51543a] hover:text-white border border-stone-200/60 shadow-sm px-3.5 py-1.5 rounded-full text-xs font-medium text-stone-600 transition-all cursor-pointer transform hover:-translate-y-0.5"
              >
                ✨ {chip}
              </button>
            ))}
          </div>
        )}

        {/* BOTTOM USER INPUT PANEL (Matches screenshot perfectly) */}
        <section className="bg-white border-t border-stone-100 p-4 md:px-7 shrink-0 relative z-10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="w-full flex items-center gap-3 bg-[#faf9f6] rounded-[24px] pr-2.5 pl-5 py-2 hover:bg-[#fbfbfa] focus-within:bg-white border border-stone-200/60 shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)] transition-all"
          >
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={language === "BM" ? "Tanya AiNur tentang keserian kulit anda..." : "Ask AiNur about your skin radiance..."}
              className="flex-1 bg-transparent py-2.5 text-[14px] text-stone-800 outline-none placeholder-stone-400 font-normal select-text"
              disabled={loading}
            />
            
            <button
              type="submit"
              disabled={loading || !userInput.trim()}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                userInput.trim()
                  ? "bg-[#51543a] hover:bg-[#3f412d] text-white shadow-md transform hover:scale-105"
                  : "bg-stone-200/50 text-stone-400"
              }`}
            >
              <Send className="w-4 h-4 mr-0.5 mt-0.5" />
            </button>
          </form>

          {/* Under bar disclaimer matched to bottom note */}
          <div className="text-center mt-3 text-[10px] text-stone-400 tracking-wide">
            {language === "BM" 
              ? "AiNur ialah concierge dan tidak menyediakan nasihat perubatan." 
              : "AiNur is a concierge and does not provide medical advice."}
          </div>
        </section>

        {/* FLOATING TREATMENTS MENU DRAWER */}
        {showTreatments && (
          <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm z-30 flex items-end justify-center transition-all">
            <div className="bg-white w-full max-w-[700px] rounded-t-[32px] p-6 shadow-2xl border-t border-stone-100 animate-fade-in-up flex flex-col max-h-[75%]">
              
              {/* Drawer header */}
              <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#86836c]" />
                  <h2 className="text-lg font-serif font-semibold text-stone-800">
                    {language === "BM" ? "Menu Rawatan Fasial AiNur" : "AiNur Facial Treatment Menu"}
                  </h2>
                </div>
                <button
                  onClick={() => setShowTreatments(false)}
                  className="p-1 px-3 bg-stone-100 hover:bg-stone-200 text-xs font-semibold rounded-full text-stone-600 transition-all"
                >
                  {language === "BM" ? "Tutup" : "Close"}
                </button>
              </div>

              {/* Drawer list */}
              <div className="overflow-y-auto space-y-4 pr-1 flex-1">
                {TREATMENTS.map((treat) => (
                  <div 
                    key={treat.id} 
                    className="p-4 rounded-2xl bg-[#faf9f5] border border-stone-200/40 hover:border-[#51543a]/40 transition-all flex justify-between items-start gap-4 shadow-sm"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-stone-900 text-[15px]">{treat.name}</h3>
                      <p className="text-xs text-stone-500 mt-0.5 font-mono">
                        {language === "BM" ? "Tempoh" : "Duration"}: {treat.duration}
                      </p>
                      <p className="text-xs text-stone-600 mt-2 italic font-normal">
                        "{language === "BM" ? treat.description_ms : treat.description}"
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block bg-[#51543a]/10 text-[#51543a] text-xs font-bold px-3 py-1 rounded-full border border-[#51543a]/20">
                        {treat.price}
                      </span>
                      <button
                        onClick={() => {
                          setShowTreatments(false);
                          setUserInput(language === "BM" ? `Saya ingin menempah ${treat.name}` : `I would like to book ${treat.name}`);
                        }}
                        className="block mt-4 text-[11px] font-bold text-[#51543a] hover:underline"
                      >
                        {language === "BM" ? "Pilih & Tempah →" : "Select & Request →"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-stone-500 text-center">
                {language === "BM"
                  ? "Pilih mana-mana rawatan untuk memulakan perbualan penempahan dengan AiNur."
                  : "Pick any treatment to preload and start your booking flow with AiNur."}
              </div>

            </div>
          </div>
        )}

      </div>

      {/* FOOTER: Page status details */}
      <footer className="w-full text-center mt-3 text-stone-400 text-xs select-none">
        <p>&copy; 2026 AiNur Halal Skincare. All rights reserved.</p>
      </footer>

    </div>
  );
}
