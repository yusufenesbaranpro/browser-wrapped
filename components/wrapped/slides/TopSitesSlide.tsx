import { AnalyzedData } from "@/lib/types";

interface TopSitesSlideProps {
    data: AnalyzedData;
}

export function TopSitesSlide({ data }: TopSitesSlideProps) {
    const maxVisits = Math.max(...data.topDomains.map(d => d.count), 1);

    return (
        <div className="flex flex-col items-center w-full max-w-4xl space-y-8 md:space-y-12">
            <h2 className="text-4xl md:text-5xl font-bold font-heading text-center animate-in fade-in slide-in-from-top-10 duration-700">
                Your Top Destinations
            </h2>

            <div className="w-full bg-white/5 backdrop-blur-xl rounded-2xl p-5 md:p-12 shadow-2xl border border-white/10 animate-in zoom-in-95 duration-700">
                <div className="flex items-center justify-between gap-3 mb-8 text-purple-100">
                    <h3 className="text-xl font-heading flex items-center gap-2">
                        <span className="text-2xl" aria-hidden="true">🌐</span>
                        Where your visits went
                    </h3>
                    <span className="text-sm font-mono text-purple-100">Share of visits</span>
                </div>

                <ol className="space-y-7">
                    {data.topDomains.slice(0, 5).map((domain) => {
                        const percentage = (domain.count / data.totalVisits) * 100;

                        return (
                            <li key={domain.domain}>
                                <div className="flex items-end justify-between gap-3 mb-2">
                                    <span className="min-w-0 text-lg md:text-xl font-bold font-mono text-white flex flex-wrap items-baseline gap-x-3">
                                        <span className="truncate">{domain.domain}</span>
                                        <span className="text-sm font-normal text-purple-100">{domain.count.toLocaleString()} visits</span>
                                    </span>
                                    <span className="text-sm md:text-base font-mono text-purple-50 flex-shrink-0">
                                        {percentage >= 1 ? Math.round(percentage) : "<1"}%
                                    </span>
                                </div>

                                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden" aria-hidden="true">
                                    <div
                                        className="h-full bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full transition-all duration-1000 ease-out"
                                        style={{ width: `${(domain.count / maxVisits) * 100}%` }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}
