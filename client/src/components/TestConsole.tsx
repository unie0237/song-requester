import { useState } from "react";
import { useTestSong } from "@/hooks/use-song-service";
import { Send, Music, AlertCircle, CheckCircle2, Terminal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function TestConsole() {
  const [input, setInput] = useState("点歌23");
  const { mutate: testSong, isPending, data, error, isError, isSuccess } = useTestSong();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    testSong(input);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl shadow-violet-900/20">
        {/* Terminal Header */}
        <div className="bg-black/40 px-4 py-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Test Console</span>
          </div>
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
          </div>
        </div>

        {/* Console Body */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-medium text-white flex items-center gap-2">
              <Music className="w-5 h-5 text-violet-400" />
              测试点歌 (Test Request)
            </h3>
            <p className="text-sm text-muted-foreground">
              Enter a command to test the API response exactly as the bot would receive it.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-violet-500 font-mono font-bold">{">"}</span>
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Try '点歌23'..."
              className="w-full bg-black/20 text-white placeholder:text-white/20 pl-10 pr-12 py-4 rounded-xl border border-white/10 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 focus:outline-none transition-all font-mono text-lg"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isPending || !input.trim()}
              className="absolute right-2 top-2 bottom-2 aspect-square flex items-center justify-center rounded-lg bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </form>

          {/* Result Display */}
          <AnimatePresence mode="wait">
            {(isSuccess || isError) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className={`p-4 rounded-xl border ${isError ? 'bg-red-500/10 border-red-500/20' : 'bg-emerald-500/10 border-emerald-500/20'}`}>
                  <div className="flex items-start gap-3">
                    {isError ? (
                      <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className={`text-sm font-medium ${isError ? 'text-red-400' : 'text-emerald-400'}`}>
                        {isError ? 'Error Response' : 'Server Response'}
                      </div>
                      <div className="font-mono text-sm text-white/90 whitespace-pre-wrap break-all">
                        {isError ? error?.message : data}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setInput("点歌23")}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-muted-foreground border border-white/5 transition-colors"
            >
              Preset: 点歌23
            </button>
            <button 
              onClick={() => setInput("点歌 641")}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-muted-foreground border border-white/5 transition-colors"
            >
              Preset: 点歌 641
            </button>
            <button 
              onClick={() => setInput("点歌999")}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-muted-foreground border border-white/5 transition-colors"
            >
              Preset: Fail (999)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
