import { StatusBadge } from "@/components/StatusBadge";
import { TestConsole } from "@/components/TestConsole";
import { InfoCard } from "@/components/InfoCard";
import { useSongRange, useHelpText } from "@/hooks/use-song-service";
import { 
  BookOpen, 
  ListMusic, 
  Command, 
  Radio, 
  Github 
} from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: range } = useSongRange();
  const { data: helpText } = useHelpText();

  return (
    <div className="min-h-screen px-4 py-12 md:py-20 max-w-7xl mx-auto space-y-16">
      
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <StatusBadge />
        <motion.h1 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-4xl md:text-6xl font-bold tracking-tight"
        >
          <span className="text-gradient">Stream Song Requests</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="max-w-xl mx-auto text-muted-foreground text-lg"
        >
          Simple, fast, and reliable song request API for your livestream chat bot.
          Strict matching ensures no accidental triggers.
        </motion.p>
      </div>

      {/* Main Console */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <TestConsole />
      </motion.div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <InfoCard 
          title="Command Rules" 
          icon={<Command className="w-5 h-5" />}
          delay={0.3}
        >
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-mono text-xs mt-1">✓</span>
              <span>Exact Match: <code className="text-xs bg-white/10 px-1.5 py-0.5 rounded text-white">点歌23</code></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-400 font-mono text-xs mt-1">✓</span>
              <span>With Space: <code className="text-xs bg-white/10 px-1.5 py-0.5 rounded text-white">点歌 23</code></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-mono text-xs mt-1">✗</span>
              <span>Partial: <code className="text-xs bg-white/10 px-1.5 py-0.5 rounded text-muted-foreground line-through">点23</code></span>
            </li>
          </ul>
        </InfoCard>

        <InfoCard 
          title="Song Library" 
          icon={<ListMusic className="w-5 h-5" />}
          delay={0.4}
        >
          <div className="space-y-4">
            <p>
              Current database contains songs indexed from:
            </p>
            <div className="flex items-center gap-4">
              <div className="text-center p-3 bg-white/5 rounded-lg border border-white/5 min-w-[80px]">
                <div className="text-2xl font-bold text-white font-mono">
                  {range?.min ?? 1}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Min ID</div>
              </div>
              <div className="h-px bg-white/10 flex-1"></div>
              <div className="text-center p-3 bg-white/5 rounded-lg border border-white/5 min-w-[80px]">
                <div className="text-2xl font-bold text-white font-mono">
                  {range?.max ?? 641}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Max ID</div>
              </div>
            </div>
          </div>
        </InfoCard>

        <InfoCard 
          title="API Usage" 
          icon={<Radio className="w-5 h-5" />}
          delay={0.5}
        >
          <div className="space-y-3 font-mono text-xs">
            <div className="p-2 bg-black/40 rounded border border-white/5">
              <span className="text-violet-400">GET</span> /song?text=...
            </div>
            <div className="p-2 bg-black/40 rounded border border-white/5">
              <span className="text-violet-400">GET</span> /range
            </div>
            <div className="p-2 bg-black/40 rounded border border-white/5">
              <span className="text-violet-400">GET</span> /help
            </div>
          </div>
        </InfoCard>
      </div>

      {/* Footer */}
      <footer className="pt-12 text-center text-sm text-muted-foreground border-t border-white/5">
        <p>Built for stability and speed.</p>
      </footer>
    </div>
  );
}
