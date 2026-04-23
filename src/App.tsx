/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PenTool, 
  Users, 
  Trophy, 
  Library, 
  Menu, 
  X,
  Theater,
  Music,
  LogIn,
  LogOut
} from 'lucide-react';
import { cn } from './lib/utils';
import EditorView from './components/EditorView';
import LibraryView from './components/LibraryView';
import ChallengesView from './components/ChallengesView';
import CommunityView from './components/CommunityView';
import { useAuth } from './AuthProvider';
import { signInWithGoogle, auth } from './lib/firebase';

type ActiveView = 'editor' | 'library' | 'community' | 'challenges' | 'workshops';

export default function App() {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('editor');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Sign in failed", error);
    }
  };

  const handleSignOut = () => auth.signOut();

  const navItems = [
    { id: 'editor', label: 'Composition', icon: PenTool, description: 'Slam, poésie & théâtre' },
    { id: 'library', label: 'Bibliothèque', icon: Library, description: 'Modules éducatifs' },
    { id: 'community', label: 'Le Salon', icon: Users, description: 'Communauté & Partage' },
    { id: 'challenges', label: 'Défis', icon: Trophy, description: 'Challenges créatifs' },
  ];

  return (
    <div className="min-h-screen bg-theater-black flex overflow-hidden parchment-texture text-theater-ink">
      {/* Sidebar / Navigation */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 256 : 80 }}
        className="bg-theater-surface border-r border-amber-900/20 text-theater-ink flex flex-col relative z-50 shadow-2xl"
      >
        <div className="p-6 flex flex-col mb-10">
          <div className="flex items-center justify-between">
            {isSidebarOpen ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <h1 className="text-2xl font-serif text-theater-gold flex items-center gap-2 italic">
                  <span className="text-3xl">❦</span> Molière
                </h1>
                <p className="text-[10px] uppercase tracking-[0.2em] text-amber-700 font-bold mt-1">Le Salon de l'Écriture</p>
              </motion.div>
            ) : (
              <span className="text-3xl text-theater-gold">❦</span>
            )}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1 hover:bg-white/5 rounded-full transition-colors text-theater-muted"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-6">
          <div className="flex flex-col gap-2">
            {isSidebarOpen && <span className="text-[10px] uppercase tracking-widest text-theater-muted mb-2 px-2">Composition</span>}
            {navItems.slice(0, 1).map((item) => (
              <NavigationButton 
                key={item.id} 
                item={item} 
                activeView={activeView} 
                setActiveView={setActiveView} 
                isSidebarOpen={isSidebarOpen} 
              />
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {isSidebarOpen && <span className="text-[10px] uppercase tracking-widest text-theater-muted mb-2 px-2">Apprentissage</span>}
            {navItems.slice(1, 2).map((item) => (
               <NavigationButton 
                key={item.id} 
                item={item} 
                activeView={activeView} 
                setActiveView={setActiveView} 
                isSidebarOpen={isSidebarOpen} 
              />
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {isSidebarOpen && <span className="text-[10px] uppercase tracking-widest text-theater-muted mb-2 px-2">Scène Publique</span>}
            {navItems.slice(2).map((item) => (
               <NavigationButton 
                key={item.id} 
                item={item} 
                activeView={activeView} 
                setActiveView={setActiveView} 
                isSidebarOpen={isSidebarOpen} 
              />
            ))}
          </div>
        </nav>

        {isSidebarOpen && (
          <div className="p-6 mt-auto">
            {!user ? (
              <button 
                onClick={handleSignIn}
                className="w-full flex items-center justify-center gap-2 p-3 rounded bg-theater-amber hover:bg-theater-gold text-black text-sm font-bold shadow-lg shadow-amber-900/20 transition-all"
              >
                <LogIn size={18} /> Connexion
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/5">
                  <img src={user.photoURL || ''} alt="" className="w-10 h-10 rounded-full border border-amber-900/30" />
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold truncate text-slate-200">{user.displayName}</p>
                    <button onClick={handleSignOut} className="text-[9px] uppercase tracking-widest text-theater-muted flex items-center gap-1 hover:text-theater-gold transition-colors">
                      <LogOut size={10} /> Déconnexion
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-4 p-3 bg-red-950/20 border border-red-900/30 rounded-lg text-[10px] text-red-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Hors Ligne Disponible
            </div>
          </div>
        )}
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-y-auto flex flex-col">
        {/* Header (La Scène) */}
        <header className="h-20 flex items-center justify-between px-10 border-b border-white/5 bg-black/20">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-serif italic text-amber-100">
              {user ? `Bienvenue, ${user.displayName?.split(' ')[0]}` : "Bienvenue au Salon"}
            </h2>
            <div className="h-4 w-[1px] bg-white/10"></div>
            <span className="text-xs text-theater-muted">Le verbe est une lame.</span>
          </div>
          <div className="flex gap-4">
            {activeView === 'editor' && (
               <button className="px-4 py-2 bg-theater-amber hover:bg-theater-gold text-black text-xs font-bold rounded shadow-lg shadow-amber-900/20 transition-all uppercase tracking-widest">
                Nouvelle Pièce
              </button>
            )}
          </div>
        </header>

        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {activeView === 'editor' && <EditorView />}
              {activeView === 'library' && <LibraryView />}
              {activeView === 'community' && <CommunityView />}
              {activeView === 'challenges' && <ChallengesView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// Sub-component for navigation buttons to keep code clean
function NavigationButton({ item, activeView, setActiveView, isSidebarOpen }: any) {
  return (
    <button
      onClick={() => setActiveView(item.id)}
      className={cn(
        "w-full flex items-center gap-3 p-2 rounded transition-all group relative overflow-hidden text-sm",
        activeView === item.id 
          ? "bg-white/5 text-theater-gold border-l-2 border-theater-gold" 
          : "text-slate-400 hover:text-theater-gold hover:bg-white/5"
      )}
    >
      <item.icon size={18} className={cn(activeView === item.id ? "text-theater-gold" : "opacity-50")} />
      {isSidebarOpen && (
        <div className="text-left">
          <p className="font-medium">{item.label}</p>
        </div>
      )}
      {!isSidebarOpen && (
        <div className="absolute left-full ml-4 px-2 py-1 bg-theater-surface border border-white/5 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
          {item.label}
        </div>
      )}
    </button>
  );
}

