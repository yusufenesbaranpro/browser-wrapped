import { AnalyzedData } from "@/lib/types";
import { daysOfYear, dominantYear } from "@/lib/stats";

interface CalendarSlideProps {
    data: AnalyzedData;
}

const WEEKDAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];

export function CalendarSlide({ data }: CalendarSlideProps) {
    const year = dominantYear(data.visitsByDate);
    const days = daysOfYear(year, data.visitsByDate);
    const maxCount = Math.max(...days.map((d) => d.count), 1);
    const yearTotal = days.reduce((sum, d) => sum + d.count, 0);

    const getColor = (count: number) => {
        if (count === 0) return "bg-white/10";
        const intensity = count / maxCount;
        if (intensity < 0.2) return "bg-purple-300/40";
        if (intensity < 0.4) return "bg-purple-300/60";
        if (intensity < 0.6) return "bg-purple-200/80";
        if (intensity < 0.8) return "bg-pink-200";
        return "bg-white shadow-lg shadow-purple-500/50";
    };

    const months = Array.from({ length: 12 }, (_, m) => ({
        name: new Date(year, m, 1).toLocaleString("en-US", { month: "short" }),
        days: days.filter((d) => d.date.getMonth() === m),
    }));

    return (
        <div className="flex flex-col items-center w-full max-w-6xl space-y-5 animate-in fade-in slide-in-from-bottom-10 duration-700">
            <div className="text-center space-y-2">
                <h2 className="text-4xl md:text-5xl font-bold font-heading">
                    Your {year} at a Glance
                </h2>
                <p className="text-purple-100 font-mono text-sm">
                    {yearTotal.toLocaleString()} visits on {days.filter((d) => d.count > 0).length} days
                </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-purple-100" aria-hidden="true">
                <span>Less</span>
                <div className="flex gap-1">
                    {["bg-white/10", "bg-purple-300/40", "bg-purple-200/80", "bg-pink-200", "bg-white"].map((c) => (
                        <div key={c} className={`w-3 h-3 rounded-sm ${c}`} />
                    ))}
                </div>
                <span>More</span>
            </div>

            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-3 w-full">
                {months.map((month) => (
                    <div key={month.name} className="flex flex-col gap-1.5 bg-white/5 rounded-xl p-2 md:p-3 border border-white/10">
                        <h3 className="font-mono text-xs md:text-sm font-bold text-white">{month.name}</h3>
                        <div className="grid grid-cols-7 gap-[2px] md:gap-1">
                            {WEEKDAY_INITIALS.map((d, k) => (
                                <div key={k} className="text-[10px] leading-none text-purple-100 text-center" aria-hidden="true">{d}</div>
                            ))}

                            {/* Empty cells so day 1 lands on its weekday */}
                            {Array.from({ length: month.days[0].date.getDay() }).map((_, k) => (
                                <div key={`empty-${k}`} />
                            ))}

                            {month.days.map((day) => (
                                <div
                                    key={day.key}
                                    title={`${day.date.toDateString()}: ${day.count} visits`}
                                    className={`aspect-square rounded-[2px] ${getColor(day.count)}`}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
