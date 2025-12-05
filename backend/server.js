require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
    try {
        if (process.env.MONGO_URI) {
            await mongoose.connect(process.env.MONGO_URI);
            console.log('MongoDB Connected');
        }
    } catch (err) {
        console.error('MongoDB connection error:', err.message);
    }
};
connectDB();

// Helper to map WMO codes to OpenWeatherMap icons/descriptions
const getWeatherDetails = (wmoCode) => {
    const codes = {
        0: { icon: '01d', desc: 'Clear sky' },
        1: { icon: '02d', desc: 'Mainly clear' },
        2: { icon: '03d', desc: 'Partly cloudy' },
        3: { icon: '04d', desc: 'Overcast' },
        45: { icon: '50d', desc: 'Fog' },
        48: { icon: '50d', desc: 'Depositing rime fog' },
        51: { icon: '09d', desc: 'Light drizzle' },
        53: { icon: '09d', desc: 'Moderate drizzle' },
        55: { icon: '09d', desc: 'Dense drizzle' },
        61: { icon: '10d', desc: 'Slight rain' },
        63: { icon: '10d', desc: 'Moderate rain' },
        65: { icon: '10d', desc: 'Heavy rain' },
        71: { icon: '13d', desc: 'Slight snow' },
        73: { icon: '13d', desc: 'Moderate snow' },
        75: { icon: '13d', desc: 'Heavy snow' },
        95: { icon: '11d', desc: 'Thunderstorm' },
    };
    return codes[wmoCode] || { icon: '03d', desc: 'Unknown' };
};

// Routes
app.get('/', (req, res) => {
    res.send('Weather App Backend is running');
});

// Weather Route (Using Open-Meteo Free API)
app.get('/api/weather/:city', async (req, res) => {
    try {
        const city = req.params.city;

        // 1. Geocoding: Get Lat/Lon for the city
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;
        const geoResponse = await axios.get(geoUrl);

        if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
            console.log(`City not found: ${city}`);
            return res.status(404).json({ error: 'City not found' });
        }

        const { latitude, longitude, name, country_code } = geoResponse.data.results[0];

        // 2. Weather: Get current weather using Lat/Lon with more details
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`;
        const weatherResponse = await axios.get(weatherUrl);
        const current = weatherResponse.data.current;

        // 3. Map to OpenWeatherMap format for frontend compatibility
        const weatherDetails = getWeatherDetails(current.weather_code);

        const formattedData = {
            name: name,
            sys: { country: country_code },
            main: {
                temp: current.temperature_2m,
                feels_like: current.apparent_temperature,
                humidity: current.relative_humidity_2m,
            },
            wind: {
                speed: current.wind_speed_10m
            },
            weather: [{
                icon: weatherDetails.icon,
                description: weatherDetails.desc
            }]
        };

        res.json(formattedData);

    } catch (error) {
        console.error('Error:', error.message);
        res.status(500).json({ error: 'Error fetching weather data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Using Open-Meteo (Free API) - No Key Required');
});
