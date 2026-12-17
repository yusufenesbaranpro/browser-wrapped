/**
 * Domain → category lookup used by the history analyzer.
 * Keys are hostnames without "www."; subdomains match their closest listed parent.
 */

export const CATEGORIES = [
    "Search",
    "Productivity",
    "Development",
    "Cloud/DevOps",
    "AI Tools",
    "Learning",
    "Social Media",
    "Communication",
    "Professional",
    "Video/Streaming",
    "Music",
    "Gaming",
    "Entertainment",
    "Email",
    "Design",
    "News",
    "Blog/Reading",
    "Reference",
    "Shopping",
    "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_MAP: Record<string, Category> = {
    // Development
    "github.com": "Development",
    "stackoverflow.com": "Development",
    "gitlab.com": "Development",
    "bitbucket.org": "Development",
    "localhost": "Development",
    "dev.to": "Development",
    "npmjs.com": "Development",
    "pypi.org": "Development",
    "replit.com": "Development",
    "glitch.com": "Development",
    "w3schools.com": "Development",
    "mdn.mozilla.org": "Development",
    "developer.mozilla.org": "Development",
    "codepen.io": "Development",
    "jsfiddle.net": "Development",
    "codesandbox.io": "Development",

    // Cloud / DevOps
    "aws.amazon.com": "Cloud/DevOps",
    "console.cloud.google.com": "Cloud/DevOps",
    "firebase.google.com": "Cloud/DevOps",
    "vercel.com": "Cloud/DevOps",
    "netlify.com": "Cloud/DevOps",
    "heroku.com": "Cloud/DevOps",
    "digitalocean.com": "Cloud/DevOps",

    // Learning
    "codecademy.com": "Learning",
    "freecodecamp.org": "Learning",
    "udemy.com": "Learning",
    "coursera.org": "Learning",
    "edx.org": "Learning",
    "khanacademy.org": "Learning",
    "pluralsight.com": "Learning",
    "skillshare.com": "Learning",
    "duolingo.com": "Learning",

    // Social Media
    "facebook.com": "Social Media",
    "twitter.com": "Social Media",
    "x.com": "Social Media",
    "instagram.com": "Social Media",
    "reddit.com": "Social Media",
    "tiktok.com": "Social Media",
    "pinterest.com": "Social Media",
    "tumblr.com": "Social Media",
    "snapchat.com": "Social Media",
    "mastodon.social": "Social Media",
    "threads.net": "Social Media",

    // Communication
    "messenger.com": "Communication",
    "whatsapp.com": "Communication",
    "telegram.org": "Communication",
    "discord.com": "Communication",
    "slack.com": "Communication",
    "zoom.us": "Communication",
    "teams.microsoft.com": "Communication",
    "meet.google.com": "Communication",
    "skype.com": "Communication",

    // Professional
    "linkedin.com": "Professional",

    // Video / Streaming
    "youtube.com": "Video/Streaming",
    "netflix.com": "Video/Streaming",
    "twitch.tv": "Video/Streaming",
    "hulu.com": "Video/Streaming",
    "disneyplus.com": "Video/Streaming",
    "primevideo.com": "Video/Streaming",
    "hbomax.com": "Video/Streaming",
    "max.com": "Video/Streaming",
    "peacocktv.com": "Video/Streaming",
    "vimeo.com": "Video/Streaming",
    "dailymotion.com": "Video/Streaming",
    "puhutv.com": "Video/Streaming",
    "exxen.com": "Video/Streaming",
    "blutv.com": "Video/Streaming",

    // Music
    "spotify.com": "Music",
    "soundcloud.com": "Music",
    "music.apple.com": "Music",
    "music.youtube.com": "Music",
    "deezer.com": "Music",
    "tidal.com": "Music",

    // Gaming
    "steamcommunity.com": "Gaming",
    "steampowered.com": "Gaming",
    "epicgames.com": "Gaming",
    "roblox.com": "Gaming",
    "minecraft.net": "Gaming",
    "battle.net": "Gaming",
    "ea.com": "Gaming",
    "ubisoft.com": "Gaming",

    // Entertainment
    "imdb.com": "Entertainment",
    "letterboxd.com": "Entertainment",
    "rottentomatoes.com": "Entertainment",

    // Search
    "google.com": "Search",
    "bing.com": "Search",
    "duckduckgo.com": "Search",
    "search.brave.com": "Search",
    "yandex.com": "Search",

    // Productivity
    "docs.google.com": "Productivity",
    "sheets.google.com": "Productivity",
    "slides.google.com": "Productivity",
    "drive.google.com": "Productivity",
    "calendar.google.com": "Productivity",
    "microsoft.com": "Productivity",
    "office.com": "Productivity",
    "notion.so": "Productivity",
    "trello.com": "Productivity",
    "asana.com": "Productivity",
    "todoist.com": "Productivity",
    "airtable.com": "Productivity",
    "obsidian.md": "Productivity",

    // Email
    "mail.google.com": "Email",
    "gmail.com": "Email",
    "outlook.live.com": "Email",
    "outlook.com": "Email",
    "yahoo.com": "Email",
    "protonmail.com": "Email",

    // Design
    "canva.com": "Design",
    "figma.com": "Design",
    "adobe.com": "Design",
    "behance.net": "Design",
    "dribbble.com": "Design",

    // AI Tools
    "chatgpt.com": "AI Tools",
    "chat.openai.com": "AI Tools",
    "openai.com": "AI Tools",
    "claude.ai": "AI Tools",
    "gemini.google.com": "AI Tools",
    "bard.google.com": "AI Tools",
    "perplexity.ai": "AI Tools",
    "copilot.microsoft.com": "AI Tools",
    "midjourney.com": "AI Tools",

    // News
    "medium.com": "Blog/Reading",
    "substack.com": "Blog/Reading",
    "wikipedia.org": "Reference",
    "nytimes.com": "News",
    "cnn.com": "News",
    "bbc.com": "News",
    "bbc.co.uk": "News",
    "theguardian.com": "News",
    "reuters.com": "News",
    "habr.com": "News",
    "quora.com": "Reference",
    "weather.com": "Reference",
    "hurriyet.com.tr": "News",
    "milliyet.com.tr": "News",
    "sabah.com.tr": "News",
    "ntv.com.tr": "News",

    // Shopping
    "amazon.com": "Shopping",
    "ebay.com": "Shopping",
    "etsy.com": "Shopping",
    "walmart.com": "Shopping",
    "aliexpress.com": "Shopping",
    "trendyol.com": "Shopping",
    "hepsiburada.com": "Shopping",
    "n11.com": "Shopping",
    "sahibinden.com": "Shopping",
    "dolap.com": "Shopping",
    "yemeksepeti.com": "Shopping",
    "getir.com": "Shopping",
    "migros.com.tr": "Shopping",
    "a101.com.tr": "Shopping",
};

const categoryCache = new Map<string, Category>();

/** Map a domain to its category using the longest matching suffix (docs.google.com beats google.com). */
export function getCategory(domain: string): Category {
    const cached = categoryCache.get(domain);
    if (cached) return cached;

    let category: Category = "Other";
    let candidate = domain;
    while (candidate) {
        if (Object.prototype.hasOwnProperty.call(CATEGORY_MAP, candidate)) {
            category = CATEGORY_MAP[candidate];
            break;
        }
        const dot = candidate.indexOf(".");
        if (dot === -1) break;
        candidate = candidate.slice(dot + 1);
    }
    categoryCache.set(domain, category);
    return category;
}
