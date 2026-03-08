import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, X, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SearchResult {
  id: number;
  name: string;
  email: string;
  location: string;
  crop: string;
}

export const SearchBar = ({ onSelectFarmer }: { onSelectFarmer: (farmerId: number) => void }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      searchFarmers(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const searchFarmers = async (q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/farmers/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results || []);
      setIsOpen(true);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (farmerId: number) => {
    onSelectFarmer(farmerId);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className="relative flex-1 max-w-md">
      <div className="relative">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Search farmer by name..."
          className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-10 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto"
          >
            {results.map((farmer) => (
              <button
                key={farmer.id}
                onClick={() => handleSelect(farmer.id)}
                className="w-full text-left p-4 hover:bg-blue-50 border-b border-slate-100 last:border-0 transition-colors"
              >
                <div className="font-semibold text-slate-900">{farmer.name}</div>
                <div className="text-sm text-slate-500">{farmer.email}</div>
                <div className="text-xs text-slate-400 mt-1">
                  {farmer.crop} • {farmer.location}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {loading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <Loader className="w-5 h-5 animate-spin text-blue-600" />
        </div>
      )}
    </div>
  );
};