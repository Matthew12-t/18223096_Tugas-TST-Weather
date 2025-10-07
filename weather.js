function updateMap(lat, lng) {
    const mapContainer = document.getElementById('map-container');
    mapContainer.innerHTML = `
        <iframe 
            src="https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.1}%2C${lat-0.1}%2C${lng+0.1}%2C${lat+0.1}&amp;layer=mapnik&amp;marker=${lat}%2C${lng}" 
            style="border: none; width: 100%; height: 100%;">
        </iframe>
    `;
}

async function getForecastData(lat, lon) {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=717b64c259b63d6656a8032709d0a797`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching forecast:', error);
        return null;
    }
}

function formatDate(timestamp) {
    const date = new Date(timestamp * 1000);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return `${days[date.getDay()]}, ${date.getDate()}/${date.getMonth() + 1}`;
}

function getWeatherIcon(code) {
    const icons = {
        '01': '☀️',
        '02': '⛅',
        '03': '☁️',
        '04': '☁️',
        '09': '🌧️',
        '10': '🌦️',
        '11': '⛈️',
        '13': '❄️',
        '50': '🌫️'
    };
    return icons[code.substring(0, 2)] || '☀️';
}

async function getWeatherData(city = 'Bandung') {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=717b64c259b63d6656a8032709d0a797`);
        const data = await response.json();
        
        if (data.cod === '404') {
            throw new Error('City not found');
        }
        
        const tempC = (data.main.temp - 273.15).toFixed(1);
        const feelsLikeC = (data.main.feels_like - 273.15).toFixed(1);
        updateMap(data.coord.lat, data.coord.lon);
        
        // Get forecast data
        const forecast = await getForecastData(data.coord.lat, data.coord.lon);
        
        // Process forecast data to get daily forecasts
        let dailyForecasts = [];
        if (forecast) {
            const dailyMap = new Map();
            forecast.list.forEach(item => {
                const date = new Date(item.dt * 1000).toLocaleDateString();
                if (!dailyMap.has(date)) {
                    dailyMap.set(date, item);
                }
            });
            dailyForecasts = Array.from(dailyMap.values()).slice(1, 6); // Next 5 days
        }

        const weatherHtml = `
            <div class="search-container">
                <input type="text" id="cityInput" placeholder="Masukkan nama kota..." value="${city}">
                <button onclick="searchWeather()">Cari</button>
            </div>
            
            <div class="current-weather">
                <h2>${data.name}, ${data.sys.country}</h2>
                <div class="weather-now">
                    <div class="temp-big">${tempC}°C</div>
                    <div class="weather-icon-big">${getWeatherIcon(data.weather[0].icon)}</div>
                </div>
                <div class="weather-desc">${data.weather[0].description}</div>
            </div>

            <div class="weather-details">
                <div class="detail-item">
                    <span class="detail-icon">🌡️</span>
                    <span class="detail-label">Terasa seperti</span>
                    <span class="detail-value">${feelsLikeC}°C</span>
                </div>
                <div class="detail-item">
                    <span class="detail-icon">💧</span>
                    <span class="detail-label">Kelembaban</span>
                    <span class="detail-value">${data.main.humidity}%</span>
                </div>
                <div class="detail-item">
                    <span class="detail-icon">💨</span>
                    <span class="detail-label">Kecepatan Angin</span>
                    <span class="detail-value">${data.wind.speed} m/s</span>
                </div>
                <div class="detail-item">
                    <span class="detail-icon">📊</span>
                    <span class="detail-label">Tekanan</span>
                    <span class="detail-value">${data.main.pressure} hPa</span>
                </div>
            </div>

            <div class="forecast-section">
                <h3>Prakiraan 5 Hari Kedepan</h3>
                <div class="forecast-container">
                    ${dailyForecasts.map(day => `
                        <div class="forecast-day">
                            <div class="forecast-date">${formatDate(day.dt)}</div>
                            <div class="forecast-icon">${getWeatherIcon(day.weather[0].icon)}</div>
                            <div class="forecast-temp">${(day.main.temp - 273.15).toFixed(1)}°C</div>
                            <div class="forecast-desc">${day.weather[0].description}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.getElementById('weather-info').innerHTML = weatherHtml;

        // Add event listener for Enter key
        document.getElementById('cityInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchWeather();
            }
        });
    } catch (error) {
        console.error('Error fetching weather data:', error);
        document.getElementById('weather-info').innerHTML = `
            <div class="search-container">
                <input type="text" id="cityInput" placeholder="Masukkan nama kota...">
                <button onclick="searchWeather()">Cari</button>
            </div>
            <h2 class="error">Kota tidak ditemukan atau terjadi kesalahan saat memuat data cuaca</h2>
        `;
    }
}

function searchWeather() {
    const cityInput = document.getElementById('cityInput');
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
}

document.addEventListener('DOMContentLoaded', () => getWeatherData());