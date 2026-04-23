import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  increment 
} from 'firebase/firestore';
import { Heart, MessageSquare, User, Filter, Search } from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../AuthProvider';
import { Poem } from '../types';
import { cn } from '../lib/utils';

export default function CommunityView() {
  const { user } = useAuth();
  const [works, setWorks] = useState<Poem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'works'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Poem));
      setWorks(docs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLike = async (workId: string) => {
    if (!user) return;
    try {
      const workRef = doc(db, 'works', workId);
      await updateDoc(workRef, {
        likes: increment(1)
      });
    } catch (error) {
      console.error("Erreur lors du like:", error);
    }
  };

  const filteredWorks = works.filter(w => {
    const matchesType = filterType === 'all' || w.type === filterType;
    const matchesSearch = w.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          w.authorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="p-8 max-w-6xl mx-auto h-full flex flex-col bg-theater-black text-slate-300">
      <header className="mb-12">
        <h2 className="text-4xl font-serif text-amber-100 italic mb-6">Le Salon des Poètes</h2>
        
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            {['all', 'poetry', 'slam', 'drama'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={cn(
                  "px-4 py-2 rounded text-[10px] uppercase tracking-widest transition-all font-bold",
                  filterType === type 
                    ? "bg-theater-amber text-black shadow-lg" 
                    : "bg-white/5 text-slate-400 border border-white/5 hover:border-theater-gold/50"
                )}
              >
                {type === 'all' ? 'Tous' : type === 'poetry' ? 'Poésie' : type === 'slam' ? 'Slam' : 'Théâtre'}
              </button>
            ))}
          </div>
          
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-theater-muted" size={16} />
            <input 
              type="text" 
              placeholder="Chercher une œuvre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded px-10 py-2 text-sm outline-none focus:border-theater-gold transition-all text-slate-200"
            />
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-theater-gold border-t-theater-crimson animate-spin rounded-full" />
        </div>
      ) : filteredWorks.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center opacity-40 italic">
          <p className="text-xl">Le Salon est bien calme aujourd'hui...</p>
          <p className="text-sm">Soyez le premier à partager vos vers !</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filteredWorks.map((work) => (
              <motion.article
                key={work.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-theater-card border border-white/5 rounded-xl p-6 shadow-2xl hover:border-amber-900/40 transition-all flex flex-col group h-80 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 font-serif text-4xl italic pointer-events-none group-hover:opacity-20 transition-opacity">
                  {work.type.charAt(0).toUpperCase()}
                </div>
                
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[10px] uppercase tracking-widest font-bold text-amber-600">
                    {work.type}
                  </span>
                  <div className="flex items-center gap-1 text-theater-gold">
                    <Heart 
                      size={14} 
                      className={cn("cursor-pointer transition-transform hover:scale-125", work.likes > 0 && "fill-current")} 
                      onClick={() => handleLike(work.id)}
                    />
                    <span className="text-xs font-bold">{work.likes}</span>
                  </div>
                </div>
                
                <h3 className="text-2xl font-serif text-amber-100 italic mb-2 line-clamp-1 group-hover:text-theater-gold transition-colors">
                  {work.title}
                </h3>
                
                <p className="text-sm text-slate-400 flex-1 line-clamp-4 italic font-serif leading-relaxed h-full overflow-hidden mask-fade-bottom">
                  {work.content}
                </p>
                
                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center border border-white/10 overflow-hidden shadow-inner">
                      <User size={12} className="text-theater-muted" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-tight text-slate-400 truncate max-w-[100px]">{work.authorName}</span>
                  </div>
                  <span className="text-[9px] text-theater-muted uppercase tracking-widest">
                    {new Date(work.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
