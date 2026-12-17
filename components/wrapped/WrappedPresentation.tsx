"use client";

import { useState, useEffect, useCallback } from "react";
import { AnalyzedData } from "@/lib/types";
import { motion, AnimatePresence, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowBigLeft, ArrowBigRight, LayoutDashboard } from "lucide-react";
import { IntroSlide } from "./slides/IntroSlide";
import { TopSitesSlide } from "./slides/TopSitesSlide";
import { CategoriesSlide } from "./slides/CategoriesSlide";
import { HourlySlide } from "./slides/HourlySlide";
import { CalendarSlide } from "./slides/CalendarSlide";
import { GemsSlide } from "./slides/GemsSlide";
import { FinalSummarySlide } from "./slides/FinalSummarySlide";

interface WrappedPresentationProps {
    data: AnalyzedData;
    onReset: () => void;
    onComplete: () => void;
}

const SLIDES = [
    { id: "intro", label: "Intro" },
    { id: "topsites", label: "Top Sites" },
    { id: "cats", label: "Categories" },
    { id: "rhythms", label: "Daily Rhythms" },
    { id: "calendar", label: "Year at a Glance" },
    { id: "gems", label: "Hidden Gems" },
    { id: "summary", label: "Year in Review" },
];

const makeVariants = (offset: number) => ({
    enter: (dir: number) => ({ x: dir > 0 ? offset : -offset, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (dir: number) => ({ zIndex: 0, x: dir < 0 ? offset : -offset, opacity: 0 }),
});

const navButton =
    "p-3 rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25 transition-all focus-visible:outline-2 focus-visible:outline-white";

export function WrappedPresentation({ data, onReset, onComplete }: WrappedPresentationProps) {
    const [[currentSlide, direction], setSlide] = useState<[number, number]>([0, 0]);
    // With "reduce motion" slides simply cross-fade instead of sliding sideways.
    const variants = makeVariants(useReducedMotion() ? 0 : 300);

    const paginate = useCallback((delta: number) => {
        setSlide(([cur]) => {
            const next = cur + delta;
            return next >= 0 && next < SLIDES.length ? [next, delta] : [cur, 0];
        });
    }, []);

    const goTo = (idx: number) => setSlide(([cur]) => [idx, idx > cur ? 1 : -1]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight") paginate(1);
            if (e.key === "ArrowLeft") paginate(-1);
            if (e.key === "Escape") onComplete();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [paginate, onComplete]);

    // Horizontal swipe changes slides. drag="x" keeps touch-action: pan-y so vertical scroll still works.
    const handleDragEnd = (_: unknown, info: PanInfo) => {
        const { offset, velocity } = info;
        if (Math.abs(offset.x) < Math.abs(offset.y)) return;
        if (offset.x < -80 || velocity.x < -500) paginate(1);
        else if (offset.x > 80 || velocity.x > 500) paginate(-1);
    };

    const isFirst = currentSlide === 0;
    const isLast = currentSlide === SLIDES.length - 1;
    const slide = SLIDES[currentSlide];

    return (
        <section
            aria-roledescription="carousel"
            aria-label="Your Browser Wrapped"
            className="fixed inset-0 w-full h-full bg-black text-white overflow-hidden font-heading"
        >
            {/* Background */}
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#7c3aed_0%,_#5b21b6_40%,_#4c1d95_80%,_#1e1b4b_100%)] z-0" />
            <div aria-hidden="true" className="absolute inset-0 bg-[url('/grid.svg')] opacity-10 z-0 pointer-events-none" />
            <div aria-hidden="true" className="absolute top-10 left-10 w-64 h-64 bg-purple-400 rounded-full mix-blend-overlay filter blur-[100px] opacity-20 animate-blob" />
            <div aria-hidden="true" className="absolute bottom-10 right-10 w-80 h-80 bg-pink-500 rounded-full mix-blend-overlay filter blur-[100px] opacity-20 animate-blob animation-delay-2000" />

            {/* Side arrows (tablet / desktop only; mobile uses the bottom bar) */}
            <button
                type="button"
                onClick={() => paginate(-1)}
                disabled={isFirst}
                aria-label="Previous slide"
                className={`hidden md:block fixed left-3 top-1/2 -translate-y-1/2 z-50 ${navButton} ${isFirst ? "opacity-0 pointer-events-none" : "opacity-100"}`}
            >
                <ArrowBigLeft className="w-8 h-8 text-white" aria-hidden="true" />
            </button>
            <button
                type="button"
                onClick={() => paginate(1)}
                disabled={isLast}
                aria-label="Next slide"
                className={`hidden md:block fixed right-3 top-1/2 -translate-y-1/2 z-50 ${navButton} ${isLast ? "opacity-0 pointer-events-none" : "opacity-100"}`}
            >
                <ArrowBigRight className="w-8 h-8 text-white" aria-hidden="true" />
            </button>

            {/* Slide content */}
            <div className="relative z-10 w-full h-full flex justify-center px-4 md:px-20 pt-16 pb-28 md:pb-24">
                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={currentSlide}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                            x: { type: "spring", stiffness: 300, damping: 30 },
                            opacity: { duration: 0.2 },
                        }}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${currentSlide + 1} of ${SLIDES.length}: ${slide.label}`}
                        tabIndex={0}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.12}
                        dragDirectionLock
                        onDragEnd={handleDragEnd}
                        className="w-full max-w-5xl h-full overflow-y-auto overscroll-contain flex flex-col rounded-xl focus:outline-none focus-visible:outline-2 focus-visible:outline-white/70"
                    >
                        {/* my-auto centres short slides but lets tall ones start at the top and scroll */}
                        <div className="my-auto w-full flex flex-col items-center py-2">
                            {currentSlide === 0 && <IntroSlide data={data} />}
                            {currentSlide === 1 && <TopSitesSlide data={data} />}
                            {currentSlide === 2 && <CategoriesSlide data={data} />}
                            {currentSlide === 3 && <HourlySlide data={data} />}
                            {currentSlide === 4 && <CalendarSlide data={data} />}
                            {currentSlide === 5 && <GemsSlide data={data} />}
                            {currentSlide === 6 && <FinalSummarySlide data={data} onComplete={onComplete} />}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Screen-reader announcement of the current slide */}
            <p className="sr-only" aria-live="polite">
                Slide {currentSlide + 1} of {SLIDES.length}: {slide.label}
            </p>

            {/* Bottom bar: slide name, prev/next on mobile, progress dots */}
            <nav
                aria-label="Slides"
                className="fixed bottom-0 inset-x-0 z-50 flex flex-col items-center gap-1 pb-4 pt-3 bg-gradient-to-t from-black/40 to-transparent"
            >
                <span className="text-xs font-mono text-white/80 uppercase tracking-widest" aria-hidden="true">
                    {slide.label}
                </span>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => paginate(-1)}
                        disabled={isFirst}
                        aria-label="Previous slide"
                        className={`md:hidden ${navButton} p-2.5 disabled:opacity-30`}
                    >
                        <ArrowBigLeft className="w-6 h-6 text-white" aria-hidden="true" />
                    </button>
                    <div className="flex">
                        {SLIDES.map((s, idx) => (
                            <button
                                type="button"
                                key={s.id}
                                onClick={() => goTo(idx)}
                                aria-label={`Go to slide ${idx + 1}: ${s.label}`}
                                aria-current={idx === currentSlide ? "step" : undefined}
                                className="group px-2 py-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-white"
                            >
                                <span
                                    className={`block h-1.5 rounded-full transition-all duration-300 ${idx === currentSlide ? "w-8 bg-white" : "w-2 bg-white/40 group-hover:bg-white/70"}`}
                                />
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => paginate(1)}
                        disabled={isLast}
                        aria-label="Next slide"
                        className={`md:hidden ${navButton} p-2.5 disabled:opacity-30`}
                    >
                        <ArrowBigRight className="w-6 h-6 text-white" aria-hidden="true" />
                    </button>
                </div>
            </nav>

            {/* Top right controls */}
            <div className="fixed top-4 right-4 z-50 flex gap-2 sm:gap-3">
                <button
                    type="button"
                    onClick={onComplete}
                    aria-label="Skip to dashboard"
                    title="Skip to dashboard (Esc)"
                    className="p-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur transition-colors focus-visible:outline-2 focus-visible:outline-white"
                >
                    <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={onReset}
                    className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur text-sm font-mono transition-colors focus-visible:outline-2 focus-visible:outline-white"
                >
                    Start Over
                </button>
            </div>

            {/* Slide counter top left */}
            <div className="fixed top-5 left-4 z-50 text-xs font-mono text-white/80" aria-hidden="true">
                {currentSlide + 1} / {SLIDES.length}
            </div>
        </section>
    );
}
