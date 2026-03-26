import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Shield, 
  Zap, 
  MessageSquare, 
  CheckCircle2, 
  ArrowRight, 
  Menu, 
  X, 
  Star, 
  Plus, 
  Minus,
  Activity,
  Stethoscope,
  Lock,
  Users,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini for the interactive demo
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const Nav = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'glass py-3 shadow-sm' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-mint-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-mint-500/20">
            <Heart size={24} fill="currentColor" />
          </div>
          <span className="text-2xl font-serif font-bold tracking-tight">HealAI</span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#how-it-works" className="hover:text-mint-600 transition-colors">How it Works</a>
          <a href="#features" className="hover:text-mint-600 transition-colors">Features</a>
          <a href="#pricing" className="hover:text-mint-600 transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-mint-600 transition-colors">FAQ</a>
          <button className="bg-slate-900 text-white px-6 py-2.5 rounded-full hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 active:scale-95">
            Get Started
          </button>
        </div>

        <button className="md:hidden text-slate-900" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white border-t border-slate-100 p-6 flex flex-col gap-4 shadow-xl md:hidden"
          >
            <a href="#how-it-works" onClick={() => setIsMobileMenuOpen(false)}>How it Works</a>
            <a href="#features" onClick={() => setIsMobileMenuOpen(false)}>Features</a>
            <a href="#pricing" onClick={() => setIsMobileMenuOpen(false)}>Pricing</a>
            <a href="#faq" onClick={() => setIsMobileMenuOpen(false)}>FAQ</a>
            <button className="bg-mint-500 text-white px-6 py-3 rounded-xl">Get Started</button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const ChatDemo = () => {
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hello! I'm your HealAI assistant. How are you feeling today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const result = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: "user", parts: [{ text: `You are a helpful AI Healthcare Assistant. A user says: "${userMsg}". Provide a concise, empathetic response. Always include a disclaimer that you are an AI and not a doctor.` }] }],
        config: { maxOutputTokens: 150 }
      });
      
      setMessages(prev => [...prev, { role: 'ai', text: result.text || "I'm sorry, I couldn't generate a response." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col h-[500px] relative">
      <div className="bg-slate-50 p-4 border-bottom border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 bg-mint-500 rounded-full flex items-center justify-center text-white">
          <Heart size={20} fill="currentColor" />
        </div>
        <div>
          <p className="font-bold text-sm">HealAI Assistant</p>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Always Online</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 scroll-smooth">
        {messages.map((msg, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}
          >
            <p className="text-sm leading-relaxed">{msg.text}</p>
          </motion.div>
        ))}
        {isTyping && (
          <div className="chat-bubble-ai flex gap-1 items-center py-3">
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 border-t border-slate-100 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your symptoms..."
          className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-mint-500 outline-none"
        />
        <button 
          type="submit"
          disabled={isTyping}
          className="bg-mint-500 text-white p-2 rounded-xl hover:bg-mint-600 transition-colors disabled:opacity-50"
        >
          <ArrowRight size={20} />
        </button>
      </form>
    </div>
  );
};

const FAQItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-100 last:border-0">
      <button 
        className="w-full py-6 flex items-center justify-between text-left hover:text-mint-600 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-serif text-xl font-medium">{question}</span>
        {isOpen ? <Minus size={20} /> : <Plus size={20} />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-6 text-slate-600 leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <div className="min-h-screen selection:bg-mint-100 selection:text-mint-900">
      <Nav />

      {/* Trust Strip */}
      <div className="bg-slate-900 text-white/70 text-[10px] uppercase tracking-[0.2em] font-bold py-2 text-center fixed top-0 left-0 right-0 z-[60]">
        Medical Disclaimer: HealAI is an informational tool, not a substitute for professional medical advice.
      </div>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-mint-50 text-mint-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
              <Zap size={14} fill="currentColor" />
              AI-Powered Health Intelligence
            </div>
            <h1 className="text-6xl md:text-7xl font-serif font-bold leading-[1.1] mb-8">
              Your health questions, <span className="italic text-mint-600">answered</span> instantly.
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed mb-10 max-w-xl">
              Understand your symptoms, prepare for doctor visits, and take control of your wellness with our clinical-grade AI assistant.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <button className="bg-mint-500 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-mint-600 transition-all shadow-xl shadow-mint-500/20 active:scale-95 flex items-center justify-center gap-2">
                Start Free Chat <ArrowRight size={20} />
              </button>
              <button className="bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all active:scale-95">
                View Pro Plans
              </button>
            </div>

            <div className="flex items-center gap-8 border-t border-slate-100 pt-8">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-slate-900">50k+</span>
                <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Active Users</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-slate-900">4.9/5</span>
                <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">User Rating</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1 text-mint-600">
                  <Shield size={18} fill="currentColor" />
                  <span className="text-2xl font-bold text-slate-900">HIPAA</span>
                </div>
                <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Compliant Security</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex justify-center"
          >
            <div className="absolute -z-10 w-[120%] h-[120%] bg-mint-100/50 rounded-full blur-3xl -top-[10%] -left-[10%]"></div>
            <ChatDemo />
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6">Health clarity in three simple steps</h2>
            <p className="text-slate-600">We've removed the friction from healthcare information. No waiting rooms, no confusing jargon.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              { 
                step: "01", 
                title: "Describe Symptoms", 
                desc: "Type naturally about how you feel. Our AI understands context and nuance.",
                icon: <MessageSquare className="text-mint-500" size={32} />
              },
              { 
                step: "02", 
                title: "AI Analysis", 
                desc: "Our pipeline cross-references clinical data to provide instant, relevant insights.",
                icon: <Activity className="text-mint-500" size={32} />
              },
              { 
                step: "03", 
                title: "Actionable Plan", 
                desc: "Get a summary to share with your doctor or immediate self-care steps.",
                icon: <CheckCircle2 className="text-mint-500" size={32} />
              }
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="text-8xl font-serif font-bold text-slate-200 absolute -top-10 -left-4 group-hover:text-mint-100 transition-colors">
                  {item.step}
                </div>
                <div className="relative z-10 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-500 hover:-translate-y-2">
                  <div className="w-16 h-16 bg-mint-50 rounded-2xl flex items-center justify-center mb-6">
                    {item.icon}
                  </div>
                  <h3 className="text-2xl font-serif font-bold mb-4">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center mb-20">
            <div>
              <h2 className="text-4xl md:text-5xl font-serif font-bold mb-8">Built for patients, <br/>trusted by professionals.</h2>
              <div className="space-y-8">
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 bg-coral-50 rounded-xl flex items-center justify-center text-coral-500">
                    <Zap size={24} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Urgency Detection</h4>
                    <p className="text-slate-600">Our AI identifies red-flag symptoms and advises when immediate ER care is necessary.</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 bg-mint-50 rounded-xl flex items-center justify-center text-mint-500">
                    <Stethoscope size={24} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Doctor Visit Prep</h4>
                    <p className="text-slate-600">Generate a concise PDF summary of your symptoms and history to maximize your appointment time.</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="flex-shrink-0 w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                    <Lock size={24} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Privacy First</h4>
                    <p className="text-slate-600">End-to-end encryption and zero-knowledge storage. Your data is yours alone.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900 rounded-[40px] p-8 md:p-12 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-mint-500/20 blur-[100px] rounded-full"></div>
              <div className="relative z-10">
                <div className="inline-block bg-mint-500 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-8">
                  Core AI Pipeline
                </div>
                <h3 className="text-3xl font-serif font-bold mb-10 italic">"The most sophisticated health LLM ever built for consumers."</h3>
                
                <div className="space-y-6">
                  {[
                    { label: "Clinical Context Processing", value: 98 },
                    { label: "Symptom Pattern Matching", value: 94 },
                    { label: "Medical Literature Recall", value: 99 }
                  ].map((stat, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">{stat.label}</span>
                        <span className="font-mono text-mint-400">{stat.value}%</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: `${stat.value}%` }}
                          transition={{ duration: 1.5, delay: i * 0.2 }}
                          className="h-full bg-mint-500"
                        ></motion.div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-12 flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden">
                    <img src="https://picsum.photos/seed/doctor/100/100" alt="Doctor" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Dr. Sarah Chen</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Chief Medical Advisor</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-mint-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif font-bold mb-4">Real stories from our community</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "David M.",
                role: "Patient",
                text: "HealAI helped me realize my chest pain was likely acid reflux, but still gave me the right questions to ask my GP. It saved me a lot of anxiety.",
                img: "https://picsum.photos/seed/man1/100/100"
              },
              {
                name: "Elena R.",
                role: "Parent",
                text: "As a mom of three, having a 2am resource that isn't just a scary Google search is a lifesaver. The tone is so calm and helpful.",
                img: "https://picsum.photos/seed/woman1/100/100"
              },
              {
                name: "James K.",
                role: "Registered Nurse",
                text: "I recommend this to patients for tracking symptoms between visits. The summaries they bring in are incredibly helpful for our diagnosis.",
                img: "https://picsum.photos/seed/man2/100/100"
              }
            ].map((t, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex gap-1 text-coral-500 mb-6">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-700 leading-relaxed mb-8 italic">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <img src={t.img} alt={t.name} className="w-12 h-12 rounded-full object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6">Simple, transparent pricing</h2>
            <p className="text-slate-600">Choose the plan that fits your health journey. No hidden fees, cancel anytime.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Free */}
            <div className="bg-white p-10 rounded-[32px] border border-slate-100 flex flex-col">
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-2">Basic</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-serif font-bold">$0</span>
                  <span className="text-slate-500">/mo</span>
                </div>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {['5 AI Chats per month', 'Basic Symptom Analysis', 'Web Access Only', 'Community Support'].map((feat, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-600 text-sm">
                    <CheckCircle2 size={18} className="text-mint-500" /> {feat}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-2xl border border-slate-200 font-bold hover:bg-slate-50 transition-colors">
                Get Started
              </button>
            </div>

            {/* Pro */}
            <div className="bg-slate-900 p-10 rounded-[32px] text-white flex flex-col relative scale-105 shadow-2xl z-10">
              <div className="absolute top-6 right-6 bg-mint-500 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                Most Popular
              </div>
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-2">Pro</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-serif font-bold">$12</span>
                  <span className="text-slate-400">/mo</span>
                </div>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {[
                  'Unlimited AI Chats', 
                  'Priority Response Time', 
                  'PDF Doctor Reports', 
                  'Mobile App Access',
                  'Family History Tracking'
                ].map((feat, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-300 text-sm">
                    <CheckCircle2 size={18} className="text-mint-500" /> {feat}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-2xl bg-mint-500 text-white font-bold hover:bg-mint-600 transition-all shadow-xl shadow-mint-500/20">
                Try Pro Free
              </button>
            </div>

            {/* Family */}
            <div className="bg-white p-10 rounded-[32px] border border-slate-100 flex flex-col">
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-2">Family</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-serif font-bold">$29</span>
                  <span className="text-slate-500">/mo</span>
                </div>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {['Up to 5 Family Members', 'Dedicated Health Vault', 'Emergency Alerts', '24/7 Priority Support'].map((feat, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-600 text-sm">
                    <CheckCircle2 size={18} className="text-mint-500" /> {feat}
                  </li>
                ))}
              </ul>
              <button className="w-full py-4 rounded-2xl border border-slate-200 font-bold hover:bg-slate-50 transition-colors">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-4xl font-serif font-bold mb-12 text-center">Frequently asked questions</h2>
          <div className="bg-white rounded-[40px] p-8 md:p-12 shadow-sm border border-slate-100">
            <FAQItem 
              question="Is HealAI a replacement for my doctor?" 
              answer="No. HealAI is designed to be an informational tool to help you understand your symptoms and prepare for professional medical consultations. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition."
            />
            <FAQItem 
              question="How secure is my health data?" 
              answer="We take privacy extremely seriously. Your data is encrypted end-to-end, and we are fully HIPAA-compliant. We never sell your health data to third parties."
            />
            <FAQItem 
              question="Can I use HealAI in an emergency?" 
              answer="If you are experiencing a medical emergency, please call 911 or your local emergency services immediately. HealAI is not intended for use in life-threatening situations."
            />
            <FAQItem 
              question="Does it work for children and seniors?" 
              answer="Yes, HealAI is trained on a wide range of clinical data covering all age groups. However, pediatric and geriatric care often require specific professional oversight."
            />
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-slate-900 rounded-[48px] p-12 md:p-24 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(20,184,166,0.15),transparent_70%)]"></div>
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-5xl md:text-6xl font-serif font-bold text-white mb-8">Ready to transform your health journey?</h2>
              <p className="text-xl text-slate-400 mb-12">Join 50,000+ users who are taking control of their wellness with HealAI.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-mint-500 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:bg-mint-600 transition-all shadow-2xl shadow-mint-500/20 active:scale-95">
                  Get Started for Free
                </button>
                <div className="flex items-center justify-center gap-2 text-slate-500 text-sm font-medium">
                  <CheckCircle2 size={16} /> No credit card required
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-mint-500 rounded-lg flex items-center justify-center text-white">
                <Heart size={18} fill="currentColor" />
              </div>
              <span className="text-xl font-serif font-bold tracking-tight">HealAI</span>
            </div>
            <p className="text-slate-500 max-w-sm leading-relaxed mb-8">
              Empowering individuals with clinical-grade AI health intelligence. Accessible, private, and instant.
            </p>
            <div className="flex gap-4">
              {['Twitter', 'LinkedIn', 'Instagram'].map(social => (
                <a key={social} href="#" className="text-slate-400 hover:text-mint-600 transition-colors text-sm font-bold uppercase tracking-widest">{social}</a>
              ))}
            </div>
          </div>
          <div>
            <h5 className="font-bold mb-6">Product</h5>
            <ul className="space-y-4 text-slate-500 text-sm">
              <li><a href="#" className="hover:text-mint-600 transition-colors">How it Works</a></li>
              <li><a href="#" className="hover:text-mint-600 transition-colors">Pro Features</a></li>
              <li><a href="#" className="hover:text-mint-600 transition-colors">Mobile App</a></li>
              <li><a href="#" className="hover:text-mint-600 transition-colors">Security</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold mb-6">Company</h5>
            <ul className="space-y-4 text-slate-500 text-sm">
              <li><a href="#" className="hover:text-mint-600 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-mint-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-mint-600 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-mint-600 transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-400 text-xs">© 2026 HealAI Intelligence Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-slate-400 text-xs">
              <Shield size={14} /> HIPAA Compliant
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-xs">
              <Lock size={14} /> SOC2 Type II
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
