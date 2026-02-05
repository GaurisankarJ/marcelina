import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PonyAvatar } from "./PonyAvatar";
import { useUpdatePony } from "@/hooks/use-ponies";
import type { Pony } from "@shared/schema";

interface PlaygroundProps {
  pony: Pony;
}

export function Playground({ pony }: PlaygroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const updatePony = useUpdatePony();
  const [clickTarget, setClickTarget] = useState<{ x: number, y: number } | null>(null);

  // Optimistic local state for immediate responsiveness
  const [localPos, setLocalPos] = useState({ x: pony.x, y: pony.y });
  const [isMoving, setIsMoving] = useState(false);

  // Sync local state when remote updates (unless we are actively moving via keyboard to avoid jitter)
  useEffect(() => {
    if (!isMoving) {
      setLocalPos({ x: pony.x, y: pony.y });
    }
  }, [pony.x, pony.y, isMoving]);

  const handleAreaClick = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Calculate percentage position (0-100)
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));

    setClickTarget({ x, y });
    setLocalPos({ x, y });
    setIsMoving(true);
    
    // Persist to backend
    updatePony.mutate({ x: Math.round(x), y: Math.round(y) }, {
      onSettled: () => setIsMoving(false)
    });
    
    // Clear target indicator after animation
    setTimeout(() => setClickTarget(null), 500);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 5; // 5% movement per keypress
      let newX = localPos.x;
      let newY = localPos.y;
      let changed = false;

      switch(e.key) {
        case "ArrowUp": newY = Math.max(0, newY - step); changed = true; break;
        case "ArrowDown": newY = Math.min(100, newY + step); changed = true; break;
        case "ArrowLeft": newX = Math.max(0, newX - step); changed = true; break;
        case "ArrowRight": newX = Math.min(100, newX + step); changed = true; break;
      }

      if (changed) {
        e.preventDefault();
        setIsMoving(true);
        setLocalPos({ x: newX, y: newY });
        
        // Debounce actual API call in a real app, but for now we just fire it
        // A smarter implementation would use a debounce util here
        updatePony.mutate({ x: Math.round(newX), y: Math.round(newY) });
        
        // Reset moving state shortly after
        const timer = setTimeout(() => setIsMoving(false), 200);
        return () => clearTimeout(timer);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [localPos, updatePony]);

  return (
    <div className="relative w-full aspect-square md:aspect-[16/9] bg-white rounded-3xl border-4 border-white shadow-xl overflow-hidden group cursor-crosshair">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      {/* Grass/Floor decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-green-100/50 to-transparent pointer-events-none" />
      
      {/* Interactive Area */}
      <div 
        ref={containerRef}
        onClick={handleAreaClick}
        className="absolute inset-0 z-10"
      >
        {/* The Pony Character */}
        <motion.div
          className="absolute w-20 h-20 -ml-10 -mt-10 z-20"
          initial={false}
          animate={{ 
            left: `${localPos.x}%`, 
            top: `${localPos.y}%` 
          }}
          transition={{
            type: "spring",
            damping: 25,
            stiffness: 120,
            mass: 0.8
          }}
        >
          <div className="relative">
             {/* Name Tag */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm whitespace-nowrap border-2 border-primary/20 pointer-events-none">
              {pony.name}
            </div>
            
            <PonyAvatar color={pony.color} isMoving={isMoving} />
          </div>
        </motion.div>

        {/* Click Feedback Ripple */}
        <AnimatePresence>
          {clickTarget && (
            <motion.div
              initial={{ opacity: 0.5, scale: 0 }}
              animate={{ opacity: 0, scale: 2 }}
              exit={{ opacity: 0 }}
              className="absolute w-8 h-8 rounded-full border-2 border-primary -ml-4 -mt-4 pointer-events-none"
              style={{ left: `${clickTarget.x}%`, top: `${clickTarget.y}%` }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Instructions Overlay (fades out on interaction) */}
      <div className="absolute bottom-4 right-4 pointer-events-none bg-white/80 backdrop-blur px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground shadow-sm">
        Click or use arrow keys to move ⌨️
      </div>
    </div>
  );
}
