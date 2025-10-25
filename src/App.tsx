import { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge, Sunrise, Sunset, Search, MapPin, CloudSnow, CloudDrizzle, CloudFog, CloudLightning, Moon } from 'lucide-react';

interface WeatherData {
  name: string;
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  visibility: number;
  sys: {
    sunrise: number;
    sunset: number;
    country: string;
  };
}

function App() {
  const [city, setCity] = useState('Paris');
  const [searchInput, setSearchInput] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  const API_KEY = 'bd5e378503939ddaee76f12ad7a97608';

  const fetchWeather = async (cityName: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric&lang=fr`
      );

      if (!response.ok) {
        throw new Error('Ville non trouvée');
      }

      const data = await response.json();
      setWeather(data);
      setCity(cityName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la récupération des données');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      fetchWeather(searchInput.trim());
      setSearchInput('');
    }
  };

  const getWeatherIcon = (weatherMain: string) => {
    const iconClass = "w-24 h-24";
    switch (weatherMain.toLowerCase()) {
      case 'clear':
        return <Sun className={`${iconClass} text-yellow-400`} />;
      case 'clouds':
        return <Cloud className={`${iconClass} text-gray-400`} />;
      case 'rain':
        return <CloudRain className={`${iconClass} text-blue-400`} />;
      case 'drizzle':
        return <CloudDrizzle className={`${iconClass} text-blue-300`} />;
      case 'snow':
        return <CloudSnow className={`${iconClass} text-blue-200`} />;
      case 'thunderstorm':
        return <CloudLightning className={`${iconClass} text-purple-400`} />;
      case 'mist':
      case 'fog':
        return <CloudFog className={`${iconClass} text-gray-300`} />;
      default:
        return <Cloud className={`${iconClass} text-gray-400`} />;
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getBackgroundGradient = () => {
    if (!weather) {
      return isDarkMode ? 'from-gray-900 to-slate-800' : 'from-blue-400 to-blue-600';
    }

    const weatherMain = weather.weather[0].main.toLowerCase();

    if (isDarkMode) {
      switch (weatherMain) {
        case 'clear':
          return 'from-slate-900 to-gray-800';
        case 'clouds':
          return 'from-gray-900 to-slate-800';
        case 'rain':
        case 'drizzle':
          return 'from-slate-900 to-gray-900';
        case 'snow':
          return 'from-slate-800 to-gray-800';
        case 'thunderstorm':
          return 'from-gray-950 to-slate-900';
        default:
          return 'from-gray-900 to-slate-800';
      }
    } else {
      switch (weatherMain) {
        case 'clear':
          return 'from-sky-300 to-blue-500';
        case 'clouds':
          return 'from-gray-400 to-gray-600';
        case 'rain':
        case 'drizzle':
          return 'from-slate-500 to-slate-700';
        case 'snow':
          return 'from-blue-100 to-blue-300';
        case 'thunderstorm':
          return 'from-gray-700 to-slate-900';
        default:
          return 'from-blue-400 to-blue-600';
      }
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBackgroundGradient()} transition-all duration-1000 flex items-center justify-center p-4`}>
      <div className="w-full max-w-4xl">
        {/* Theme Toggle Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={toggleTheme}
            className="p-3 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/30 transition-all border border-white/20"
            aria-label="Changer de thème"
          >
            {isDarkMode ? (
              <Sun className="w-6 h-6 text-yellow-300" />
            ) : (
              <Moon className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Rechercher une ville..."
              className="w-full px-6 py-4 pr-12 rounded-2xl bg-white/20 backdrop-blur-md text-white placeholder-white/70 text-lg focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-all"
            >
              <Search className="w-6 h-6 text-white" />
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-500/20 backdrop-blur-md text-white px-6 py-4 rounded-2xl mb-8 border border-red-300/30">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center text-white text-2xl">
            Chargement...
          </div>
        )}

        {weather && !loading && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/20">
            {/* Location */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <MapPin className="w-6 h-6 text-white" />
              <h1 className="text-3xl font-bold text-white">
                {weather.name}, {weather.sys.country}
              </h1>
            </div>

            {/* Main Weather Info */}
            <div className="flex flex-col items-center mb-8">
              <div className="mb-4">
                {getWeatherIcon(weather.weather[0].main)}
              </div>
              <div className="text-7xl font-bold text-white mb-2">
                {Math.round(weather.main.temp)}°C
              </div>
              <div className="text-2xl text-white/90 capitalize">
                {weather.weather[0].description}
              </div>
              <div className="text-xl text-white/70 mt-2">
                Ressenti: {Math.round(weather.main.feels_like)}°C
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Wind className="w-5 h-5 text-white/80" />
                  <span className="text-white/80 text-sm">Vent</span>
                </div>
                <div className="text-2xl font-semibold text-white">
                  {Math.round(weather.wind.speed * 3.6)} km/h
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="w-5 h-5 text-white/80" />
                  <span className="text-white/80 text-sm">Humidité</span>
                </div>
                <div className="text-2xl font-semibold text-white">
                  {weather.main.humidity}%
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Gauge className="w-5 h-5 text-white/80" />
                  <span className="text-white/80 text-sm">Pression</span>
                </div>
                <div className="text-2xl font-semibold text-white">
                  {weather.main.pressure} hPa
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="w-5 h-5 text-white/80" />
                  <span className="text-white/80 text-sm">Visibilité</span>
                </div>
                <div className="text-2xl font-semibold text-white">
                  {Math.round(weather.visibility / 1000)} km
                </div>
              </div>
            </div>

            {/* Sunrise & Sunset */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Sunrise className="w-5 h-5 text-white/80" />
                  <span className="text-white/80 text-sm">Lever du soleil</span>
                </div>
                <div className="text-2xl font-semibold text-white">
                  {formatTime(weather.sys.sunrise)}
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-2 mb-2">
                  <Sunset className="w-5 h-5 text-white/80" />
                  <span className="text-white/80 text-sm">Coucher du soleil</span>
                </div>
                <div className="text-2xl font-semibold text-white">
                  {formatTime(weather.sys.sunset)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
