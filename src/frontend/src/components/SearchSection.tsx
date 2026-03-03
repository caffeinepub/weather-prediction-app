import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, MapPin, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  type GeocodingResult,
  geocodeCity,
} from "../services/weatherApiService";

interface SearchSectionProps {
  onLocationSelect: (result: GeocodingResult) => void;
  isLoading: boolean;
}

export function SearchSection({
  onLocationSelect,
  isLoading,
}: SearchSectionProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setError(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (val.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsFetching(true);
      try {
        const results = await geocodeCity(val.trim());
        setSuggestions(results);
        setShowDropdown(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setIsFetching(false);
      }
    }, 350);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsFetching(true);
    setError(null);
    try {
      const results = await geocodeCity(query.trim());
      if (results.length === 0) {
        setError(`No location found for "${query}". Try a different spelling.`);
      } else {
        onLocationSelect(results[0]);
        setShowDropdown(false);
        setQuery(`${results[0].name}, ${results[0].country}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setIsFetching(false);
    }
  };

  const handleSuggestionClick = (result: GeocodingResult) => {
    onLocationSelect(result);
    setQuery(
      `${
        result.name + (result.admin1 ? `, ${result.admin1}` : "")
      }, ${result.country}`,
    );
    setShowDropdown(false);
    setSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
    if (e.key === "Escape") setShowDropdown(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Input
            data-ocid="search.search_input"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            placeholder="Search city, e.g. Tokyo, London, New York..."
            className="h-12 pl-4 pr-10 bg-white/8 border-white/20 focus:border-primary/70 placeholder:text-muted-foreground/60 text-base rounded-xl transition-all duration-200 focus:bg-white/12"
          />
          {(isFetching || isLoading) && (
            <Loader2
              data-ocid="search.loading_state"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground"
            />
          )}
        </div>
        <Button
          data-ocid="search.primary_button"
          onClick={handleSearch}
          disabled={isLoading || isFetching || !query.trim()}
          className="h-12 px-6 bg-primary/80 hover:bg-primary text-primary-foreground font-semibold rounded-xl shadow-glow transition-all duration-200 hover:shadow-glow hover:scale-[1.02]"
        >
          <Search className="w-4 h-4 mr-2" />
          Search
        </Button>
      </div>

      {/* Error */}
      <AnimatePresence>
        {error && (
          <motion.div
            data-ocid="search.error_state"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Autocomplete dropdown */}
      <AnimatePresence>
        {showDropdown && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 z-50 rounded-xl overflow-hidden border border-white/15 shadow-glass"
            style={{
              background: "oklch(0.18 0.03 255 / 0.95)",
              backdropFilter: "blur(20px)",
            }}
          >
            {suggestions.map((result) => (
              <button
                type="button"
                key={`${result.name}-${result.latitude}`}
                onClick={() => handleSuggestionClick(result)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors text-left border-b border-white/5 last:border-0"
              >
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <span className="text-sm font-medium text-foreground">
                    {result.name}
                  </span>
                  {result.admin1 && (
                    <span className="text-sm text-muted-foreground">
                      , {result.admin1}
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground/70">
                    {" "}
                    · {result.country}
                  </span>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
