import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { CosmosData, generateCosmosImage } from '../services/gemini';
import { Sparkles, Info, Clock, Activity } from 'lucide-react';

interface CosmosDisplayProps {
  data: CosmosData;
}

export function CosmosDisplay({ data }: CosmosDisplayProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  useEffect(() => {
    let mounted = true;
    
    async function fetchImage() {
      if (!data.imagePrompt) return;
      
      setLoadingImage(true);
      try {
        const url = await generateCosmosImage(data.imagePrompt);
        if (mounted) setImageUrl(url);
      } catch (err) {
        console.error("Failed to generate image", err);
      } finally {
        if (mounted) setLoadingImage(false);
      }
    }

    // Reset image when data changes
    setImageUrl(null);
    fetchImage();

    return () => { mounted = false; };
  }, [data.name, data.imagePrompt]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", stiffness: 50 } as const
    }
  };

  return (
    <motion.div 
      className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="mb-12 text-center md:text-left">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
          {data.type}
        </div>
        <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tighter mb-6">
          {data.name}
        </h1>
        <p className="text-xl md:text-2xl text-gray-300 max-w-3xl leading-relaxed">
          {data.shortDescription}
        </p>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Stats & History */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Key Data Grid */}
          <motion.div variants={itemVariants}>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <Activity className="w-6 h-6 mr-2 text-blue-500" />
              Key Data
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(data.keyData).map(([key, value], index) => (
                <motion.div 
                  key={key}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/10 transition-colors"
                >
                  <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">{key}</p>
                  <p className="text-2xl md:text-3xl font-bold text-blue-400 font-mono">{value}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* History Section */}
          <motion.div variants={itemVariants} className="bg-zinc-900/50 border border-white/10 rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <Clock className="w-6 h-6 mr-2 text-blue-500" />
              History & Discovery
            </h2>
            <div className="prose prose-invert prose-lg max-w-none prose-headings:text-blue-400 prose-strong:text-blue-300">
              <ReactMarkdown>{data.detailedHistory}</ReactMarkdown>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Visuals */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Generated Image Card */}
          <motion.div variants={itemVariants} className="sticky top-24">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-zinc-800 border border-white/10 shadow-2xl">
              {loadingImage ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-gray-400 text-sm animate-pulse">Generating visualization...</p>
                </div>
              ) : imageUrl ? (
                <motion.img 
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7 }}
                  src={imageUrl} 
                  alt={data.name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                  No image available
                </div>
              )}
              
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6">
                <div className="flex items-center space-x-2 text-white/80 text-sm">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  <span>AI Generated Visualization</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6">
              <button className="w-full flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white py-4 rounded-xl font-semibold transition-all backdrop-blur-md border border-white/10">
                <Info className="w-5 h-5" />
                <span>Learn More</span>
              </button>
            </div>
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
}
