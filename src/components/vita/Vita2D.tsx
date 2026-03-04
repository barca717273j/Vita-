import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Layout, X, Sparkles } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

export const PreviewGallery = () => {
  const [images, setImages] = useState<{ id: string, url: string, title: string, description: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const generateExamples = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompts = [
        {
          id: 'vita',
          title: 'Vita IA - Companion 2D',
          description: 'Exemplo do personagem Vita em seu ambiente evolutivo.',
          prompt: 'A cute 2D Tamagotchi-style robot character named Vita, in a cozy dark blue room with a plant and a window, premium flat design, mobile app style, vibrant colors, minimalist.'
        },
        {
          id: 'dashboard',
          title: 'Dashboard Premium',
          description: 'Exemplo da interface mobile-first do VitaIA.',
          prompt: 'A premium mobile-first productivity dashboard, dark blue theme, minimalist cards, vertical layout, 420px width, sleek UI/UX design, professional, high contrast.'
        }
      ];

      const generatedImages = await Promise.all(prompts.map(async (p) => {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: p.prompt }] },
          config: { imageConfig: { aspectRatio: "1:1" } }
        });

        let imageUrl = '';
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }

        return {
          id: p.id,
          url: imageUrl || `https://picsum.photos/seed/${p.id}/800/800`,
          title: p.title,
          description: p.description
        };
      }));

      setImages(generatedImages);
    } catch (error) {
      console.error("Error generating images:", error);
      // Fallback to picsum if generation fails
      setImages([
        { id: 'vita', url: 'https://picsum.photos/seed/vita/800/800', title: 'Vita IA - Exemplo', description: 'Personagem 2D Tamagotchi' },
        { id: 'dashboard', url: 'https://picsum.photos/seed/dashboard/800/800', title: 'Dashboard - Exemplo', description: 'Interface Premium Mobile' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && images.length === 0) {
      generateExamples();
    }
  }, [isOpen]);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-8 w-12 h-12 bg-[#111C2F] border border-[#1F2D45] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-20 text-blue-400"
      >
        <Sparkles className="w-5 h-5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60]"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-4 md:inset-x-auto md:w-[420px] md:mx-auto bg-[#0B1220] border border-[#1F2D45] rounded-[32px] z-[70] p-8 flex flex-col gap-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  Galeria de Exemplos
                </h2>
                <button onClick={() => setIsOpen(false)} className="p-2 text-slate-500">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-500">
                  <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                  <p className="text-xs font-mono uppercase tracking-widest animate-pulse">Gerando Exemplos IA...</p>
                </div>
              ) : (
                <div className="flex flex-col gap-8">
                  {images.map((img) => (
                    <div key={img.id} className="flex flex-col gap-3">
                      <div className="relative aspect-square rounded-2xl overflow-hidden border border-[#1F2D45] bg-[#111C2F]">
                        <img 
                          src={img.url} 
                          alt={img.title} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex flex-col">
                        <h3 className="text-white font-bold">{img.title}</h3>
                        <p className="text-sm text-slate-500">{img.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[10px] text-slate-600 font-mono text-center mt-4">
                Imagens geradas dinamicamente via Gemini 2.5 Flash Image
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

interface Vita2DProps {
  mood: string;
  level: number;
  jumpTrigger: number;
  skins?: {
    shirt?: string;
    jacket?: string;
    glasses?: string;
  };
}

export const Vita2D = ({ mood, level, jumpTrigger, skins }: Vita2DProps) => {
  const moodColors: Record<string, string> = {
    motivated: "#4ade80",
    focused: "#60a5fa",
    calm: "#a78bfa",
    neutral: "#94a3b8",
    tired: "#facc15",
    frustrated: "#f87171",
    disappointed: "#475569"
  };

  const moodExpressions: Record<string, string> = {
    motivated: "^‿^",
    focused: "ಠ_ಠ",
    calm: "˘◡˘",
    neutral: "•‿•",
    tired: "≖_≖",
    frustrated: "ò_ó",
    disappointed: "u_u"
  };

  const moodTransforms: Record<string, string> = {
    motivated: "scale(1.05) translateY(-5px)",
    focused: "scale(1)",
    calm: "scale(1)",
    neutral: "scale(1)",
    tired: "rotate(-5deg)",
    frustrated: "rotate(5deg)",
    disappointed: "translateY(5px) scale(0.95)"
  };

  const color = moodColors[mood] || moodColors.neutral;
  const expression = moodExpressions[mood] || moodExpressions.neutral;
  const transform = moodTransforms[mood] || moodTransforms.neutral;

  return (
    <div className="w-full h-full relative flex items-center justify-center overflow-hidden bg-[#0F172A]">
      {/* 2D Room Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute bottom-0 w-full h-1/3 bg-slate-800" /> {/* Floor */}
        <div className="absolute top-1/4 left-10 w-20 h-32 border-2 border-slate-700 rounded-lg" /> {/* Window/Poster */}
        {level >= 5 && <div className="absolute bottom-1/4 right-10 w-8 h-12 bg-green-900/40 rounded-t-full" />} {/* Plant */}
      </div>

      {/* Tamagotchi Character */}
      <motion.div
        key={jumpTrigger}
        initial={jumpTrigger > 0 ? { y: 0 } : false}
        animate={jumpTrigger > 0 ? { y: [0, -40, 0] } : { y: [0, -5, 0] }}
        transition={jumpTrigger > 0 ? { duration: 0.4 } : { duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10"
        style={{ transform }}
      >
        {/* Body */}
        <div 
          className="w-32 h-32 rounded-[40px] flex items-center justify-center shadow-2xl relative border-4 border-white/10 overflow-hidden"
          style={{ backgroundColor: color }}
        >
          {/* Shirt Skin */}
          {skins?.shirt && (
            <div className={`absolute inset-0 opacity-40 mix-blend-overlay ${
              skins.shirt === 'shirt_blue' ? 'bg-blue-900' : 
              skins.shirt === 'shirt_red' ? 'bg-red-900' : 'bg-slate-900'
            }`} />
          )}

          {/* Jacket Skin */}
          {skins?.jacket && (
            <div className={`absolute inset-x-0 bottom-0 h-1/2 border-t-4 border-white/20 ${
              skins.jacket === 'jacket_neon' ? 'bg-cyan-400/30' : 
              skins.jacket === 'jacket_black' ? 'bg-black/60' : 'bg-slate-900/50'
            }`} />
          )}

          {/* Face */}
          <div className="flex flex-col items-center gap-1 relative z-20">
            <span className="text-3xl font-bold text-slate-900 select-none font-mono">
              {expression}
            </span>
          </div>

          {/* Glasses Skin */}
          {skins?.glasses && (
            <div className="absolute top-1/3 inset-x-4 h-6 border-2 border-slate-900/50 bg-slate-900/20 rounded-full z-30" />
          )}

          {/* Blush for motivated */}
          {mood === 'motivated' && (
            <>
              <div className="absolute left-4 top-1/2 w-3 h-2 bg-pink-400/40 rounded-full blur-sm" />
              <div className="absolute right-4 top-1/2 w-3 h-2 bg-pink-400/40 rounded-full blur-sm" />
            </>
          )}
        </div>

        {/* Shadow */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-20 h-3 bg-black/20 rounded-full blur-md" />
      </motion.div>

      {/* Level Props (2D) */}
      <div className="absolute bottom-10 left-0 right-0 px-10 flex justify-between items-end pointer-events-none opacity-40">
        {level >= 10 && <div className="w-4 h-16 bg-slate-700 rounded-full" />} {/* Lamp post */}
        {level >= 20 && <div className="w-24 h-16 border-4 border-slate-700 rounded-lg" />} {/* Window */}
      </div>
    </div>
  );
};
