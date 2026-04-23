import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy, RotateCcw, PenTool, Swords } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { cn } from '../lib/utils';

export default function ChallengesView() {
  const [prompt, setPrompt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState<'easy' | 'hard'>('easy');

  const generateChallenge = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const theme = difficulty === 'easy' ? 'un thème léger comme le printemps ou l\'amitié' : 'un thème complexe comme la trahison ou la dualité humaine';
      const promptStyle = difficulty === 'easy' ? 'une poésie simple' : 'un slam engagé ou une intrigue théâtrale';
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Génère un défi d'écriture créative inspiré par l'époque de Molière. 
        Le défi doit porter sur ${theme} pour ${promptStyle}. 
        Donne un titre au défi et une contrainte spécifique (ex: ne pas utiliser le mot "je", ou rimer en -or).
        Format:
        Titre: [Titre]
        Défi: [Description du défi]
        Contrainte: [Contrainte technique]`,
      });

      setPrompt(response.text || 'Erreur lors de la génération du défi.');
    } catch (error) {
      console.error(error);
      setPrompt('Hélas, l\'inspiration nous fait défaut. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 max-w-4xl mx-auto bg-theater-black text-slate-300">
      <header className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-4 rounded-full bg-amber-500/10 border border-amber-900/30 mb-4 shadow-inner">
          <Trophy className="text-theater-gold" size={32} />
        </div>
        <h2 className="text-5xl font-serif text-amber-100 italic mb-4">Défis du Roi</h2>
        <p className="text-theater-muted tracking-wide text-sm">Mettez votre plume à l'épreuve avec des contraintes artistiques inspirées.</p>
      </header>

      <div className="w-full relative min-h-[350px]">
        <AnimatePresence mode="wait">
          {!prompt && !loading ? (
            <motion.div 
              key="setup"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="bg-theater-card border border-white/5 p-12 rounded-2xl text-center shadow-2xl relative"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 font-serif text-6xl italic pointer-events-none">⚜</div>
              <h3 className="text-2xl font-serif mb-6 italic text-theater-gold">Choisissez votre destin</h3>
              <div className="flex justify-center gap-6 mb-10">
                <button
                  onClick={() => setDifficulty('easy')}
                  className={cn(
                    "px-8 py-3 rounded transition-all font-bold tracking-[0.2em] text-[10px] uppercase border",
                    difficulty === 'easy' ? "bg-theater-amber text-black border-theater-amber shadow-lg shadow-amber-900/20" : "border-white/10 text-theater-muted hover:text-theater-gold"
                  )}
                >
                  Apprenti 
                </button>
                <button
                  onClick={() => setDifficulty('hard')}
                  className={cn(
                    "px-8 py-3 rounded transition-all font-bold tracking-[0.2em] text-[10px] uppercase border",
                    difficulty === 'hard' ? "bg-theater-crimson text-white border-theater-crimson shadow-lg shadow-red-950/20" : "border-white/10 text-theater-muted hover:text-red-400"
                  )}
                >
                  Maître de Scène
                </button>
              </div>
              <button 
                onClick={generateChallenge}
                className="bg-theater-amber hover:bg-theater-gold text-black px-12 py-4 rounded font-serif text-xl flex items-center gap-3 hover:scale-105 transition-all shadow-xl mx-auto"
              >
                <Sparkles size={20} /> Appeler l'Inspiration
              </button>
            </motion.div>
          ) : loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center p-12"
            >
              <div className="w-16 h-16 border-2 border-theater-gold border-t-transparent rounded-full animate-spin mb-6" />
              <p className="font-serif italic text-theater-gold animate-pulse text-xl">L'inspiration arrive de Versailles...</p>
            </motion.div>
          ) : (
            <motion.div 
              key="prompt"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-theater-card border border-white/5 p-12 rounded-2xl shadow-2xl relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 text-theater-gold">
                <PenTool size={120} />
              </div>
              <div className="relative z-10">
                <div className="whitespace-pre-wrap font-serif text-xl leading-relaxed text-slate-200 mb-10 prose prose-invert prose-strong:text-theater-gold">
                  {prompt}
                </div>
                <div className="flex gap-4">
                  <button className="flex-1 bg-theater-amber hover:bg-theater-gold text-black py-4 rounded font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-900/20">
                    <Swords size={18} /> Relever le Défi
                  </button>
                   <button 
                    onClick={generateChallenge}
                    className="p-4 bg-white/5 border border-white/10 text-theater-muted rounded hover:text-theater-gold hover:bg-white/10 transition-colors shadow-lg"
                  >
                    <RotateCcw size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-16 text-[9px] uppercase tracking-[0.3em] text-theater-muted font-bold flex gap-12 border-t border-white/5 pt-8 w-full justify-center">
        <span>Généré par l'Esprit de Molière (IA)</span>
        <span className="text-amber-900/40">●</span>
        <span>Version XVIIe Siècle Augmentée</span>
      </div>
    </div>
  );
}
