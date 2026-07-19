import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Brain, Scale, TrendingUp, ShieldAlert, Sparkles } from "lucide-react";

interface LoaderProps {
  title: string;
}

const reassuranceThoughts = [
  "Formulating the strategic playground...",
  "Weighing qualitative benefits against potential drawbacks...",
  "Running Monte Carlo trade-off simulations...",
  "Minimizing emotional bias and decision fatigue...",
  "Quantifying opportunity costs and trade-offs...",
  "Mapping internal capabilities against external threats...",
  "Assembling the definitive Action Plan...",
  "Breaking the tie..."
];

export default function Loader({ title }: LoaderProps) {
  const [thoughtIndex, setThoughtIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setThoughtIndex((prev) => (prev + 1) % reassuranceThoughts.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const icons = [
    <Scale className="w-10 h-10 text-indigo-400" />,
    <Brain className="w-10 h-10 text-violet-400" />,
    <TrendingUp className="w-10 h-10 text-emerald-400" />,
    <ShieldAlert className="w-10 h-10 text-amber-400" />,
    <Sparkles className="w-10 h-10 text-fuchsia-400" />
  ];

  const currentIconIndex = thoughtIndex % icons.length;

  return (
    <div id="loader-container" className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-lg mx-auto">
      {/* Outer Rotating and Pulsing Ring */}
      <div className="relative flex items-center justify-center mb-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
          className="absolute w-24 h-24 border border-dashed border-indigo-500/30 rounded-sm"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          className="absolute w-20 h-20 bg-indigo-500/5 rounded-sm blur-xl"
        />
        <div className="relative w-16 h-16 bg-[#0f0f0f] border border-white/10 rounded-sm flex items-center justify-center shadow-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIconIndex}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {icons[currentIconIndex]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <motion.h3 
         initial={{ opacity: 0, y: 10 }}
         animate={{ opacity: 1, y: 0 }}
         className="text-lg font-light text-white tracking-tight mb-2"
      >
        Analyzing Dilemma
      </motion.h3>
      
      <p className="text-gray-400 font-sans text-xs italic mb-8 line-clamp-2 font-light">
        "{title}"
      </p>

      {/* Rotating thoughts */}
      <div className="h-12 flex items-center justify-center relative overflow-hidden w-full border-t border-white/10 pt-6">
        <AnimatePresence mode="wait">
          <motion.p
            key={thoughtIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="text-[10px] font-mono text-indigo-400 tracking-[0.18em] uppercase text-center absolute"
          >
            {reassuranceThoughts[thoughtIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Modern thin progress gauge bar */}
      <div className="w-48 h-1 bg-white/5 rounded-none overflow-hidden mt-6">
        <motion.div
          animate={{ x: ["-100%", "100%"] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="w-1/2 h-full bg-indigo-500 shadow-[0_0_8px_#6366f1]"
        />
      </div>
    </div>
  );
}
