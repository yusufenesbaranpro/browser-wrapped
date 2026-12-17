import { AnalyzedData } from "@/lib/types";
import { averagePerActiveDay } from "@/lib/stats";

interface IntroSlideProps {
    data: AnalyzedData;
}

export function IntroSlide({ data }: IntroSlideProps) {
    const { activeDays, perDay } = averagePerActiveDay(data);

    return (
        <div className="flex flex-col items-center w-full text-center space-y-10 md:space-y-12">
            <h2 className="text-4xl md:text-6xl font-bold font-heading animate-in fade-in slide-in-from-bottom-10 duration-700">
                Your Year in Browsing
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 w-full max-w-4xl items-center">
                <div className="space-y-8 text-left animate-in fade-in slide-in-from-left-10 duration-700 delay-150">
                    <div>
                        <div className="text-6xl md:text-8xl font-mono font-bold text-white tracking-tighter">
                            {data.totalVisits.toLocaleString()}
                        </div>
                        <div className="text-xl md:text-2xl text-purple-100 font-medium">
                            page visits
                        </div>
                    </div>

                    <div>
                        <div className="text-4xl md:text-5xl font-mono font-bold text-white tracking-tighter">
                            {data.uniqueDomains.toLocaleString()}
                        </div>
                        <div className="text-lg md:text-xl text-purple-100 font-medium">
                            unique websites explored
                        </div>
                    </div>

                    <p className="text-lg md:text-xl text-purple-50 max-w-sm">
                        Across <span className="font-bold text-white">{activeDays.toLocaleString()} active days</span>, that&apos;s
                        about <span className="font-bold text-white">{perDay.toLocaleString()} pages a day</span>.
                    </p>
                </div>

                <div className="space-y-4 animate-in fade-in slide-in-from-right-10 duration-700 delay-300">
                    <h3 className="text-2xl font-heading mb-6 text-left">Your Top Sites</h3>
                    <ol className="space-y-4">
                        {data.topDomains.slice(0, 3).map((domain, i) => (
                            <li key={domain.domain} className="bg-white/10 backdrop-blur-md rounded-xl p-4 flex items-center justify-between gap-3 group hover:bg-white/20 transition-colors">
                                <div className="flex items-center gap-4 min-w-0">
                                    <span className="font-mono text-purple-100 text-lg">#{i + 1}</span>
                                    <span className="font-medium text-lg truncate">{domain.domain}</span>
                                </div>
                                <span className="font-mono text-sm text-purple-100 flex-shrink-0">{domain.count.toLocaleString()} visits</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </div>
    );
}
