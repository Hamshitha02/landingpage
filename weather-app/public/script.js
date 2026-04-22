document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('searchBtn');
    const cityInput = document.getElementById('cityInput');
    const weatherResult = document.getElementById('weatherResult');
    const loading = document.getElementById('loading');
    const errorDiv = document.getElementById('error');

    // UI Elements for weather data
    const cityNameEl = document.getElementById('cityName');
    const weatherIconEl = document.getElementById('weatherIcon');
    const temperatureEl = document.getElementById('temperature');
    const descriptionEl = document.getElementById('description');
    const humidityEl = document.getElementById('humidity');
    const windSpeedEl = document.getElementById('windSpeed');

    const fetchWeather = async () => {
        const city = cityInput.value.trim();
        
        if (!city) {
            showError('Please enter a city name.');
            return;
        }

        // Reset UI state
        errorDiv.classList.add('hidden');
        weatherResult.classList.add('hidden');
        loading.classList.remove('hidden');

        try {
            // Send request to our Node.js Backend API
            const response = await axios.get(`/api/weather?city=${encodeURIComponent(city)}`);
            const data = response.data;
            
            // Populate data into UI Elements
            cityNameEl.textContent = `${data.city}, ${data.country}`;
            temperatureEl.textContent = Math.round(data.temperature);
            descriptionEl.textContent = data.description;
            humidityEl.textContent = `${data.humidity}%`;
            windSpeedEl.textContent = `${data.windSpeed} m/s`;
            
            // Set weather Icon from OpenWeatherMap
            weatherIconEl.src = `https://openweathermap.org/img/wn/${data.icon}@2x.png`;
            
            // Hide loading, show result
            loading.classList.add('hidden');
            weatherResult.classList.remove('hidden');
            
        } catch (error) {
            loading.classList.add('hidden');
            
            // Specific Error Handling
            if (error.response && error.response.data && error.response.data.error) {
                showError(error.response.data.error);
            } else {
                showError('Network error or server is down. Please try again later.');
            }
        }
    };

    const showError = (message) => {
        errorDiv.textContent = message;
        errorDiv.classList.remove('hidden');
        weatherResult.classList.add('hidden');
        loading.classList.add('hidden');
    };

    // Event Listeners for Interaction
    searchBtn.addEventListener('click', fetchWeather);

    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            fetchWeather();
        }
    });
});
