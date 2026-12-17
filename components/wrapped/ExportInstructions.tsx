"use client";

import { ExternalLink, Chrome } from "lucide-react";

export function ExportInstructions() {
    return (
        <div className="w-full max-w-5xl mx-auto mt-16 md:mt-24 p-0 md:p-6 scroll-mt-8 animate-in fade-in slide-in-from-bottom-10 duration-700" id="export-instructions">
            <h2 className="text-3xl md:text-5xl font-bold font-heading text-center mb-12 md:mb-16 text-white bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-white">
                How to Export Your History?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Chromium / Extension Method */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center hover:bg-white/10 transition-all duration-300 group hover:-translate-y-1">
                    <div className="w-16 h-16 mb-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                        <Chrome className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Google Chrome</h3>
                    <p className="text-sm text-zinc-400 mb-6 font-mono">Also Brave, Opera, Vivaldi</p>

                    <div className="bg-black/40 p-4 rounded-xl border border-white/5 w-full mb-6">
                        <div className="text-xs text-left mb-2 text-zinc-400 font-mono">RECOMMENDED METHOD</div>
                        <p className="text-sm text-zinc-200 mb-4">Use the &ldquo;Export Chrome History&rdquo; extension for the best results.</p>
                        <a
                            href="https://chromewebstore.google.com/detail/export-chrome-history/dihloblpkeiddiaojbagoecedbfpifdj"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all font-medium text-sm shadow-lg shadow-blue-500/20"
                        >
                            <span>Get Extension</span>
                            <ExternalLink className="w-4 h-4 ml-1" aria-hidden="true" />
                        </a>
                    </div>

                    <div className="text-xs text-zinc-400 leading-relaxed">
                        1. Install Extension<br />
                        2. Click its icon &amp; select &ldquo;All Time&rdquo;<br />
                        3. Download <strong>JSON</strong> or <strong>CSV</strong>
                    </div>
                </div>

                {/* Firefox Method */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center hover:bg-white/10 transition-all duration-300 group hover:-translate-y-1">
                    <div className="w-16 h-16 mb-6 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-8 h-8"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5c0-5 5-5 5-5" /></svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Firefox</h3>
                    <p className="text-sm text-zinc-400 mb-6 font-mono">Mozilla Firefox</p>

                    <div className="bg-black/40 p-4 rounded-xl border border-white/5 w-full mb-6 text-left">
                        <p className="text-sm text-zinc-200 mb-3">Firefox has no built-in history export, so export it from its history database:</p>
                        <a
                            href="https://sqlitebrowser.org/dl/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-orange-700 hover:bg-orange-600 text-white rounded-lg transition-all font-medium text-sm"
                        >
                            <span>Get DB Browser for SQLite</span>
                            <ExternalLink className="w-4 h-4 ml-1" aria-hidden="true" />
                        </a>
                    </div>

                    <ol className="text-xs text-zinc-300 leading-relaxed text-left list-decimal list-inside space-y-1">
                        <li>Open <strong>about:support</strong>, click <strong>Open Folder</strong> next to Profile Folder, close Firefox and copy <strong>places.sqlite</strong></li>
                        <li>Open the copy in DB Browser &rarr; <strong>Execute SQL</strong>:
                            <code className="block mt-1 p-2 rounded bg-black/50 text-[11px] text-orange-100 break-words font-mono">
                                SELECT p.url, v.visit_date FROM moz_historyvisits v JOIN moz_places p ON p.id = v.place_id;
                            </code>
                        </li>
                        <li>Save the results as <strong>CSV</strong> and upload it here</li>
                    </ol>
                    <p className="mt-3 text-xs text-zinc-400 text-left">Note: Library &rarr; &ldquo;Export Bookmarks to HTML&rdquo; exports bookmarks, not history.</p>
                </div>

                {/* Edge / Native Method */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center hover:bg-white/10 transition-all duration-300 group hover:-translate-y-1">
                    <div className="w-16 h-16 mb-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-8 h-8"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" /><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" /><path d="M12 2v2" /><path d="M12 22v-2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M22 12h-2" /><path d="m4.93 19.07 1.41-1.41" /><path d="m17.66 6.34 1.41-1.41" /></svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Microsoft Edge</h3>
                    <p className="text-sm text-zinc-400 mb-6 font-mono">Native Feature</p>

                    <div className="bg-black/40 p-4 rounded-xl border border-white/5 w-full mb-6">
                        <p className="text-sm text-zinc-300 mb-4">Edge has a built-in CSV export feature.</p>
                        <code className="block w-full px-4 py-2 bg-white/10 rounded-lg text-xs font-mono text-zinc-200">
                            edge://history
                        </code>
                    </div>

                    <div className="text-xs text-zinc-400 leading-relaxed">
                        1. Go to History (<strong>Ctrl+H</strong>)<br />
                        2. Click &ldquo;&hellip;&rdquo; (More options)<br />
                        3. Select &ldquo;Export browsing data&rdquo; (CSV)
                    </div>
                </div>
            </div>
        </div>
    );
}
