/**
 * Portfolio. `url` is set only where a real public link exists; leave it null otherwise.
 * `cover`: a real image path, or null → the site renders a clearly labelled demo visualization.
 * `demo` picks which demo UI mockup to draw (components/ui/Mockups.tsx).
 */
export type ProjectId = "yukzor" | "saudiyaga" | "umra" | "monitoring" | "delivery" | "clopos";
export type MockupKind = "logistics" | "flights" | "travel" | "cctv" | "bot" | "pos";

export type Project = {
  id: ProjectId;
  name: string;
  demo: MockupKind;
  cover: string | null;
  url: string | null;
  /** Real stack (taken from the project repositories). Empty → "will be added" note. */
  tech: string[];
  /** Only set when known: live product, interactive demo, or in development. */
  status: "live" | "demo" | "dev" | null;
};

export const projects: Project[] = [
  { id: "yukzor", name: "YUKZOR", demo: "logistics", cover: null, url: "https://yukzor.uz", status: "live",
    tech: ["React 19", "TypeScript", "Vite", "MapLibre GL", "Three.js", "Zustand", "Capacitor (Android)"] },
  { id: "saudiyaga", name: "Saudiyaga.uz", demo: "flights", cover: null, url: null, status: "dev",
    tech: ["Next.js", "FastAPI", "PostgreSQL", "Gemini API", "Telegram Bot", "Docker"] },
  { id: "umra", name: "Umra Consulting", demo: "travel", cover: null, url: null, status: null,
    tech: ["HTML/CSS/JS", "Vercel Functions", "Telegram Bot API"] },
  { id: "monitoring", name: "AI Video Monitoring", demo: "cctv", cover: null, url: null, status: null, tech: [] },
  { id: "delivery", name: "Delivery Bot", demo: "bot", cover: "/images/delivery-bot.jpg", url: "https://t.me/Navzadostavkabot", status: "live",
    tech: ["Telegram Bot API", "Telegram Mini App"] },
  { id: "clopos", name: "CLOPOS", demo: "pos", cover: null, url: null, status: null,
    tech: ["Node.js", "TypeScript", "Fastify", "Telegraf", "Prisma", "PostgreSQL", "Next.js", "Clopos Open API"] },
];
