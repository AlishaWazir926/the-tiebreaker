import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DecisionHistoryItem, DecisionType, ProsConsAnalysis, ComparisonAnalysis, SwotAnalysis } from "./types";
import Sidebar from "./components/Sidebar";
import DecisionForm from "./components/DecisionForm";
import Loader from "./components/Loader";
import ProsConsViewer from "./components/ProsConsViewer";
import ComparisonViewer from "./components/ComparisonViewer";
import SwotViewer from "./components/SwotViewer";
import ActionPlanViewer from "./components/ActionPlanViewer";
import { Menu, X, ChevronLeft, AlertCircle, Scale, TableProperties, FileBarChart2, Shield, Calendar, Sparkles } from "lucide-react";

export default function App() {
  const [history, setHistory] = useState<DecisionHistoryItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loaderTitle, setLoaderTitle] = useState("");
  const [error, setError] = useState<{ message: string; isApiKeyMissing?: boolean } | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("tiebreaker-decision-history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history from localStorage", e);
      }
    }
  }, []);

  const saveHistoryToStorage = (updatedHistory: DecisionHistoryItem[]) => {
    setHistory(updatedHistory);
    localStorage.setItem("tiebreaker-decision-history", JSON.stringify(updatedHistory));
  };

  const handleSelectDecision = (id: string | null) => {
    setActiveId(id);
    setError(null);
    setMobileSidebarOpen(false);
  };

  const handleDeleteDecision = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    saveHistoryToStorage(updated);
    
    // Clean up corresponding checklist state
    localStorage.removeItem(`tiebreaker-action-plan-${id}`);

    if (activeId === id) {
      setActiveId(null);
    }
  };

  const handleClearAllHistory = () => {
    if (window.confirm("Are you sure you want to clear your entire decision history? This cannot be undone.")) {
      // Clean up corresponding checklist states
      history.forEach((item) => {
        localStorage.removeItem(`tiebreaker-action-plan-${item.id}`);
      });
      saveHistoryToStorage([]);
      setActiveId(null);
    }
  };

  const handleFormSubmit = async (formData: {
    title: string;
    analysisType: DecisionType;
    context: string;
    options: string[];
  }) => {
    setIsLoading(true);
    setLoaderTitle(formData.title);
    setError(null);

    try {
      const response = await fetch("/api/analyze-decision", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw {
          message: data.error || "An error occurred while breaking the tie.",
          isApiKeyMissing: data.isApiKeyMissing
        };
      }

      const newHistoryItem: DecisionHistoryItem = {
        id: `dec-${Date.now()}`,
        title: formData.title,
        analysisType: formData.analysisType,
        context: formData.context,
        options: formData.options,
        analyzedAt: new Date().toISOString(),
        result: data.result,
      };

      const updatedHistory = [newHistoryItem, ...history];
      saveHistoryToStorage(updatedHistory);
      setActiveId(newHistoryItem.id);
    } catch (err: any) {
      console.error("Error calling API:", err);
      setError({
        message: err.message || "Unable to connect to the analysis engine. Please try again.",
        isApiKeyMissing: err.isApiKeyMissing
      });
    } finally {
      setIsLoading(false);
    }
  };

  const activeDecision = history.find((item) => item.id === activeId);

  const getFrameworkIcon = (type: DecisionType) => {
    switch (type) {
      case "pros_cons":
        return <Scale className="w-4 h-4 text-indigo-400" />;
      case "comparison":
        return <TableProperties className="w-4 h-4 text-violet-400" />;
      case "swot":
        return <FileBarChart2 className="w-4 h-4 text-emerald-400" />;
    }
  };

  const getFrameworkLabel = (type: DecisionType) => {
    switch (type) {
      case "pros_cons":
        return "Pros & Cons Analysis";
      case "comparison":
        return "Comparison Matrix";
      case "swot":
        return "SWOT Strategy";
    }
  };

  return (
    <div id="app-root" className="flex h-screen bg-[#0a0a0a] text-gray-300 font-sans overflow-hidden">
      
      {/* Persistent Sidebar (Desktop) */}
      <div className="hidden md:block h-full">
        <Sidebar
          history={history}
          activeId={activeId}
          onSelect={handleSelectDecision}
          onDelete={handleDeleteDecision}
          onClearAll={handleClearAllHistory}
        />
      </div>

      {/* Slide-out Sidebar Overlay (Mobile Drawer) */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="md:hidden fixed inset-0 z-40 flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            {/* Drawer Body */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="relative w-80 max-w-[85vw] h-full z-50"
            >
              <Sidebar
                history={history}
                activeId={activeId}
                onSelect={handleSelectDecision}
                onDelete={handleDeleteDecision}
                onClearAll={handleClearAllHistory}
              />
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="absolute top-4 right-4 p-2 bg-[#0f0f0f] border border-white/10 rounded-sm text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Container Stage */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[#0a0a0a]">
        
        {/* Universal Top Header */}
        <header className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-white/10 bg-[#0f0f0f] shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 bg-white/5 border border-white/10 rounded-sm text-gray-300 hover:text-white cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            
            <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => handleSelectDecision(null)}>
              <div className="w-7 h-7 bg-indigo-500 rounded-sm flex items-center justify-center rotate-45 shadow-[0_0_12px_rgba(99,102,241,0.45)]">
                <span className="text-white font-bold -rotate-45 text-sm">T</span>
              </div>
              <h1 className="text-sm md:text-base font-semibold tracking-wider text-white uppercase font-display">
                THE TIEBREAKER <span className="hidden sm:inline text-white/30 ml-2">// AI DECISION ENGINE</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase tracking-[0.15em] text-indigo-400 font-mono font-semibold">Status: Optimized Analysis</span>
            <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 scrollbar-thin">
          <div className="max-w-4xl mx-auto space-y-8">
            <AnimatePresence mode="wait">
              
              {/* Loader View */}
              {isLoading ? (
                <motion.div
                  key="loader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Loader title={loaderTitle} />
                </motion.div>
              ) : error ? (
                /* Error Diagnostic Card */
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-[#0f0f0f] border border-white/10 p-6 rounded-sm max-w-lg mx-auto shadow-xl"
                >
                  <div className="flex items-start gap-3 text-red-400 mb-4">
                    <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-mono text-xs uppercase tracking-wider text-white">
                        Analysis Interrupted
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {error.message}
                      </p>
                    </div>
                  </div>

                  {error.isApiKeyMissing && (
                    <div className="bg-[#0d0d0d] border border-white/5 p-4 rounded-sm text-xs text-gray-400 leading-relaxed space-y-3">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-white/80">
                        🔑 Missing API Credentials
                      </p>
                      <p>
                        To allow "The Tiebreaker" to analyze decisions, you must provide your Gemini API key:
                      </p>
                      <ol className="list-decimal list-inside space-y-1.5 pl-1.5 text-gray-300">
                        <li>Go to the <span className="text-indigo-400 font-semibold">Settings</span> menu at the top-right.</li>
                        <li>Select <span className="text-indigo-400 font-semibold">Secrets</span>.</li>
                        <li>Add a new secret called <code className="font-mono text-indigo-300">GEMINI_API_KEY</code> with your Google AI Studio key.</li>
                      </ol>
                    </div>
                  )}

                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={() => setError(null)}
                      className="px-4 py-2 bg-[#0d0d0d] hover:bg-white/[0.04] border border-white/10 text-white font-mono text-[10px] uppercase tracking-widest rounded-sm transition cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </motion.div>
              ) : activeDecision ? (
                /* Active Result View */
                <motion.div
                  key={`result-${activeDecision.id}`}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-8"
                >
                  {/* Result Breadcrumbs Toolbar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                    <div className="space-y-2">
                      <button
                        onClick={() => handleSelectDecision(null)}
                        className="text-[10px] font-mono text-white/40 hover:text-white flex items-center gap-1 group bg-[#0f0f0f] border border-white/10 px-3 py-1.5 rounded-sm transition cursor-pointer uppercase tracking-wider"
                      >
                        <ChevronLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition" /> Back to Creator
                      </button>
                      <h2 className="text-xl md:text-2xl font-light text-white tracking-tight leading-tight font-sans">
                        {activeDecision.title}
                      </h2>
                      {activeDecision.context && (
                        <p className="text-xs text-gray-400 max-w-2xl leading-relaxed italic">
                          "Context: {activeDecision.context}"
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:self-start">
                      <span className="flex items-center gap-1 text-[9px] text-white/50 font-mono uppercase bg-[#0f0f0f] px-2.5 py-1 rounded-sm border border-white/5">
                        {getFrameworkIcon(activeDecision.analysisType)}
                        {getFrameworkLabel(activeDecision.analysisType)}
                      </span>
                      <span className="flex items-center gap-1 text-[9px] text-white/50 font-mono uppercase bg-[#0f0f0f] px-2.5 py-1 rounded-sm border border-white/5">
                        <Calendar className="w-3 h-3 text-white/30" />
                        {new Date(activeDecision.analyzedAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Verdict Hero Panel */}
                  <div className="bg-[#0f0f0f] border border-white/10 rounded-sm p-6 md:p-8 relative overflow-hidden shadow-[0_0_20px_rgba(99,102,241,0.05)]">
                    {/* Glowing highlight gradients */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-500/5 rounded-full blur-3xl -z-10" />

                    <div className="flex flex-col items-center text-center max-w-2xl mx-auto space-y-4">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 font-mono text-[9px] uppercase tracking-widest rounded-sm font-bold">
                        <Sparkles className="w-3.5 h-3.5" /> AI TIEBREAKER VERDICT
                      </div>

                      {/* Large definitive recommended path */}
                      <h3 className="text-2xl md:text-3xl font-light text-white tracking-tight leading-tight font-sans">
                        {activeDecision.analysisType === "swot"
                          ? (activeDecision.result as SwotAnalysis).verdict
                          : activeDecision.analysisType === "comparison"
                          ? (activeDecision.result as ComparisonAnalysis).verdict
                          : (activeDecision.result as ProsConsAnalysis).verdict}
                      </h3>

                      {/* Synthesized Reason text */}
                      <p className="text-xs sm:text-sm text-gray-400 leading-relaxed font-sans font-light">
                        {activeDecision.analysisType === "swot"
                          ? (activeDecision.result as SwotAnalysis).strategicTakeaway
                          : activeDecision.analysisType === "comparison"
                          ? (activeDecision.result as ComparisonAnalysis).verdictReason
                          : (activeDecision.result as ProsConsAnalysis).recommendation}
                      </p>
                    </div>
                  </div>

                  {/* Framework-Specific Visualizer */}
                  <div>
                    {activeDecision.analysisType === "pros_cons" && (
                      <ProsConsViewer analysis={activeDecision.result as ProsConsAnalysis} />
                    )}
                    {activeDecision.analysisType === "comparison" && (
                      <ComparisonViewer analysis={activeDecision.result as ComparisonAnalysis} />
                    )}
                    {activeDecision.analysisType === "swot" && (
                      <SwotViewer analysis={activeDecision.result as SwotAnalysis} />
                    )}
                  </div>

                  {/* Action Plan Component */}
                  <ActionPlanViewer
                    decisionId={activeDecision.id}
                    steps={activeDecision.result.actionPlan}
                  />

                  {/* New Decision Action row */}
                  <div className="flex justify-center pt-4">
                    <button
                      onClick={() => handleSelectDecision(null)}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-500/20 rounded-sm cursor-pointer transition"
                    >
                      Make Another Decision
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Creator Form View */
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="text-center max-w-xl mx-auto space-y-3 mb-6">
                    <div className="w-10 h-10 bg-indigo-500 rounded-sm flex items-center justify-center rotate-45 shadow-[0_0_15px_rgba(99,102,241,0.45)] mx-auto mb-6">
                      <span className="text-white font-bold -rotate-45 text-lg">T</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-light text-white tracking-tight leading-tight font-sans">
                      Break Analysis Paralysis
                    </h2>
                    <p className="text-xs md:text-sm text-gray-400 font-sans leading-relaxed font-light">
                      Let customized analytical algorithms weigh complex trade-offs, compute direct score metrics, or formulate strategic SWOT diagrams.
                    </p>
                  </div>

                  <DecisionForm onSubmit={handleFormSubmit} isLoading={isLoading} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
