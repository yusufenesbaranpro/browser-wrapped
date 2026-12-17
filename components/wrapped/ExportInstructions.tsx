"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";

type BrowserId = "chrome" | "edge" | "firefox" | "safari";

const TABS: { id: BrowserId; label: string }[] = [
    { id: "chrome", label: "Chrome" },
    { id: "edge", label: "Edge" },
    { id: "firefox", label: "Firefox" },
    { id: "safari", label: "Safari" },
];

function detectBrowser(): BrowserId {
    const ua = navigator.userAgent;
    if (/Edg\//.test(ua)) return "edge";
    if (/Firefox\//.test(ua) || /FxiOS\//.test(ua)) return "firefox";
    if (/Safari\//.test(ua) && !/Chrome\/|Chromium\/|CriOS\//.test(ua)) return "safari";
    return "chrome";
}

const subscribeNoop = () => () => {};
const getServerBrowser = (): BrowserId => "chrome";

const code = "rounded bg-black/50 px-1 py-0.5 font-mono text-[13px] text-purple-100 break-words";

function C({ children }: { children: ReactNode }) {
    return <code className={code}>{children}</code>;
}

const PANELS: Record<BrowserId, ReactNode> = {
    chrome: (
        <div className="space-y-4">
            <div>
                <h3 className="text-sm font-semibold text-white mb-1">Option 1 (easiest): upload the History file directly</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-zinc-300 leading-relaxed">
                    <li>Open <C>chrome://version</C> and note the <strong className="text-zinc-100">Profile Path</strong>.</li>
                    <li>Close Chrome (or copy the file while it runs).</li>
                    <li>Upload the file named <C>History</C> from that folder.</li>
                </ol>
            </div>
            <div>
                <h3 className="text-sm font-semibold text-white mb-1">Option 2: extension</h3>
                <ol className="list-decimal list-inside space-y-1 text-sm text-zinc-300 leading-relaxed">
                    <li>
                        Install{" "}
                        <a
                            href="https://chromewebstore.google.com/detail/export-chrome-history/dihloblpkeiddiaojbagoecedbfpifdj"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-purple-200 underline underline-offset-4 hover:text-white rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                        >
                            Export Chrome History
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        .
                    </li>
                    <li>Click its icon and choose <strong className="text-zinc-100">All Time</strong>.</li>
                    <li>Download <strong className="text-zinc-100">JSON</strong> or <strong className="text-zinc-100">CSV</strong>.</li>
                </ol>
            </div>
            <p className="text-sm text-zinc-300">
                Google Takeout&apos;s <C>Browser History.json</C> works too. Also applies to Brave, Opera and Vivaldi.
            </p>
        </div>
    ),
    edge: (
        <div className="space-y-4">
            <ol className="list-decimal list-inside space-y-1 text-sm text-zinc-300 leading-relaxed">
                <li>Open History (<strong className="text-zinc-100">Ctrl+H</strong>).</li>
                <li>Click <strong className="text-zinc-100">&hellip;</strong> (More options).</li>
                <li>Choose <strong className="text-zinc-100">Export browsing data</strong> (CSV) and upload it.</li>
            </ol>
            <p className="text-sm text-zinc-300">
                Alternatively, open <C>edge://version</C>, find the <strong className="text-zinc-100">Profile Path</strong> and upload the file named <C>History</C> from that folder.
            </p>
        </div>
    ),
    firefox: (
        <ol className="list-decimal list-inside space-y-1 text-sm text-zinc-300 leading-relaxed">
            <li>Open <C>about:support</C>.</li>
            <li>Next to <strong className="text-zinc-100">Profile Folder</strong>, click <strong className="text-zinc-100">Open Folder</strong>.</li>
            <li>Close Firefox.</li>
            <li>Upload <C>places.sqlite</C> directly.</li>
        </ol>
    ),
    safari: (
        <div className="space-y-3">
            <ol className="list-decimal list-inside space-y-1 text-sm text-zinc-300 leading-relaxed">
                <li>Quit Safari.</li>
                <li>In Finder press <strong className="text-zinc-100">&#8984;&#8679;G</strong> and go to <C>~/Library/Safari</C>.</li>
                <li>Copy <C>History.db</C> to the Desktop and upload it.</li>
            </ol>
            <p className="text-sm text-zinc-300">
                If you can&apos;t open the folder, give your browser Full Disk Access in System Settings &rarr; Privacy &amp; Security.
            </p>
        </div>
    ),
};

export function ExportInstructions() {
    const detected = useSyncExternalStore(subscribeNoop, detectBrowser, getServerBrowser);
    const [chosen, setChosen] = useState<BrowserId | null>(null);
    const active = chosen ?? detected;
    const tabRefs = useRef<Record<BrowserId, HTMLButtonElement | null>>({
        chrome: null, edge: null, firefox: null, safari: null,
    });

    const select = (id: BrowserId, focus = false) => {
        setChosen(id);
        if (focus) tabRefs.current[id]?.focus();
    };

    const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
        const i = TABS.findIndex((t) => t.id === active);
        let next = -1;
        if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
        else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = TABS.length - 1;
        if (next < 0) return;
        e.preventDefault();
        select(TABS[next].id, true);
    };

    return (
        <section id="export-instructions" aria-labelledby="export-heading" className="w-full scroll-mt-6 text-left">
            <h2 id="export-heading" className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2">
                <span aria-hidden="true" className="inline-flex w-7 h-7 items-center justify-center rounded-full bg-purple-500/20 text-purple-200 text-sm font-mono">1</span>
                Export your history
            </h2>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 md:p-5">
                <div role="tablist" aria-label="Browser" className="grid grid-cols-4 gap-1 sm:flex sm:flex-wrap mb-4 border-b border-white/10 pb-3">
                    {TABS.map((t) => {
                        const selected = t.id === active;
                        return (
                            <button
                                key={t.id}
                                ref={(el) => { tabRefs.current[t.id] = el; }}
                                type="button"
                                role="tab"
                                id={`tab-${t.id}`}
                                aria-selected={selected}
                                aria-controls={`panel-${t.id}`}
                                tabIndex={selected ? 0 : -1}
                                onClick={() => select(t.id)}
                                onKeyDown={onKeyDown}
                                className={`px-2 sm:px-4 py-2 rounded-full text-sm font-medium text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                                    selected
                                        ? "bg-purple-500/30 text-white border border-purple-400/60"
                                        : "bg-white/5 text-zinc-200 border border-white/10 hover:bg-white/10"
                                }`}
                            >
                                {t.label}
                            </button>
                        );
                    })}
                </div>

                {TABS.map((t) => (
                    <div
                        key={t.id}
                        role="tabpanel"
                        id={`panel-${t.id}`}
                        aria-labelledby={`tab-${t.id}`}
                        hidden={t.id !== active}
                        tabIndex={0}
                        className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                    >
                        {PANELS[t.id]}
                    </div>
                ))}

                <p className="mt-4 flex items-start gap-2 text-sm text-zinc-300 border-t border-white/10 pt-3">
                    <ShieldCheck className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-400" aria-hidden="true" />
                    The file is read only in your browser and never uploaded anywhere.
                </p>
            </div>
        </section>
    );
}
