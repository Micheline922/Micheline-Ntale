import { useState } from 'react';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';
import { Book, GraduationCap, PenTool, Music, Star } from 'lucide-react';
import { cn } from '../lib/utils';

const modules = [
  {
    id: 'slam-base',
    title: 'Les Bases du Slam',
    icon: Music,
    category: 'Slam',
    content: `
# L'Art du Slam

Le slam est une poésie orale, urbaine, déclamée dans des lieux publics, sur un rythme scandé.

### Les règles d'or
1. **Pas d'accessoires** : Juste vous et vos mots.
2. **Le temps** : Généralement 3 minutes maximum.
3. **Le partage** : Le public est juge.

### Conseils de performance
- Jouez avec le silence.
- Articulez chaque syllabe.
- Regardez votre audience dans les yeux.
    `
  },
  {
    id: 'poetry-classic',
    title: 'Versification Classique',
    icon: Book,
    category: 'Poésie',
    content: `
# La Poésie Classique

Apprenez les règles qui ont fait la gloire de Molière et Racine.

### L'Alexandrin
Le vers noble par excellence. Douze pieds divisés par une **césure** au milieu (6+6).

> "Que devant moi toujours on me le tienne prêt."

### La Rime
- **Croisées** (ABAB)
- **Embrassées** (ABBA)
- **Plates** (AABB)
    `
  },
  {
    id: 'dramaturgy',
    title: 'Écriture Dramatique',
    icon: PenTool,
    category: 'Théâtre',
    content: `
# Dramaturgie 101

Comment construire une scène qui captive.

### La Règle des Trois Unités
1. **Unité d'Action** : Une seule intrigue.
2. **Unité de Temps** : 24 heures.
3. **Unité de Lieu** : Un seul endroit.

### Le Conflit
Sans obstacle, pas de drame. Que veut votre personnage ? Qui l'en empêche ?
    `
  }
];

export default function LibraryView() {
  const [selectedModule, setSelectedModule] = useState(modules[0]);

  return (
    <div className="flex h-full bg-theater-black text-slate-300">
      {/* Module List */}
      <div className="w-80 bg-theater-surface border-r border-white/5 p-8 flex flex-col">
        <div className="flex items-center gap-3 mb-8">
          <GraduationCap className="text-theater-gold" size={24} />
          <h2 className="text-2xl font-serif text-amber-100 italic">Parcours</h2>
        </div>
        
        <div className="space-y-4 flex-1">
          {modules.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedModule(m)}
              className={cn(
                "w-full p-4 rounded text-left transition-all border group font-sans",
                selectedModule.id === m.id 
                  ? "bg-white/5 text-theater-gold border-theater-gold border-l-4 shadow-lg scale-[1.02]" 
                  : "bg-transparent border-white/5 hover:border-theater-gold/50 text-slate-400"
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <m.icon size={14} className={selectedModule.id === m.id ? "text-theater-gold" : "text-theater-muted"} />
                <span className="text-[10px] uppercase tracking-widest text-theater-muted font-bold">{m.category}</span>
              </div>
              <p className="font-serif font-bold text-lg">{m.title}</p>
            </button>
          ))}
        </div>

        <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <Star size={16} className="text-theater-gold" />
            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Progression</p>
          </div>
          <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
            <div className="w-1/3 h-full bg-theater-amber" />
          </div>
          <p className="text-[9px] uppercase tracking-widest text-theater-muted mt-2">1/3 Modules terminés</p>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-12 bg-[radial-gradient(circle_at_top_right,_#1a1a1a_0%,_#0c0c0c_100%)]">
        <motion.div
          key={selectedModule.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="max-w-3xl mx-auto prose prose-invert prose-headings:font-serif prose-headings:text-theater-gold prose-p:text-slate-300 prose-strong:text-theater-gold prose-blockquote:border-theater-amber"
        >
          <div className="markdown-body">
            <Markdown>{selectedModule.content}</Markdown>
          </div>
          
          <div className="mt-12 flex justify-center">
             <button className="px-8 py-3 bg-theater-amber hover:bg-theater-gold text-black rounded font-bold uppercase tracking-widest text-xs transition-all shadow-lg shadow-amber-900/20">
                Marquer comme terminé
             </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
