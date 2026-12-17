"use client";
import { useState } from "react";
import { AnalyzedData } from "@/lib/types";
import { renderShareImage, shareOrDownload, type ShareFormat } from "@/lib/share-image";
import { motion } from "framer-motion";
import { Globe, Clock, LayoutGrid, Flame, Star, Calendar, ChevronRight, Compass, Download } from "lucide-react";
import { DAY_FULL, formatDateKey, formatHour, peakDay as getPeakDay, peakHour as getPeakHour, personaFor } from "@/lib/stats";

interface FinalSummarySlideProps {
    data: AnalyzedData;
    onComplete: () => void;
}

export function FinalSummarySlide({ data, onComplete }: FinalSummarySlideProps) {
    const [busy, setBusy] = useState<ShareFormat | null>(null);
    const [shareError, setShareError] = useState<string | null>(null);

    const handleShare = async (format: ShareFormat) => {
        if (busy) return;
        setBusy(format);
        setShareError(null);
        try {
            const blob = await renderShareImage(data, format);
            await shareOrDownload(blob, `browser-wrapped-${format}.png`);
        } catch {
            setShareError("Could not create the image. Please try again.");
        } finally {
            setBusy(null);
        }
    };

    const peakHour = getPeakHour(data);
    const peakDay = getPeakDay(data);
    const peakDayName = DAY_FULL[peakDay.day] ?? peakDay.day;
    const topCategory = data.categories[0];
    const topDomain = data.topDomains[0];

    const dates = data.visitsByDate;
    const firstDate = dates.length > 0 ? dates[0].date : null;
    const lastDate = dates.length > 0 ? dates[dates.length - 1].date : null;

    const stats: { icon: React.ReactNode; label: string; value: string; sub?: string; color: string; bg: string }[] = [
        {
            icon: <Globe className="w-5 h-5" />,
            label: "Total Visits",
            value: data.totalVisits.toLocaleString(),
            color: "text-blue-200",
            bg: "bg-blue-500/15 border-blue-400/30",
        },
        {
            icon: <Star className="w-5 h-5" />,
            label: "Top Site",
            value: topDomain?.domain ?? "—",
            sub: topDomain ? `${topDomain.count.toLocaleString()} visits` : undefined,
            color: "text-yellow-200",
            bg: "bg-yellow-500/15 border-yellow-400/30",
        },
        {
            icon: <LayoutGrid className="w-5 h-5" />,
            label: "Top Category",
            value: topCategory?.name ?? "—",
            sub: topCategory ? `${topCategory.count.toLocaleString()} visits` : undefined,
            color: "text-purple-200",
            bg: "bg-purple-500/15 border-purple-400/30",
        },
        {
            icon: <Clock className="w-5 h-5" />,
            label: "Peak Hour",
            value: formatHour(peakHour.hour),
            sub: `${peakHour.count.toLocaleString()} visits`,
            color: "text-pink-200",
            bg: "bg-pink-500/15 border-pink-400/30",
        },
        {
            icon: <Flame className="w-5 h-5" />,
            label: "Busiest Day",
            value: peakDayName,
            sub: `${peakDay.count.toLocaleString()} visits`,
            color: "text-orange-200",
            bg: "bg-orange-500/15 border-orange-400/30",
        },
        {
            icon: <Compass className="w-5 h-5" />,
            label: "Unique Sites",
            value: data.uniqueDomains.toLocaleString(),
            color: "text-emerald-200",
            bg: "bg-emerald-500/15 border-emerald-400/30",
        },
        {
            icon: <Star className="w-5 h-5" />,
            label: "One-Time Visits",
            value: data.singleVisitDomains.toLocaleString(),
            sub: "sites visited only once",
            color: "text-amber-200",
            bg: "bg-amber-500/15 border-amber-400/30",
        },
        ...(firstDate && lastDate ? [{
            icon: <Calendar className="w-5 h-5" />,
            label: "Date Range",
            value: formatDateKey(firstDate),
            sub: `to ${formatDateKey(lastDate)}`,
            color: "text-cyan-200",
            bg: "bg-cyan-500/15 border-cyan-400/30",
        }] : []),
    ];

    return (
        <div className="flex flex-col items-center w-full max-w-5xl space-y-6 animate-in fade-in zoom-in-95 duration-700 px-1 md:px-4">
            {/* Title */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center space-y-2"
            >
                <div className="text-5xl mb-2" aria-hidden="true">🎉</div>
                <h2 className="text-4xl md:text-5xl font-bold font-heading bg-gradient-to-r from-purple-100 via-pink-100 to-yellow-100 bg-clip-text text-transparent">
                    Your Year in Review
                </h2>
                <p className="text-purple-100 font-mono text-sm">
                    Here&apos;s everything we learned about your browsing habits
                </p>
            </motion.div>

            {/* Persona banner */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="w-full bg-gradient-to-r from-purple-600/30 via-pink-600/20 to-indigo-600/30 border border-purple-400/40 rounded-2xl px-6 py-4 text-center"
            >
                <div className="text-2xl font-heading font-bold text-white">{personaFor(peakHour.hour)}</div>
                <div className="text-sm text-purple-100 font-mono mt-1">
                    Most active around {formatHour(peakHour.hour)}, busiest on {peakDayName}s
                </div>
            </motion.div>

            {/* Stats Grid */}
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full">
                {stats.map((s, i) => (
                    <motion.div
                        key={s.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.07, duration: 0.4 }}
                        className={`flex flex-col gap-1 p-4 rounded-2xl border ${s.bg} backdrop-blur-sm min-w-0`}
                    >
                        <div className={`${s.color} mb-1`} aria-hidden="true">{s.icon}</div>
                        <dt className="text-xs font-mono text-white/80 uppercase tracking-wider">{s.label}</dt>
                        <dd className="text-lg font-bold text-white font-heading leading-tight break-words" title={s.value}>{s.value}</dd>
                        {s.sub && <dd className="text-xs font-mono text-white/80 truncate">{s.sub}</dd>}
                    </motion.div>
                ))}
            </dl>

            {data.skippedEntries > 0 && (
                <p className="text-xs font-mono text-white/80 text-center">
                    {data.skippedEntries.toLocaleString()} entries were skipped (browser pages or missing dates).
                </p>
            )}

            {/* Share image */}
            <div className="flex flex-col items-center gap-2" role="group" aria-label="Share image">
                <div className="flex flex-wrap justify-center gap-3">
                    {([
                        ["story", "Story (9:16)"],
                        ["square", "Square (1:1)"],
                    ] as const).map(([fmt, label]) => (
                        <button
                            key={fmt}
                            type="button"
                            onClick={() => handleShare(fmt)}
                            disabled={busy !== null}
                            aria-busy={busy === fmt}
                            aria-label={busy === fmt ? `Creating ${label} image` : `Share image: ${label}`}
                            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 disabled:opacity-60 text-white text-sm font-mono transition-colors focus-visible:outline-2 focus-visible:outline-white"
                        >
                            <Download className="w-4 h-4" aria-hidden="true" />
                            {busy === fmt ? "Creating…" : label}
                        </button>
                    ))}
                </div>
                <p role="status" className="text-xs font-mono text-white/80 text-center min-h-4">
                    {shareError ?? ""}
                </p>
            </div>

            {/* CTA */}
            <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.4 }}
                onClick={onComplete}
                className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-purple-900/30 hover:scale-105 group focus-visible:outline-2 focus-visible:outline-white"
            >
                See Full Dashboard
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </motion.button>
        </div>
    );
}
