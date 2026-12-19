import { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  ArrowRight, 
  CheckCircle2 
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { resetPointerTilt, tiltOnPointerMove } from '../utils/tiltMotion';

gsap.registerPlugin(ScrollTrigger);

export default function AiCoach({ onOpenAuth }) {
  const sectionRef = useRef(null);
  const chatContainerRef = useRef(null);
  const animatedMessageCountRef = useRef(0);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'user',
      text: 'What does this sample daily overview show?',
      time: '08:14 AM',
    },
    {
      sender: 'ai',
      text: 'This scripted preview places example sleep, recovery, and movement values in one conversation. The numbers are illustrative and are not connected to a person or used to recommend a workout.',
      time: '08:14 AM',
      highlight: 'Sample conversation · no personal data connected',
    },
  ]);

  const presetQuestions = [
    {
      q: 'How do these sample values fit together?',
      a: 'This preview puts example sleep, recovery, and movement values side by side. It does not establish a relationship between them or describe a real person.',
      highlight: 'Illustrative values · no analysis performed',
    },
    {
      q: 'Can I compare sleep over time?',
      a: 'The interface can display example values across days. This demo has no connected sleep history, so the chart is only a sample of how a comparison could look.',
      highlight: 'Sample chart · no sleep history connected',
    },
    {
      q: 'Where do these numbers come from?',
      a: 'They are illustrative sample values included to show the product layout. No wearable, lab report, or health account is connected to this preview.',
      highlight: 'Sample data only · no source connected',
    },
    {
      q: 'Will this preview recommend what I should do?',
      a: 'No. This is a scripted interface preview. It does not analyze personal information or provide personalized fitness, health, or medical advice.',
      highlight: 'Scripted demo · no recommendations generated',
    },
  ];

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;
    const messagesToAnimate = Array.from(container.querySelectorAll('.coach-message'))
      .slice(animatedMessageCountRef.current);
    animatedMessageCountRef.current = container.querySelectorAll('.coach-message').length;
    if (!messagesToAnimate.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(messagesToAnimate,
        { autoAlpha: 0, y: 16, clipPath: 'inset(0 0 100% 0 round 18px)' },
        { autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0 round 18px)', duration: 0.58, stagger: 0.16, ease: 'power3.out' }
      );
      messagesToAnimate.forEach((message) => {
        const highlight = message.querySelector('.coach-message__highlight');
        if (highlight) gsap.fromTo(highlight, { x: -10, opacity: 0 }, { x: 0, opacity: 1, duration: 0.38, delay: 0.3, ease: 'power2.out' });
      });
    }, container);

    return () => ctx.revert();
  }, [messages.length, isTyping]);

  const handleSelectQuestion = (item) => {
    if (isTyping) return;

    // Add user message
    setMessages((prev) => [
      ...prev,
      {
        sender: 'user',
        text: item.q,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);

    setIsTyping(true);

    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, 50);

    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: item.a,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          highlight: item.highlight,
        },
      ]);
      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
      }, 50);
    }, 1000);
  };

  return (
    <section
      id="coach"
      ref={sectionRef}
      className="coach-section relative overflow-hidden bg-slate-50/70 border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Storytelling & Capabilities (Col 5) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
              <Bot className="w-3.5 h-3.5" />
              <span>COACH PREVIEW</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              A coaching conversation,{' '}
              <span className="text-blue-600">shown as a preview</span>
            </h2>

            <p className="text-base text-slate-600 leading-relaxed font-normal">
              Explore a scripted coaching conversation that shows how a product could
              bring daily routines into one place. The responses are examples, not
              personalized recommendations or medical guidance.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Example values sit together in one sample conversation',
                'Scripted prompts let you explore the interface',
                'No device, health account, or lab report is connected',
                'Responses are examples, not personal or medical recommendations',
              ].map((point, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                  <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0 mt-0.5 text-blue-600">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <button
                onClick={() => onOpenAuth('signup')}
                className="px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-sm hover:shadow-md flex items-center gap-2"
              >
                <span>Explore the FitnessAI preview</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Realistic Chat Preview Window (Col 7) */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[580px]" onPointerMove={tiltOnPointerMove} onPointerLeave={resetPointerTilt}>
              {/* Chat Top Header */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      FitnessAI Coach Preview
                      <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded font-mono font-bold">
                        PREVIEW
                      </span>
                    </h4>
                    <p className="text-xs text-slate-500">
                      Example conversation: scripted demo, not personalized advice · Wellness information only; not medical advice.
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                  DEMO
                </span>
              </div>

              {/* Chat Message Scrollable Feed */}
              <div
                ref={chatContainerRef}
                className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-white"
                tabIndex={0}
                aria-label="Sample coaching conversation"
              >
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`coach-message flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] text-slate-400 font-medium">
                        {msg.sender === 'user' ? 'You' : 'FitnessAI'}
                      </span>
                      <span className="text-[10px] text-slate-400">{msg.time}</span>
                    </div>

                    <div
                      className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-slate-100 text-slate-900 rounded-tr-sm border border-slate-200'
                          : 'bg-blue-50/70 border border-blue-200/80 text-slate-800 rounded-tl-sm shadow-sm'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {msg.highlight && (
                        <div className="coach-message__highlight mt-3 pt-2.5 border-t border-blue-200/60 flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{msg.highlight}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex flex-col items-start animate-pulse">
                    <div className="text-xs text-slate-400 mb-1">FitnessAI is reasoning...</div>
                    <div className="p-3 rounded-2xl rounded-tl-sm bg-blue-50 border border-blue-200 flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                      <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Preset Clickable Prompts */}
              <div className="p-3 bg-slate-50 border-t border-slate-200">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 font-bold">
                  Ask Contextual Question:
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {presetQuestions.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectQuestion(item)}
                      className="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 transition-all shrink-0 font-medium shadow-2xs"
                    >
                      {item.q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Input Placeholder */}
              <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Ask anything about your readiness, fuel, or training..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                  disabled
                />
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors shrink-0 shadow-sm"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
