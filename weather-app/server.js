const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware to serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Helper to translate Open-Meteo WMO Weather codes
const getWmoInfo = (code) => {
    switch (true) {
        case (code === 0): return { desc: 'Clear sky', icon: '01d' };
        case (code === 1): return { desc: 'Mainly clear', icon: '02d' };
        case (code === 2): return { desc: 'Partly cloudy', icon: '03d' };
        case (code === 3): return { desc: 'Overcast', icon: '04d' };
        case (code === 45 || code === 48): return { desc: 'Fog', icon: '50d' };
        case (code >= 51 && code <= 57): return { desc: 'Drizzle', icon: '09d' };
        case (code >= 61 && code <= 65): return { desc: 'Rain', icon: '10d' };
        case (code >= 66 && code <= 67): return { desc: 'Freezing Rain', icon: '13d' };
        case (code >= 71 && code <= 77): return { desc: 'Snow fall', icon: '13d' };
        case (code >= 80 && code <= 82): return { desc: 'Rain showers', icon: '09d' };
        case (code >= 85 && code <= 86): return { desc: 'Snow showers', icon: '13d' };
        case (code >= 95 && code <= 99): return { desc: 'Thunderstorm', icon: '11d' };
        default: return { desc: 'Unknown weather', icon: '03d' };
    }
};

app.get('/api/weather', async (req, res) => {
    const city = req.query.city;
    
    if (!city) {
        return res.status(400).json({ error: 'City is required' });
    }

    try {
        // 1. Geocoding API to get Latitude & Longitude (Free, Public)
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await axios.get(geoUrl);
        
        if (!geoResponse.data.results || geoResponse.data.results.length === 0) {
            return res.status(404).json({ error: 'City not found. Please try again.' });
        }
        
        const loc = geoResponse.data.results[0];

        // 2. Fetch Weather using Lat & Lon (Free, Public)
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
        const weatherResponse = await axios.get(weatherUrl);
        const current = weatherResponse.data.current;
        
        const wmoInfo = getWmoInfo(current.weather_code);

        // Map data to maintain frontend compatibility
        const weatherObj = {
            temperature: current.temperature_2m,
            humidity: current.relative_humidity_2m,
            windSpeed: current.wind_speed_10m,
            description: wmoInfo.desc,
            icon: wmoInfo.icon,
            city: loc.name,
            country: loc.country || ''
        };

        res.json(weatherObj);
    } catch (error) {
        console.error('Error fetching weather data:', error.message);
        res.status(500).json({ error: 'An error occurred while fetching weather data. Please try again.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser to view the app!`);
});
