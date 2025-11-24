import React, { useRef } from 'react';
import { MapPin, Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

const FAMOUS_PARKS = [
  {
    name: "Barceloneta Beach Workout",
    city: "Barcelona",
    image: "https://images.unsplash.com/photo-1540497077202-7c8a33801524?q=80&w=2070&auto=format&fit=crop",
    rating: 5.0,
    review: "Entrenar frente al mar es otro nivel. Las barras están perfectas y el ambiente es pura motivación.",
    author: "Marc G."
  },
  {
    name: "Parque del Retiro",
    city: "Madrid",
    image: "https://images.unsplash.com/photo-1596726884639-654bd4497e7f?q=80&w=2070&auto=format&fit=crop",
    rating: 4.9,
    review: "Un clásico. Mucha comunidad, barras altas para freestyle y zona de suelo muy amplia.",
    author: "Elena R."
  },
  {
    name: "Jardín del Turia (Tramo 9)",
    city: "Valencia",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2070&auto=format&fit=crop",
    rating: 4.9,
    review: "El mejor parque de Valencia. Equipamiento Kenguru Pro nuevo y siempre hay gente fuerte entrenando.",
    author: "Javi S."
  },
  {
    name: "Madrid Río",
    city: "Madrid",
    image: "https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=2069&auto=format&fit=crop",
    rating: 4.8,
    review: "Zona brutal para básicos. Las paralelas son muy anchas y cómodas. Vistas al río increíbles.",
    author: "Carlos M."
  },
  {
    name: "Forum Park",
    city: "Barcelona",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop",
    rating: 4.7,
    review: "Espacio inmenso y tranquilo. Ideal si quieres entrenar sin agobios de gente.",
    author: "Sofía L."
  }
];

export const FeaturedParks: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 340; // Card width + gap
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="w-full relative group/section">
      <div className="flex items-center justify-between mb-8 px-2">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
            Spots Legendarios
          </h3>
          <p className="text-sm text-gray-500 mt-1">Los parques mejor valorados por la comunidad</p>
        </div>
        
        {/* Navigation Buttons */}
        <div className="hidden md:flex gap-2">
          <button 
            onClick={() => scroll('left')}
            className="p-2 rounded-full border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-95 shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="p-2 rounded-full border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-95 shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative">
        {/* Gradient Masks */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10 pointer-events-none md:hidden" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10 pointer-events-none md:hidden" />

        <div 
          ref={scrollRef}
          className="flex overflow-x-auto pb-10 -mx-6 px-6 space-x-6 snap-x snap-mandatory no-scrollbar scroll-smooth"
        >
          {FAMOUS_PARKS.map((park, index) => (
            <div 
              key={index}
              className="group relative flex-none w-[300px] md:w-[360px] bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)] transition-all duration-300 snap-center overflow-hidden cursor-pointer hover:-translate-y-1 border border-gray-100"
            >
              {/* Image Section */}
              <div className="h-52 overflow-hidden relative">
                <img 
                  src={park.image} 
                  alt={park.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90" />
                
                <div className="absolute bottom-4 left-5 right-5 text-white">
                   <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center text-xs font-semibold bg-white/20 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full text-white">
                          <MapPin className="w-3 h-3 mr-1.5" />
                          {park.city}
                      </div>
                      <div className="flex items-center gap-1 bg-yellow-400/20 backdrop-blur-md px-2 py-1 rounded-full border border-yellow-400/30">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs font-bold text-yellow-100">{park.rating}</span>
                      </div>
                   </div>
                   <h4 className="font-bold text-xl leading-tight text-shadow-sm">{park.name}</h4>
                </div>
              </div>

              {/* Content Section */}
              <div className="p-6">
                <div className="relative mb-4">
                  <Quote className="absolute -top-1 -left-2 w-8 h-8 text-emerald-500/10 rotate-180" />
                  <p className="text-sm text-gray-600 italic pl-5 leading-relaxed relative z-10 font-medium">
                    "{park.review}"
                  </p>
                </div>
                
                <div className="flex items-center justify-end border-t border-gray-50 pt-4">
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                     Recomendado por {park.author}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};