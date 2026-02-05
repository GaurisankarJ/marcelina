import { usePony } from "@/hooks/use-ponies";
import { Playground } from "@/components/Playground";
import { Customizer } from "@/components/Customizer";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: pony, isLoading, isError } = usePony();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <p className="text-2xl font-display text-primary animate-pulse">Summoning ponies...</p>
      </div>
    );
  }

  if (isError || !pony) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="bg-destructive/10 text-destructive p-8 rounded-2xl max-w-md text-center border-2 border-destructive/20">
          <h2 className="text-2xl font-bold mb-2">Oops! The stable is locked.</h2>
          <p>We couldn't load your pony. Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full flex flex-col md:flex-row items-center justify-between gap-6 bg-white/60 backdrop-blur-md p-6 rounded-[2rem] border border-white/50 shadow-sm"
      >
        <div className="text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-display text-primary drop-shadow-sm mb-1">
            Pony Playground
          </h1>
          <p className="text-muted-foreground font-medium text-lg">
            Welcome back, <span className="text-foreground font-bold">{pony.name}</span>!
          </p>
        </div>
        
        <Customizer pony={pony} />
      </motion.header>

      {/* Main Game Area */}
      <motion.main 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="w-full flex-1 flex flex-col"
      >
        <Playground pony={pony} />
      </motion.main>

      {/* Footer / Status */}
      <motion.footer 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-center text-muted-foreground text-sm font-medium py-4"
      >
        <p>Position: {pony.x}, {pony.y} • Color: {pony.color}</p>
      </motion.footer>
    </div>
  );
}
