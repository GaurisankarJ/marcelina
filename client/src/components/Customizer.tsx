import { useState } from "react";
import { useUpdatePony } from "@/hooks/use-ponies";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Paintbrush, Wand2 } from "lucide-react";
import confetti from "canvas-confetti";
import type { Pony } from "@shared/schema";

interface CustomizerProps {
  pony: Pony;
}

const COLORS = [
  { value: "purple", label: "Mystic Purple", bg: "bg-purple-500" },
  { value: "pink", label: "Bubblegum", bg: "bg-pink-500" },
  { value: "blue", label: "Sky Blue", bg: "bg-cyan-500" },
  { value: "green", label: "Mint Fresh", bg: "bg-emerald-400" },
  { value: "yellow", label: "Sunshine", bg: "bg-yellow-400" },
];

export function Customizer({ pony }: CustomizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(pony.name);
  const [color, setColor] = useState(pony.color);
  
  const updatePony = useUpdatePony();

  const handleSave = () => {
    updatePony.mutate({ name, color }, {
      onSuccess: () => {
        setIsOpen(false);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#d946ef', '#8b5cf6', '#06b6d4']
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          size="lg" 
          className="bg-accent hover:bg-accent/90 text-accent-foreground font-display text-xl tracking-wide px-8 py-6 rounded-full box-shadow-pop hover:box-shadow-pop-hover active:box-shadow-pop-active transition-all"
        >
          <Paintbrush className="mr-2 h-5 w-5" />
          Customize Pony
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md border-4 border-primary/20 rounded-3xl bg-white/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-3xl text-center text-primary font-display flex items-center justify-center gap-2">
            <Wand2 className="h-6 w-6" />
            Style Your Pony
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-lg font-bold text-foreground/80 pl-1">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-lg py-6 px-4 rounded-xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-display tracking-wider bg-background"
              placeholder="Enter a magical name..."
            />
          </div>

          <div className="space-y-3">
            <Label className="text-lg font-bold text-foreground/80 pl-1">Coat Color</Label>
            <RadioGroup value={color} onValueChange={setColor} className="grid grid-cols-5 gap-2">
              {COLORS.map((c) => (
                <div key={c.value}>
                  <RadioGroupItem
                    value={c.value}
                    id={c.value}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={c.value}
                    className={`
                      flex flex-col items-center justify-center rounded-2xl border-2 border-transparent 
                      p-2 hover:bg-muted/50 cursor-pointer transition-all
                      peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 peer-data-[state=checked]:scale-110
                    `}
                  >
                    <div className={`w-8 h-8 rounded-full ${c.bg} shadow-sm mb-1`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-center line-clamp-1 w-full">
                      {c.value}
                    </span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        </div>

        <DialogFooter className="sm:justify-center">
          <Button 
            onClick={handleSave}
            disabled={updatePony.isPending}
            className="w-full sm:w-auto bg-primary text-primary-foreground font-display text-xl px-8 py-6 rounded-full box-shadow-pop hover:box-shadow-pop-hover active:box-shadow-pop-active transition-all"
          >
            {updatePony.isPending ? "Saving Magic..." : "Save Changes ✨"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
