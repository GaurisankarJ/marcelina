import { motion } from "framer-motion";

interface PonyAvatarProps {
  color: string;
  isMoving?: boolean;
  scale?: number;
}

export function PonyAvatar({ color, isMoving = false, scale = 1 }: PonyAvatarProps) {
  // Map simple color names to CSS hues/classes or specific emojis if needed
  // For this playful version, we'll hue-rotate a base emoji or SVG
  
  const getFilter = (c: string) => {
    switch (c) {
      case "pink": return "hue-rotate(0deg) brightness(1.1)";
      case "blue": return "hue-rotate(180deg) brightness(1.2)";
      case "green": return "hue-rotate(90deg) brightness(1.2)";
      case "yellow": return "hue-rotate(45deg) brightness(1.5)";
      case "purple": return "hue-rotate(270deg) brightness(1.1)";
      default: return "none";
    }
  };

  return (
    <div 
      className="relative flex items-center justify-center select-none pointer-events-none"
      style={{ transform: `scale(${scale})` }}
    >
      <motion.div
        animate={isMoving ? {
          y: [0, -8, 0],
          rotate: [0, -5, 5, 0],
        } : {
          y: [0, -2, 0],
        }}
        transition={isMoving ? {
          duration: 0.4,
          repeat: Infinity,
          ease: "easeInOut"
        } : {
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="text-6xl filter drop-shadow-lg"
        style={{ filter: getFilter(color) }}
      >
        🦄
      </motion.div>
      
      {/* Shadow */}
      <motion.div 
        className="absolute -bottom-2 w-10 h-3 bg-black/20 rounded-full blur-sm"
        animate={isMoving ? {
          scaleX: [1, 0.8, 1],
          opacity: [0.3, 0.1, 0.3]
        } : {
          scaleX: 1,
          opacity: 0.3
        }}
        transition={{
          duration: isMoving ? 0.4 : 2,
          repeat: Infinity
        }}
      />
    </div>
  );
}
