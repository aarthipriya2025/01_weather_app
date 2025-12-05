import { useState } from 'react';
import axios from 'axios';
import './WeatherCard.css';

const WeatherCard = () => {
    const [city, setCity] = useState('');
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchWeather = async (e) => {
        e.preventDefault();
        if (!city) return;

        setLoading(true);
        setError('');
        setWeather(null);

        try {
            // Assuming backend is running on port 5000
            const response = await axios.get(`http://localhost:5000/api/weather/${city}`);
            setWeather(response.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch weather data');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="weather-card glass">
            {/* <h2>Live Weather</h2> */}
            <form onSubmit={fetchWeather} className="search-form">
                <input
                    type="text"
                    placeholder="Enter city name..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Searching...' : 'Search'}
                </button>
            </form>

            {error && <p className="error">{error}</p>}

            {weather && (
                <div className="weather-info">
                    <div className="weather-main">
                        <img
                            src={`http://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                            alt={weather.weather[0].description}
                        />
                        <div className="temp">
                            {Math.round(weather.main.temp)}°C
                        </div>
                    </div>
                    <div className="weather-details">
                        <h3>{weather.name}, {weather.sys.country}</h3>
                        <p className="desc">{weather.weather[0].description}</p>
                        <div className="stats">
                            <div className="stat-item">
                                <span>Humidity</span>
                                <span>{weather.main.humidity}%</span>
                            </div>
                            <div className="stat-item">
                                <span>Feels Like</span>
                                <span>{Math.round(weather.main.feels_like)}°C</span>
                            </div>
                            <div className="stat-item">
                                <span>Wind</span>
                                <span>{weather.wind.speed} km/h</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WeatherCard;
