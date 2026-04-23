import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Music, Sparkles, Loader2, BookOpen } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { cn } from '../lib/utils';

interface RhymeDictionaryProps {
  className?: string;
}

export default function RhymeDictionary({ className }: RhymeDictionaryProps) {
  const [word, setWord] = useState('');
  const [results, setResults] = useState<{ rhymes: string[], assonances: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchRhymes = async () => {
    if (!word.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `En tant que dictionnaire de rimes et d'assonances pour un poète français, trouve des suggestions pour le mot "${word}". 
        Donne moi environ 10-15 rimes riches (terminaisons identiques) et 10-15 assonances (sons voyelles proches).
        Réponds uniquement au format JSON suivant:
        {
          "rhymes": ["mot1", "mot2", ...],
          "assonances": ["mot1", "mot2", ...]
        }`
      });

      const text = response.text || '{}';
      // Basic JSON cleanup if AI adds markdown blocks
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
      setResults(JSON.parse(jsonStr));
    } catch (err) {
      console.error(err);
      setError("Désolé, la Muse est occupée. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="mb-6">
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-4 flex items-center gap-2 text-theater-muted">
          <Music size={14} /> Dictionnaire de Rimes
        </h3>
        <div className="relative">
          <input
            type="text"
            placeholder="Chercher un mot..."
            value={word}
            onChange={(e) => setWord(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchRhymes()}
            className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-sm outline-none focus:border-theater-gold transition-all text-slate-200 pr-10"
          />
          <button 
            onClick={searchRhymes}
            disabled={loading || !word.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-theater-gold hover:text-white transition-colors disabled:opacity-30"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
        <AnimatePresence mode="wait">
          {error && (
            <motion.p 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="text-[10px] text-red-400 italic bg-red-950/20 p-2 rounded border border-red-900/30"
            >
              {error}
            </motion.p>
          )}

          {!results && !loading && !error && (
            <div className="text-center py-12 opacity-30">
              <BookOpen size={32} className="mx-auto mb-2" />
              <p className="text-[10px] uppercase tracking-widest leading-relaxed">
                Entrez un mot pour<br/>débloquer l'inspiration
              </p>
            </div>
          )}

          {results && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <section>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-theater-gold mb-3 flex items-center gap-2">
                  <Sparkles size={10} /> Rimes Riches
                </h4>
                <div className="flex flex-wrap gap-2">
                  {results.rhymes.map((r: string, i: number) => (
                    <span key={i} className="px-2 py-1 bg-white/5 border border-white/5 rounded text-[11px] text-slate-300 hover:text-theater-gold cursor-default transition-colors">
                      {r}
                    </span>
                  ))}
                  {results.rhymes.length === 0 && <span className="text-[10px] text-theater-muted italic">Aucune rime trouvée.</span>}
                </div>
              </section>

              <section>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-blue-400/70 mb-3 flex items-center gap-2">
                  <Music size={10} /> Assonances
                </h4>
                <div className="flex flex-wrap gap-2">
                  {results.assonances.map((a: string, i: number) => (
                    <span key={i} className="px-2 py-1 bg-white/5 border border-white/5 rounded text-[11px] text-slate-300 hover:text-blue-300 cursor-default transition-colors">
                      {a}
                    </span>
                  ))}
                  {results.assonances.length === 0 && <span className="text-[10px] text-theater-muted italic">Aucune assonance trouvée.</span>}
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/5 text-[9px] text-theater-muted uppercase tracking-widest text-center">
        Propulsé par l'Esprit de Molière
      </div>
    </div>
  );
}
