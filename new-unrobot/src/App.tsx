/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Heart, Clipboard, Trash2, Pin, Info, Share2, Coffee, ExternalLink, Star, Check } from "lucide-react";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MAGIC_SOUND = "https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3";

const Sparkle = ({ color, style }: { color: string; style: any; key?: any }) => (
  <motion.div
    initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
    animate={{ 
      scale: [0, 1.2, 0], 
      opacity: [0, 1, 0],
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 200,
      rotate: Math.random() * 360 
    }}
    transition={{ duration: 1.5, ease: "easeOut" }}
    className="absolute pointer-events-none"
    style={style}
  >
    <Star className="w-4 h-4 fill-current" style={{ color }} />
  </motion.div>
);

export default function App() {
  const [inputText, setInputText] = useState('');
  const [resultText, setResultText] = useState('');
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [sparkles, setSparkles] = useState<{ id: number; color: string; style: any }[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(MAGIC_SOUND);
  }, []);

  const triggerSparkles = () => {
    const newSparkles = Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() + i,
      color: ['#D4AF37', '#C37A67', '#E89B85', '#FFF'][Math.floor(Math.random() * 4)],
      style: {
        left: '50%',
        top: '50%',
      }
    }));
    setSparkles(prev => [...prev, ...newSparkles]);
    setTimeout(() => {
      setSparkles(prev => prev.filter(s => !newSparkles.includes(s)));
    }, 2000);
  };

  const handleHumanize = async () => {
    if (!inputText.trim()) {
      alert("Please paste some text first!");
      return;
    }

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }

    setIsMagicLoading(true);
    setShowSuccess(false);
    triggerSparkles();

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: "You are Unrobot. Your mission is to rewrite text to sound human, warm, empathetic, and professional. Use a natural rhythm. Remove all robotic cliches, AI-sounding transitions, and overly structured bullet points unless they feel truly natural. Focus on genuine human connection.",
        },
        contents: [{ parts: [{ text: "Humanize this text: " + inputText }] }]
      });

      const humanizedText = response.text || "Magic wand failed to produce text. Try again!";
      setResultText(humanizedText);
      setShowSuccess(true);
      
      // Scroll to result after a short delay to allow animation
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error("Gemini Error:", error);
      alert("Magic wand error! Please check your connection or try again later.");
    } finally {
      setIsMagicLoading(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setResultText('');
    setShowSuccess(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = () => {
    if (!resultText) return;
    
    const copyToClipboard = async () => {
      try {
        await navigator.clipboard.writeText(resultText);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
        console.error('Clipboard API failed, using fallback:', err);
        // Fallback for older browsers or restricted iframes
        const textArea = document.createElement("textarea");
        textArea.value = resultText;
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand('copy');
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
          alert("Couldn't copy automatically. Please select and copy manually.");
        }
        document.body.removeChild(textArea);
      }
    };
    
    copyToClipboard();
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Unrobot.me',
      text: 'I just humanized my AI draft with Unrobot.me! Give your writing the heart it deserves.',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        alert("Share link copied to clipboard! ✨");
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
  };

  const handleSaveGuide = () => {
    alert("To keep Unrobot.me on your home screen:\n\n📱 iPhone: Tap the 'Share' icon (square with arrow) and select 'Add to Home Screen'.\n\n🤖 Android: Tap the three dots (⋮) and select 'Install App' or 'Add to Home screen'.");
  };

  const paypalLink = `https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=norwoodsarita77@gmail.com&item_name=Support+Unrobot.me+Solo+Creator&currency_code=USD`;

  return (
    <div className={`min-h-screen selection:bg-terracotta/20 relative overflow-hidden transition-colors duration-1000 ${isMagicLoading ? 'bg-cream' : 'bg-linen'}`}>
      {/* Decorative Blobs */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-terracotta/5 organic-blob blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 -right-20 w-96 h-96 bg-sage/5 organic-blob blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 left-1/3 w-80 h-80 bg-moss/5 organic-blob blur-3xl pointer-events-none" />

      {/* Navigation / Logo */}
      <nav className="absolute top-0 left-0 p-6 z-10">
        <div className="flex items-center gap-2 group cursor-default">
          <div className="bg-terracotta p-1.5 rounded-lg rotate-3 group-hover:rotate-0 transition-transform duration-300">
            <Heart className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="text-xl font-serif font-bold tracking-tight text-charcoal">
            unrobot<span className="text-terracotta">.me</span>
          </span>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 pt-24 pb-12 md:pt-32 md:pb-20 text-center relative z-0">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-charcoal mb-6 tracking-tight leading-[1.1]">
            Unrobot Your <span className="text-terracotta italic">Writing.</span>
          </h1>
          <p className="text-lg md:text-xl text-pebble italic mb-12 max-w-2xl mx-auto leading-relaxed opacity-80">
            Not just another website, but a powerful, much-needed tool for every professional. 
            Give your AI drafts the human touch they deserve.
          </p>
        </motion.div>

        {/* Input Area */}
        <motion.div 
          className="relative mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isMagicLoading ? "🪄 The magic wand is spinning..." : "Paste your robotic AI draft here..."}
            disabled={isMagicLoading}
            className="w-full h-72 bg-white/80 backdrop-blur-sm border-2 border-sage/30 rounded-[2rem] p-8 text-lg text-charcoal focus:ring-4 focus:ring-moss/10 focus:border-moss outline-none transition-all resize-none shadow-sm placeholder:text-sage/40"
          />
          <div className="absolute bottom-6 right-8 text-sage/40 text-sm font-mono">
            {inputText.length} characters
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-5 mb-16 relative">
          <button
            onClick={handleHumanize}
            disabled={isMagicLoading}
            className={`group relative text-white px-10 py-5 rounded-full text-xl font-medium transition-all duration-500 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-xl hover:shadow-terracotta/20 ${isMagicLoading ? 'magic-button-gradient animate-magic-sweep' : 'bg-moss hover:bg-terracotta'}`}
          >
            <Sparkles className={`w-6 h-6 ${isMagicLoading ? 'animate-spin' : 'group-hover:rotate-12 transition-transform duration-300'}`} />
            {isMagicLoading ? "Humanizing..." : "Voilà! Humanize"}

            <AnimatePresence>
              {sparkles.map(sparkle => (
                <Sparkle key={sparkle.id} color={sparkle.color} style={sparkle.style} />
              ))}
            </AnimatePresence>
          </button>
          
          <button
            onClick={handleClear}
            className="bg-white/50 backdrop-blur-sm border border-pebble/20 text-pebble hover:bg-pebble hover:text-white px-8 py-5 rounded-full text-lg transition-all active:scale-95 flex items-center gap-2"
          >
            <Trash2 className="w-5 h-5" />
            Clear
          </button>
        </div>

        {/* Result Area */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              ref={resultRef}
              initial={{ opacity: 0, scale: 0.98, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 30 }}
              transition={{ type: "spring", damping: 20, stiffness: 100 }}
              className="bg-cream/80 backdrop-blur-md border-2 border-terracotta/30 rounded-[2.5rem] p-10 mb-16 shadow-2xl text-left relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-terracotta/5 organic-blob -mr-16 -mt-16" />
              
              <div className="flex items-start gap-5 mb-8 relative z-10">
                <div className="bg-terracotta p-3 rounded-2xl shadow-lg shadow-terracotta/20">
                  <Heart className="w-8 h-8 text-white fill-white" />
                </div>
                <div>
                  <h3 className="text-3xl font-serif font-bold text-charcoal mb-1">Voilà! Your message has heart.</h3>
                  <p className="text-pebble italic">The 'robot' is gone. We’ve restored the natural human rhythm.</p>
                </div>
              </div>

              <div className="bg-white/60 rounded-3xl p-8 mb-8 text-xl leading-relaxed text-charcoal whitespace-pre-wrap border border-terracotta/10 shadow-inner min-h-[100px]">
                {resultText}
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleCopy}
                  className={`flex-1 ${isCopied ? 'bg-moss' : 'bg-terracotta'} hover:bg-sunset text-white px-8 py-4 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-sunset/30 active:scale-95`}
                >
                  {isCopied ? <Check className="w-5 h-5" /> : <Clipboard className="w-5 h-5" />}
                  {isCopied ? "Copied!" : "Copy Text"}
                </button>
                <button
                  onClick={handleShare}
                  className="flex-1 bg-moss hover:bg-moss/90 text-white px-8 py-4 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center gap-3 shadow-lg active:scale-95"
                >
                  <Share2 className="w-5 h-5" />
                  Share the Magic
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Support the Creator Section */}
        <motion.div 
          className="mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="bg-white/40 backdrop-blur-sm p-10 rounded-[2.5rem] border border-terracotta/10 shadow-sm max-w-2xl mx-auto">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-24 h-24 bg-cream rounded-full flex items-center justify-center border-2 border-terracotta/20 shadow-inner shrink-0">
                <Coffee className="w-10 h-10 text-terracotta" />
              </div>
              <div className="text-left">
                <h3 className="text-2xl font-serif font-bold text-charcoal mb-3">Support the Heart Behind the Magic</h3>
                <p className="text-pebble mb-6 leading-relaxed">
                  Unrobot.me is a labor of love by a solo creator. If this tool helped you find your voice today, 
                  consider fueling the magic with a coffee. Every bit of support keeps the heart of this project beating.
                </p>
                <a 
                  href={paypalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-charcoal hover:bg-terracotta text-white px-8 py-3 rounded-full font-medium transition-all duration-300 active:scale-95 shadow-md"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  Buy Me a Coffee
                  <ExternalLink className="w-4 h-4 opacity-50" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Sticky Note / Save Guide */}
        <motion.div 
          className="border-t border-sage/20 pt-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="max-w-md mx-auto bg-white/40 backdrop-blur-sm p-10 rounded-[2rem] border border-sage/10 shadow-sm">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="bg-moss/10 p-2 rounded-full">
                <Pin className="w-5 h-5 text-moss" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-charcoal">Keep us close.</h3>
            </div>
            <p className="text-pebble mb-8 leading-relaxed">
              We all need more heart in our lives. Pin <strong>Unrobot.me</strong> to your home screen so the magic is always one tap away.
            </p>
            <button
              onClick={handleSaveGuide}
              className="inline-flex items-center gap-3 border-2 border-moss/30 text-moss hover:bg-moss hover:text-white px-8 py-3 rounded-full font-medium transition-all active:scale-95"
            >
              Learn How to Save
            </button>
          </div>
        </motion.div>

        {/* Footer */}
        <footer className="mt-24 pt-16 border-t border-sage/10 text-pebble text-sm">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-8 h-[1px] bg-sage/30" />
            <span className="font-bold uppercase tracking-[0.2em] text-[10px] text-sage">About Unrobot.me</span>
            <div className="w-8 h-[1px] bg-sage/30" />
          </div>
          <p className="max-w-lg mx-auto mb-8 leading-relaxed opacity-70">
            AI is a powerful starting point, but it lacks a human soul. 
            We help professionals bridge the gap between robotic drafts and genuine human connection.
          </p>
          <motion.p 
            className="italic text-sunset font-serif text-2xl md:text-3xl max-w-2xl mx-auto leading-tight"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            “Because the best communication isn't just processed—it's <span className="text-terracotta not-italic font-bold">felt.</span>”
          </motion.p>
        </footer>
      </div>
    </div>
  );
}
