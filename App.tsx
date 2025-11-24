import React, { useState } from 'react';
import { Header } from './components/Header';
import { ResultsView } from './components/ResultsView';
import { FeaturedParks } from './components/FeaturedParks';
import { searchParks } from './services/geminiService';
import { AppStatus, SearchResult, Location } from './types';
import { Search, MapPin, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [searchData, setSearchData] = useState<SearchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setStatus(AppStatus.LOADING);
    setErrorMsg(null);
    setSearchData(null);

    try {
      const result = await searchParks(query);
      setSearchData(result);
      setStatus(AppStatus.SUCCESS);
    } catch (err) {
      setErrorMsg("Ocurrió un error al buscar parques. Por favor intenta de nuevo.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleLocationSearch = () => {
    if (!navigator.geolocation) {
      setErrorMsg("La geolocalización no es soportada por tu navegador.");
      return;
    }

    setStatus(AppStatus.LOADING);
    setErrorMsg(null);
    setSearchData(null);
    setQuery("Ubicación actual");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLoc: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        try {
          const result = await searchParks("cerca de mí", userLoc);
          setSearchData(result);
          setStatus(AppStatus.SUCCESS);
        } catch (err) {
           setErrorMsg("Error al buscar cerca de tu ubicación.");
           setStatus(AppStatus.ERROR);
        }
      },
      (err) => {
        console.error(err);
        setErrorMsg("No se pudo obtener tu ubicación. Revisa los permisos.");
        setStatus(AppStatus.IDLE);
      }
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] selection:bg-emerald-500 selection:text-white overflow-x-hidden">
      <Header />

      {/* Hero Background Image */}
      <div className="absolute top-0 left-0 w-full h-[75vh] min-h-[600px] z-0 overflow-hidden">
        {/* Image Layer */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-105"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?q=80&w=2069&auto=format&fit=crop')` 
          }}
        />
        {/* Dark Overlay for Text Readability - Slightly darker for better contrast */}
        <div className="absolute inset-0 bg-black/40" />
        
        {/* Complex Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA]/20 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
      </div>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-6 pt-36 pb-12">
        
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center mb-20 md:mb-28 animate-in fade-in slide-in-from-bottom-6 duration-1000">
          
          <h2 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-8 leading-[1.05] drop-shadow-lg">
            Encuentra tu próximo <br />
            <span className="text-emerald-300">
              parque de calistenia
            </span>
          </h2>
          
          <p className="text-lg md:text-xl text-gray-100 mb-10 max-w-2xl mx-auto leading-relaxed drop-shadow-md font-medium text-opacity-90">
            Explora los mejores spots para entrenar al aire libre en España. 
            Usa nuestra IA para localizar barras, paralelas y equipamiento cerca de ti.
          </p>

          {/* Search Bar Component */}
          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto group">
            {/* Outer Glow/Blur */}
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/30 to-blue-500/30 rounded-[1.3rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            
            <div className="relative flex items-center bg-white/90 backdrop-blur-xl p-2.5 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/50 transition-all duration-300 focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:scale-[1.01]">
              
              <div className="pl-4 text-gray-400">
                <Search className="w-6 h-6" />
              </div>
              
              <input
                type="text"
                className="flex-1 w-full px-4 py-3 bg-transparent border-none outline-none text-gray-900 placeholder-gray-500 text-lg font-medium"
                placeholder="¿Dónde quieres entrenar? (ej: Madrid Río)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />

              <div className="flex items-center gap-2 pr-1">
                <button
                  type="button"
                  onClick={handleLocationSearch}
                  className="p-3 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all duration-200"
                  title="Usar mi ubicación"
                >
                  <MapPin className="w-6 h-6" />
                </button>
                
                <button
                  type="submit"
                  disabled={status === AppStatus.LOADING}
                  className="flex items-center gap-2 px-8 py-3.5 bg-gray-900 hover:bg-black text-white rounded-xl font-medium transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg active:scale-95 text-base"
                >
                  {status === AppStatus.LOADING ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <span>Buscar</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <div className="mt-3 flex justify-center gap-4 text-xs font-medium text-white/80">
              <span className="bg-black/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">Búsquedas populares:</span>
              <button type="button" onClick={() => setQuery('Barceloneta')} className="hover:text-white hover:underline decoration-emerald-400 underline-offset-4 transition-all">Barceloneta</button>
              <button type="button" onClick={() => setQuery('Madrid Río')} className="hover:text-white hover:underline decoration-emerald-400 underline-offset-4 transition-all">Madrid Río</button>
              <button type="button" onClick={() => setQuery('Jardín del Turia')} className="hover:text-white hover:underline decoration-emerald-400 underline-offset-4 transition-all">Turia</button>
            </div>
          </form>
        </div>

        {/* Decorative Background Elements for Main Content */}
        <div className="absolute top-[80vh] left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
          <div className="absolute left-[10%] top-[10%] w-96 h-96 bg-emerald-200/20 rounded-full blur-[100px]" />
          <div className="absolute right-[10%] top-[30%] w-96 h-96 bg-blue-200/20 rounded-full blur-[100px]" />
        </div>

        {/* Featured Parks (Only shown when IDLE and no results) */}
        {!searchData && status === AppStatus.IDLE && (
           <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
              <FeaturedParks />
           </div>
        )}

        {/* Error State */}
        {status === AppStatus.ERROR && errorMsg && (
          <div className="max-w-md mx-auto mb-12 animate-in fade-in zoom-in-95 duration-300">
             <div className="bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl flex items-center gap-3 text-sm shadow-sm">
               <AlertCircle className="w-5 h-5 shrink-0" />
               <span className="font-medium">{errorMsg}</span>
             </div>
          </div>
        )}

        {/* Results Area */}
        <div className="transition-all duration-500 ease-out min-h-[200px]">
          {searchData && status !== AppStatus.LOADING && (
            <ResultsView data={searchData} query={query} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-auto bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p className="font-medium text-gray-400">© {new Date().getFullYear()} Calistenia Locator.</p>
          <div className="flex items-center gap-8 font-medium">
            <a href="#" className="hover:text-emerald-600 transition-colors">Privacidad</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Términos</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Contacto</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;