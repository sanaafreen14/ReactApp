import { useState } from "react";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch weather
  const fetchWeather = async () => {
    if (!city) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      // Step 1: Geocoding
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found. Please try again.");
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2: Weather
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: name,
        country,
        temperature: weatherData.current_weather.temperature,
        windspeed: weatherData.current_weather.windspeed,
        condition: weatherData.current_weather.weathercode,
      });
    } catch (err) {
      setError("Network error. Please try again later.",err);
    }

    setLoading(false);
  };

  // Map codes → readable text + icon
  const getCondition = (code) => {
    const conditions = {
      0: { text: "Clear sky", icon: "☀️" },
      1: { text: "Mainly clear", icon: "🌤️" },
      2: { text: "Partly cloudy", icon: "⛅" },
      3: { text: "Overcast", icon: "☁️" },
      45: { text: "Fog", icon: "🌫️" },
      51: { text: "Light drizzle", icon: "🌦️" },
      61: { text: "Rain", icon: "🌧️" },
      71: { text: "Snow", icon: "❄️" },
      95: { text: "Thunderstorm", icon: "⛈️" },
    };
    return conditions[code] || { text: "Unknown", icon: "❓" };
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 via-blue-50 to-gray-200 p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-6 sm:p-10">
        {/* Title */}
        <h1 className="text-3xl sm:text-4xl font-bold text-center mb-6 text-gray-800">
          Weather Now
        </h1>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="Enter city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-sm"
          />
          <button
            onClick={fetchWeather}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow transition"
          >
            Search
          </button>
        </div>

        {/* Status */}
        {loading && (
          <p className="text-center text-blue-600 animate-pulse">
            Fetching weather...
          </p>
        )}
        {error && (
          <p className="text-center text-red-500 font-medium">{error}</p>
        )}

        {/* Weather Card */}
        {weather && (
          <div className="mt-6 bg-gradient-to-br from-blue-50 to-gray-100 rounded-xl shadow-md p-6 text-center">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              {weather.city}, {weather.country}
            </h2>
            <div className="text-6xl mb-2">
              {getCondition(weather.condition).icon}
            </div>
            <p className="text-4xl font-bold text-gray-900 mb-1">
              {weather.temperature}°C
            </p>
            <p className="text-lg text-gray-700 mb-2">
              {getCondition(weather.condition).text}
            </p>
            <p className="text-sm text-gray-600">
              💨 Windspeed: {weather.windspeed} km/h
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
