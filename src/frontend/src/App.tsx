import { Toaster } from "@/components/ui/sonner";
import { WeatherDashboard } from "./components/WeatherDashboard";

function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined"
      ? window.location.hostname
      : "weather-prediction";
  const appId = encodeURIComponent(hostname);

  return (
    <footer
      className="border-t py-6 mt-4"
      style={{ borderColor: "oklch(0.3 0.05 258 / 0.5)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>© {year} Weather Prediction App. All rights reserved.</p>
        <p className="flex items-center gap-1.5">
          Built with{" "}
          <span className="text-sky-amber" aria-label="love">
            ♥
          </span>{" "}
          using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${appId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-cyan hover:underline font-medium"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <WeatherDashboard />
      <Footer />
      <Toaster />
    </>
  );
}
