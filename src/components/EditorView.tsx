import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Save, Share2, History, Type as TypeIcon, Sparkles, Loader2, CheckCircle2, Music } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../AuthProvider';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { WritingType, Poem } from '../types';
import { cn } from '../lib/utils';
import RhymeDictionary from './RhymeDictionary';

export default function EditorView() {
  const { user } = useAuth();
  const [drafts, setDrafts] = useLocalStorage<Poem[]>('moliere-drafts', []);
  const [currentId, setCurrentId] = useState<string>(() => crypto.randomUUID());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [writingType, setWritingType] = useState<WritingType>('poetry');
  const [lastSaved, setLastSaved] = useState<number | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'drafts' | 'dictionary'>('drafts');

  // Auto-save to drafts
  useEffect(() => {
    const timer = setTimeout(() => {
      if (content.trim()) {
        const newDraft: Poem = {
          id: currentId,
          title: title || 'Sans titre',
          content,
          authorId: 'local-user',
          authorName: 'Auteur local',
          type: writingType,
          createdAt: Date.now(),
          likes: 0,
          isPublic: false
        };

        setDrafts(prev => {
          const filtered = prev.filter(d => d.id !== currentId);
          return [newDraft, ...filtered];
        });
        setLastSaved(Date.now());
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [content, title, currentId, writingType, setDrafts]);

  const resetEditor = () => {
    setCurrentId(crypto.randomUUID());
    setTitle('');
    setContent('');
    setLastSaved(null);
  };

  const loadDraft = (draft: Poem) => {
    setCurrentId(draft.id);
    setTitle(draft.title);
    setContent(draft.content);
    setWritingType(draft.type);
  };

  const handleShare = async () => {
    if (!user) {
      alert("Veuillez vous connecter pour partager votre œuvre au Salon.");
      return;
    }
    if (!content.trim()) return;

    setIsSharing(true);
    try {
      const workData = {
        title: title || 'Sans titre',
        content,
        type: writingType,
        authorId: user.uid,
        authorName: user.displayName || 'Anonyme',
        createdAt: Date.now(),
        likes: 0,
        isPublic: true
      };

      await addDoc(collection(db, 'works'), workData);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Erreur lors du partage:", error);
      alert("Une erreur est survenue lors de l'envoi au Salon.");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="flex h-full bg-theater-black">
      {/* Writing Area */}
      <div className="flex-1 p-8 max-w-4xl mx-auto w-full flex flex-col">
        <header className="mb-8 flex justify-between items-end">
          <div className="flex-1 mr-4">
            <input
              type="text"
              placeholder="Titre de l'œuvre..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent border-b border-white/10 focus:border-theater-gold outline-none text-4xl font-serif italic py-2 transition-all text-amber-100"
            />
            <p className="text-[10px] text-theater-muted mt-2 tracking-[0.2em] uppercase font-bold">
              {writingType === 'poetry' ? 'Poésie Classique' : writingType === 'slam' ? 'Slam Moderne' : 'Dramaturgie'} • Acte I
            </p>
          </div>
          <div className="flex gap-2 mb-4">
            {(['poetry', 'slam', 'drama'] as WritingType[]).map((t) => (
              <button
                key={t}
                onClick={() => setWritingType(t)}
                className={cn(
                  "px-3 py-1 text-[10px] uppercase tracking-widest rounded border transition-all font-bold",
                  writingType === t 
                    ? "bg-theater-amber text-black border-theater-amber" 
                    : "border-white/10 text-theater-muted hover:text-theater-gold hover:border-theater-gold"
                )}
              >
                {t === 'poetry' ? 'Poésie' : t === 'slam' ? 'Slam' : 'Théâtre'}
              </button>
            ))}
          </div>
        </header>

        <div className="flex-1 relative bg-theater-card border border-white/5 rounded-xl shadow-2xl p-8 overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 font-serif text-8xl italic pointer-events-none">
            {writingType.charAt(0).toUpperCase()}
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              writingType === 'poetry' 
                ? "Dans l'ombre des dorures et l'éclat des salons..." 
                : writingType === 'slam'
                ? "Le verbe est une lame, l'esprit un bouclier..."
                : "ACTE I, SCÈNE I\n[Silence, battement de cœur sourd en fond]"
            }
            className="w-full h-full bg-transparent outline-none resize-none font-serif text-lg leading-relaxed text-slate-300 placeholder:text-theater-muted/30 relative z-10"
          />
          
          <div className="absolute bottom-4 right-4 flex items-center gap-4 opacity-50 text-[10px] uppercase tracking-widest text-theater-muted">
            {lastSaved && <span>Enregistré à {new Date(lastSaved).toLocaleTimeString()}</span>}
            <span>{content.length} caractères</span>
          </div>
        </div>

        <footer className="mt-6 flex justify-between items-center text-[11px] text-theater-muted">
          <div className="flex gap-3">
            <button 
              onClick={resetEditor}
              className="px-4 py-2 bg-white/5 border border-white/10 text-slate-300 rounded flex items-center gap-2 hover:bg-white/10 transition-colors uppercase tracking-widest font-bold text-[10px]"
            >
              <Sparkles size={14} /> Nouveau
            </button>
            <button 
              onClick={handleShare}
              disabled={isSharing || !content.trim()}
              className={cn(
                "px-4 py-2 bg-theater-amber hover:bg-theater-gold text-black rounded flex items-center gap-2 font-bold shadow-lg shadow-amber-900/20 transition-all uppercase tracking-widest text-[10px] disabled:opacity-50",
                showSuccess && "bg-green-600 text-white"
              )}
            >
              {isSharing ? <Loader2 size={14} className="animate-spin" /> : showSuccess ? <CheckCircle2 size={14} /> : <Share2 size={14} />}
              {showSuccess ? "Partagé !" : "Publier au Salon"}
            </button>
          </div>
          
          <div className="flex gap-4">
             <span className="text-amber-700/50">Mode Focus : On</span>
             <span className="text-amber-700/50 uppercase tracking-widest">En Coulisses</span>
          </div>
        </footer>
      </div>

      {/* Tabbed Sidebar */}
      <div className="w-80 border-l border-white/5 bg-theater-surface flex flex-col overflow-hidden">
        <div className="flex border-b border-white/5">
          <button
            onClick={() => setActiveTab('drafts')}
            className={cn(
              "flex-1 py-4 text-[10px] uppercase tracking-[0.2em] font-bold transition-all flex items-center justify-center gap-2",
              activeTab === 'drafts' ? "text-theater-gold bg-white/5 border-b-2 border-theater-gold" : "text-theater-muted hover:text-slate-300"
            )}
          >
            <History size={14} /> Brouillons
          </button>
          <button
            onClick={() => setActiveTab('dictionary')}
            className={cn(
              "flex-1 py-4 text-[10px] uppercase tracking-[0.2em] font-bold transition-all flex items-center justify-center gap-2",
              activeTab === 'dictionary' ? "text-theater-gold bg-white/5 border-b-2 border-theater-gold" : "text-theater-muted hover:text-slate-300"
            )}
          >
            <Music size={14} /> Dico
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'drafts' ? (
              <motion.div
                key="drafts"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-6 flex items-center gap-2 text-theater-muted">
                  <History size={14} /> Vos Brouillons
                </h3>
                {drafts.length === 0 ? (
                  <p className="text-xs text-theater-muted italic opacity-50">Aucun brouillon en coulisse.</p>
                ) : (
                  drafts.map((draft) => (
                    <button
                      key={draft.id}
                      onClick={() => loadDraft(draft)}
                      className={cn(
                        "w-full text-left p-4 rounded bg-white/5 border border-white/5 hover:border-amber-900/40 transition-all group relative overflow-hidden",
                        currentId === draft.id ? "border-theater-gold bg-white/10" : ""
                      )}
                    >
                      {currentId === draft.id && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-theater-gold" />
                      )}
                      <p className="font-serif font-bold text-amber-100 truncate mb-1">{draft.title}</p>
                      <div className="flex justify-between items-center text-[9px] uppercase tracking-wider text-theater-muted">
                        <span>{draft.type}</span>
                        <span>{new Date(draft.createdAt).toLocaleDateString()}</span>
                      </div>
                    </button>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div
                key="dictionary"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full"
              >
                <RhymeDictionary />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
