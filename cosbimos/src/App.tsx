/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CosmosDisplay } from './components/CosmosDisplay';
import { generateCosmosData, CosmosData } from './services/gemini';
import { motion } from 'motion/react';
import { Search, Sparkles } from 'lucide-react';

export default function App() {
  const [data, setData] = useState<CosmosData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const result = await generateCosmosData(query);
      setData(result);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500 selection:text-white font-sans">
      <Navbar onSearch={handleSearch} />

      {!hasSearched ? (
        // Hero Section
        <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
          {/* Background Effects */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black z-0"></div>
          <div className="absolute w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px] -top-20 -left-20 animate-pulse"></div>
          <div className="absolute w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px] bottom-0 right-0 animate-pulse delay-1000"></div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 text-center px-4 max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8">
              <Sparkles className="w-4 h-4 text-blue-400 mr-2" />
              <span className="text-sm text-gray-300">Powered by Gemini AI</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
              COSBIMOS
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              The entire universe in your pocket. Explore stars, black holes, and the theories that bind them.
            </p>

            <div className="w-full max-w-xl mx-auto">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = e.currentTarget.elements.namedItem('hero-search') as HTMLInputElement;
                  if (input.value.trim()) handleSearch(input.value);
                }}
                className="relative group"
              >
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-6 w-6 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  name="hero-search"
                  type="text"
                  className="block w-full pl-12 pr-4 py-5 border border-white/10 rounded-2xl leading-5 bg-white/5 text-white placeholder-gray-500 focus:outline-none focus:bg-white/10 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-lg transition-all shadow-2xl shadow-blue-900/10"
                  placeholder="What do you want to discover today?"
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-2 bottom-2 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors"
                >
                  Explore
                </button>
              </form>
              
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {['Black Holes', 'Supernova', 'General Relativity', 'Mars', 'Dark Matter'].map((term) => (
                  <button
                    key={term}
                    onClick={() => handleSearch(term)}
                    className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-gray-400 hover:text-white hover:border-blue-500/50 hover:bg-blue-500/10 transition-all"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        // Results Section
        <div className="min-h-screen">
          {loading ? (
            <div className="h-[80vh] flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6"></div>
              <p className="text-xl text-gray-400 animate-pulse">Consulting the archives of the cosmos...</p>
            </div>
          ) : error ? (
            <div className="h-[80vh] flex flex-col items-center justify-center text-center px-4">
              <div className="text-red-500 text-6xl mb-4">!</div>
              <h2 className="text-2xl font-bold text-white mb-2">Transmission Interrupted</h2>
              <p className="text-gray-400 mb-6">{error}</p>
              <button 
                onClick={() => setHasSearched(false)}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
              >
                Return to Base
              </button>
            </div>
          ) : data ? (
            <CosmosDisplay data={data} />
          ) : null}
        </div>
      )}

      <Footer />
    </div>
  );
}
