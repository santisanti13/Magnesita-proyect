import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { MapPin, ExternalLink, Sparkles, Image as ImageIcon, Loader2, LayoutGrid, Map as MapIcon, Star } from 'lucide-react';
import { SearchResult, GroundingChunk } from '../types';
import { generateParkImage } from '../services/geminiService';

interface ResultsViewProps {
  data: SearchResult;
  query: string;
}

// Sub-component for individual park cards to handle their own image state
const ParkCard: React.FC<{ chunk: GroundingChunk }> = ({ chunk }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(true);

  const title = chunk.maps?.title || "Ubicación sin nombre";
  const mapUrl = chunk.maps?.uri;
  const snippets = chunk.maps?.placeAnswerSources?.reviewSnippets || [];

  useEffect(() => {
    let isMounted = true;
    
    const fetchImage = async () => {
      try {
        const generatedUrl = await generateParkImage(title);
        if (isMounted) {
          setImageUrl(generatedUrl);
        }
      } catch (error) {
        console.error("Failed to load image", error);
      } finally {
        if (isMounted) {
          setLoadingImage(false);
        }
      }
    };

    fetchImage();

    return () => { isMounted = false; };
  }, [title]);

  if (!chunk.maps) return null;

  return (
    <a 
      href={mapUrl} 
      target="_blank" 
      rel="noopener noreferrer"
      className="group relative flex flex-col bg-white rounded-3xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.08)] border border-gray-100 transition-all duration-300 overflow-hidden h-full hover:-translate-y-1"
    >
      {/* Image Container */}
      <div className="relative h-56 w-full overflow-hidden bg-gray-50">
        {loadingImage ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
              <span className="text-xs text-gray-400 font-medium tracking-wide">Generando vista...</span>
            </div>
          </div>
        ) : imageUrl ? (
          <>
            <img 
              src={imageUrl} 
              alt={title}
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
            />
            {/* Subtle overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
            <ImageIcon className="w-12 h-12 opacity-20" />
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex flex-col gap-1">
             <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Ubicación</span>
             </div>
            <h4 className="font-bold text-gray-900 text-xl leading-snug group-hover:text-emerald-700 transition-colors line-clamp-2">
              {title}
            </h4>
          </div>
        </div>

        {snippets.length > 0 ? (
           <div className="relative mb-5 mt-2 bg-gray-50 p-4 rounded-2xl border border-gray-100">
             <Star className="absolute top-3 right-3 w-4 h-4 text-yellow-400 fill-yellow-400" />
             <p className="text-sm text-gray-600 line-clamp-3 italic leading-relaxed">
              "{snippets[0].content}"
            </p>
           </div>
        ) : (
          <p className="text-sm text-gray-400 italic mb-5 mt-2">Sin reseñas disponibles</p>
        )}

        <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between text-sm">
          <span className="font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors flex items-center gap-2">
            Ver en Google Maps
            <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </a>
  );
};

export const ResultsView: React.FC<ResultsViewProps> = ({ data, query }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Determine map search query
  const mapQuery = query === "Ubicación actual" 
    ? "parques de calistenia cerca de mi" 
    : `parques de calistenia street workout en ${query}`;

  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* AI Insight Card */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-gray-100 relative overflow-hidden group">
          {/* Decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-[80px] opacity-60 pointer-events-none group-hover:opacity-80 transition-opacity duration-700" />
          
          <div className="relative flex flex-col md:flex-row gap-6 md:gap-8 items-start">
            <div className="p-3 bg-white rounded-2xl shadow-sm border border-emerald-100 text-emerald-500 shrink-0">
              <Sparkles className="w-6 h-6 fill-emerald-50" />
            </div>
            
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-4 tracking-tight flex items-center gap-2">
                Análisis de la zona
                <span className="text-xs font-normal text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">AI Generated</span>
              </h3>
              <div className="prose prose-gray prose-sm md:prose-base max-w-none text-gray-600 leading-relaxed">
                <ReactMarkdown 
                  components={{
                    p: ({node, ...props}) => <p className="mb-4 last:mb-0" {...props} />,
                    strong: ({node, ...props}) => <span className="font-bold text-gray-900" {...props} />,
                    ul: ({node, ...props}) => <ul className="space-y-2 my-4" {...props} />,
                    li: ({node, ...props}) => (
                      <li className="flex items-start gap-2.5" {...props}>
                        <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.4)]" />
                        <span>{props.children}</span>
                      </li>
                    ),
                  }}
                >
                  {data.text}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Locations Section */}
      {data.locations.length > 0 && (
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 px-2 gap-4">
            <div className="flex items-center gap-4">
              <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
                Parques encontrados
              </h3>
              <span className="flex items-center justify-center h-8 px-3 text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full">
                {data.locations.length}
              </span>
            </div>

            {/* View Toggle */}
            <div className="flex p-1.5 bg-gray-100 rounded-2xl self-start sm:self-auto border border-gray-200">
              <button 
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  viewMode === 'grid' 
                    ? 'bg-white text-gray-900 shadow-sm scale-100' 
                    : 'text-gray-500 hover:text-gray-900 scale-95 hover:scale-100'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                Tarjetas
              </button>
              <button 
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  viewMode === 'map' 
                    ? 'bg-white text-gray-900 shadow-sm scale-100' 
                    : 'text-gray-500 hover:text-gray-900 scale-95 hover:scale-100'
                }`}
              >
                <MapIcon className="w-4 h-4" />
                Mapa
              </button>
            </div>
          </div>
          
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              {data.locations.map((chunk, index) => (
                <ParkCard key={index} chunk={chunk} />
              ))}
            </div>
          ) : (
            <div className="w-full h-[650px] bg-gray-100 rounded-[2rem] overflow-hidden shadow-inner border border-gray-200 animate-in fade-in zoom-in-95 duration-500 relative">
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-gray-400">
                  <Loader2 className="w-8 h-8 animate-spin" />
               </div>
              <iframe
                title="Mapa de resultados"
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                marginHeight={0}
                marginWidth={0}
                src={mapSrc}
                className="w-full h-full relative z-10"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};