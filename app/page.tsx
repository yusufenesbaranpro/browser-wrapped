"use client";

import { useEffect, useRef, useState } from "react";
import { useHistoryAnalyzer } from "@/hooks/use-history-analyzer";
import { WrappedPresentation } from "@/components/wrapped/WrappedPresentation";
import { StatsDashboard } from "@/components/wrapped/StatsDashboard";
import { ExportInstructions } from "@/components/wrapped/ExportInstructions";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { Upload, Lock, Activity, FileJson, Globe, Clock, PieChart, Calendar, Github, AlertTriangle, Play, RotateCcw } from "lucide-react";

type ViewState = "upload" | "analyzing" | "presentation" | "dashboard";

export default function Home() {
  const { analyze, reset, data, loading, error } = useHistoryAnalyzer();
  const [view, setView] = useState<ViewState>("upload");
  const errorRef = useRef<HTMLDivElement>(null);

  // An error sends the user straight back to the upload screen.
  const isAnalyzing = view === "analyzing" && !error;

  useEffect(() => {
    if (view !== "analyzing" || !data || loading) return;
    const timer = setTimeout(() => setView("presentation"), 500);
    return () => clearTimeout(timer);
  }, [view, data, loading]);

  // Make sure the error is on screen (on phones it can sit below the fold).
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [error]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    // Clear the input so picking the same file again (after an error) still fires onChange.
    e.target.value = "";
    if (!selected) return;
    setView("analyzing");
    analyze(selected);
  };

  const handleReset = () => {
    reset();
    setView("upload");
    window.scrollTo({ top: 0 });
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen bg-black text-white selection:bg-indigo-500/30 overflow-x-hidden relative font-heading">

        {/* Background Elements */}
        <div aria-hidden="true" className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-900/40 to-black -z-20" />
        <div aria-hidden="true" className="fixed top-0 -left-4 w-96 h-96 bg-violet-600 rounded-full mix-blend-screen filter blur-[128px] opacity-40 animate-blob" />
        <div aria-hidden="true" className="fixed top-0 -right-4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-screen filter blur-[128px] opacity-40 animate-blob animation-delay-2000" />
        <div aria-hidden="true" className="fixed -bottom-8 left-20 w-96 h-96 bg-rose-600 rounded-full mix-blend-screen filter blur-[128px] opacity-30 animate-blob animation-delay-4000" />
        <div aria-hidden="true" className="fixed inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] pointer-events-none opacity-20" />

        <AnimatePresence mode="wait">

          {/* VIEW: UPLOAD & ANALYZING */}
          {(view === "upload" || view === "analyzing") && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-start min-h-screen p-6 relative"
            >
              <div className="relative z-10 max-w-5xl w-full text-center space-y-8 py-4 md:py-6">

                {/* ── HERO ── */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="space-y-2 flex flex-col items-center"
                >
                  <div className="flex items-center justify-center gap-3 md:gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo.svg" alt="" className="h-10 w-10 md:h-14 md:w-14 drop-shadow-2xl" />
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-white drop-shadow-2xl">
                      Browser <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">Wrapped</span>
                    </h1>
                  </div>
                  <p className="text-base md:text-xl text-zinc-300 font-light max-w-xl mx-auto leading-relaxed">
                    Turn your browsing history into a year-in-review story.
                  </p>
                  <p className="inline-flex items-center gap-2 text-sm text-zinc-200">
                    <Lock className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    100% private: analysis runs in your browser, nothing is uploaded.
                  </p>
                </motion.div>

                {/* ── STEPS 1 + 2 ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">

                  {/* ── STEP 2: UPLOAD ── */}
                  <section aria-labelledby="upload-heading" className="order-1 lg:order-2 space-y-3 text-left">
                    <h2 id="upload-heading" className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                      <span aria-hidden="true" className="inline-flex w-7 h-7 items-center justify-center rounded-full bg-purple-500/20 text-purple-200 text-sm font-mono">2</span>
                      Upload
                    </h2>
                    <div className="space-y-4">
                      <div className="relative group rounded-3xl focus-within:ring-4 focus-within:ring-purple-400/70 focus-within:ring-offset-2 focus-within:ring-offset-black">
                        <input
                          id="history-file"
                          type="file"
                          onChange={handleFileChange}
                          aria-label="Upload your browser history file (JSON, CSV or browser history database)"
                          aria-describedby={error ? "upload-error upload-hint" : "upload-hint"}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-wait"
                          disabled={isAnalyzing}
                        />
                        <div className={`
                          relative z-10 flex flex-col items-center justify-center p-8 md:p-10 border-2 border-dashed rounded-3xl transition-all duration-500 text-center
                          ${isAnalyzing
                            ? "border-purple-500 bg-purple-500/10 scale-95"
                            : error
                              ? "border-red-400/60 bg-red-500/5 hover:bg-white/5 shadow-2xl shadow-black/50"
                              : "border-white/20 hover:border-purple-500/50 hover:bg-white/5 shadow-2xl shadow-black/50"
                          }
                        `}>
                          {isAnalyzing ? (
                            <div className="flex flex-col items-center gap-6" role="status" aria-live="polite">
                              <div className="relative">
                                <div className="w-20 h-20 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Activity className="w-8 h-8 text-purple-400 animate-pulse" aria-hidden="true" />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <p className="text-white font-mono text-lg animate-pulse tracking-widest uppercase">Analyzing History</p>
                                <p className="text-zinc-300 text-xs">Crunching data locally...</p>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-white/5 flex items-center justify-center mb-4 shadow-xl group-hover:rotate-6 transition-transform duration-300 group-hover:shadow-purple-500/20">
                                <Upload className="w-8 h-8 text-white group-hover:scale-110 transition-transform" aria-hidden="true" />
                              </div>
                              <h3 className="text-2xl font-bold mb-2">{error ? "Try Another File" : "Upload History File"}</h3>
                              <p id="upload-hint" className="text-zinc-300 text-sm font-mono group-hover:text-purple-200 transition-colors">
                                Drag &amp; drop or click · JSON, CSV or browser history database
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      {error && !isAnalyzing && (
                        <motion.div
                          ref={errorRef}
                          id="upload-error"
                          role="alert"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-100 text-sm text-left"
                        >
                          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-300 mt-0.5" aria-hidden="true" />
                          <div className="space-y-1">
                            <p>{error}</p>
                            <a href="#export-instructions" className="text-red-200 underline underline-offset-4 hover:text-white">
                              See how to export your history
                            </a>
                          </div>
                        </motion.div>
                      )}

                      {!error && (
                        <a
                          href="#export-instructions"
                          className="inline-block text-sm text-purple-200 underline underline-offset-4 hover:text-white transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                        >
                          Not sure how to export your history?
                        </a>
                      )}
                    </div>
                  </section>

                  {/* ── STEP 1: EXPORT ── */}
                  <div className="order-2 lg:order-1">
                    <ExportInstructions />
                  </div>
                </div>

                {/* ── STEP 3 ── */}
                <section aria-labelledby="watch-heading" className="text-left rounded-2xl bg-white/5 border border-white/10 p-4 md:p-5">
                  <h2 id="watch-heading" className="text-lg md:text-xl font-bold text-white flex items-center gap-2 mb-1">
                    <span aria-hidden="true" className="inline-flex w-7 h-7 items-center justify-center rounded-full bg-purple-500/20 text-purple-200 text-sm font-mono">3</span>
                    Watch your Wrapped
                  </h2>
                  <p className="text-sm text-zinc-300 md:pl-9">
                    Your stats are crunched locally in seconds, then play as a short story with a full dashboard to explore afterwards.
                  </p>
                </section>

                {/* ── FEATURES GRID ── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { icon: <Lock className="w-6 h-6 text-emerald-400 mb-3" aria-hidden="true" />, title: "Privacy First", desc: "Data never leaves your device. Analysis runs in your browser." },
                    { icon: <Activity className="w-6 h-6 text-blue-400 mb-3" aria-hidden="true" />, title: "Deep Analytics", desc: "Discover peak hours, top categories, and browsing habits." },
                    { icon: <FileJson className="w-6 h-6 text-amber-400 mb-3" aria-hidden="true" />, title: "Universal Support", desc: "Works with Chrome, Edge, Brave, Firefox and Safari history." },
                  ].map((f) => (
                    <div key={f.title} className="p-5 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors text-left">
                      {f.icon}
                      <h3 className="font-bold mb-1 text-base">{f.title}</h3>
                      <p className="text-sm text-zinc-300">{f.desc}</p>
                    </div>
                  ))}
                </div>

                {/* ── DISCOVER YOUR BROWSING PATTERNS ── */}
                <div className="w-full pt-10 border-t border-white/5">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 text-center">
                    Discover Your Browsing Patterns
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                    {[
                      {
                        icon: <Globe className="w-7 h-7" aria-hidden="true" />,
                        title: "Website Analytics",
                        desc: "Discover your most visited websites and browsing patterns",
                      },
                      {
                        icon: <Clock className="w-7 h-7" aria-hidden="true" />,
                        title: "Time Insights",
                        desc: "Understand your daily browsing rhythms and peak hours",
                      },
                      {
                        icon: <PieChart className="w-7 h-7" aria-hidden="true" />,
                        title: "Category Breakdown",
                        desc: "See which kinds of websites get most of your visits",
                      },
                      {
                        icon: <Calendar className="w-7 h-7" aria-hidden="true" />,
                        title: "Yearly Overview",
                        desc: "Visualize your browsing habits throughout the year",
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="flex flex-col gap-3 p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:-translate-y-0.5 transition-all duration-300 text-left"
                      >
                        <div className="text-purple-300">{item.icon}</div>
                        <h3 className="font-bold text-white text-lg">{item.title}</h3>
                        <p className="text-sm text-zinc-300 leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>

                  <a
                    href="https://github.com/yusufenesbaranpro/browser-wrapped"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-purple-200 hover:text-white underline underline-offset-4 transition-colors font-medium text-sm"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    View on GitHub
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {/* VIEW: PRESENTATION */}
          {view === "presentation" && data && (
            <motion.div
              key="presentation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-20"
            >
              <WrappedPresentation
                data={data}
                onReset={handleReset}
                onComplete={() => setView("dashboard")}
              />
            </motion.div>
          )}

          {/* VIEW: DASHBOARD */}
          {view === "dashboard" && data && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="w-full relative min-h-screen bg-[#050505]"
            >
              <header className="fixed top-0 w-full z-50 bg-black/70 backdrop-blur-xl border-b border-white/5 px-4 md:px-6 py-3 flex justify-between items-center gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo.svg" alt="" className="h-5 w-5" />
                  <h1 className="font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-pink-300 truncate">
                    Browser Wrapped
                  </h1>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setView("presentation")}
                    aria-label="Replay slides"
                    className="inline-flex items-center gap-1.5 p-2.5 sm:px-4 sm:py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-mono text-zinc-200 whitespace-nowrap transition-colors border border-white/10"
                  >
                    <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Replay</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Start over"
                    className="inline-flex items-center gap-1.5 p-2.5 sm:px-4 sm:py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-mono text-zinc-200 whitespace-nowrap transition-colors border border-white/10"
                  >
                    <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Start Over</span>
                  </button>
                </div>
              </header>
              <div className="pt-20 md:pt-24 px-2 md:px-4 pb-20">
                <StatsDashboard data={data} />
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
