import { AnalyzedData } from "@/lib/types";
import { motion } from "framer-motion";
import { ExternalLink, Sparkles } from "lucide-react";

interface GemsSlideProps {
    data: AnalyzedData;
}

/**
 * Letter avatar instead of a remote favicon: loading favicons from a third-party
 * service would send the user's visited domains off the device.
 */
function DomainAvatar({ domain }: { domain: string }) {
    const letter = domain.replace(/^www\./, "").charAt(0).toUpperCase() || "?";
    return (
        <div aria-hidden="true" className="w-8 h-8 rounded-lg bg-amber-400/20 border border-amber-300/30 flex items-center justify-center font-mono font-bold text-amber-100">
            {letter}
        </div>
    );
}

export function GemsSlide({ data }: GemsSlideProps) {
    const gems = data.gems;

    return (
        <div className="flex flex-col items-center w-full max-w-4xl space-y-10 md:space-y-12 px-1 md:px-4">
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center p-3 rounded-full bg-amber-500/15 border border-amber-400/30 mb-2 animate-in zoom-in duration-700" aria-hidden="true">
                    <Sparkles className="w-8 h-8 text-amber-300" />
                </div>
                <h2 className="text-4xl md:text-5xl font-bold font-heading animate-in fade-in slide-in-from-top-10 duration-700">
                    Hidden Gems
                </h2>
                <p className="text-purple-100 font-mono text-sm max-w-md mx-auto">
                    The obscure corners of the web you visited just a few times. Forgotten tabs, one-off searches, and brief encounters.
                </p>
            </div>

            {gems.length > 0 ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full">
                    {gems.map((gem, i) => (
                        <motion.li
                            key={gem.domain}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1, duration: 0.4 }}
                        >
                            <a
                                href={`https://${gem.domain}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${gem.domain} (opens in a new tab)`}
                                className="group h-full flex flex-col gap-3 p-5 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 hover:border-amber-400/40 hover:-translate-y-1 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-white"
                            >
                                <div className="flex items-start justify-between">
                                    <DomainAvatar domain={gem.domain} />
                                    <ExternalLink className="w-3.5 h-3.5 text-white/60 group-hover:text-amber-300 transition-colors" aria-hidden="true" />
                                </div>

                                <div className="min-w-0">
                                    <div className="font-bold text-white truncate group-hover:text-amber-100 transition-colors">
                                        {gem.domain}
                                    </div>
                                    <div className="text-xs font-mono text-white/80 mt-1 flex items-center justify-between gap-2">
                                        <span className="truncate">{gem.category || "Other"}</span>
                                        <span className="bg-black/20 px-1.5 py-0.5 rounded text-amber-100 flex-shrink-0">
                                            {gem.count} visit{gem.count !== 1 ? "s" : ""}
                                        </span>
                                    </div>
                                </div>
                            </a>
                        </motion.li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-white/80 font-mono text-sm">
                    No hidden gems found! You seem to stick to the beaten path.
                </p>
            )}
        </div>
    );
}
