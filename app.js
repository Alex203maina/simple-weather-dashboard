// Weather Dashboard Application
class WeatherDashboard {
    constructor() {
        // API Configuration
        this.API_KEY = '097a216ab16a328fb32dff0f29a6b7c8'; 
        this.BASE_URL = 'https://api.openweathermap.org/data/2.5';
        
        // State Management
        this.currentUnit = 'metric'; // 
        this.savedCities = JSON.parse(localStorage.getItem('savedCities')) || [];
        this.currentWeatherData = null;
        
        // DOM Elements
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.currentLocationBtn = document.getElementById('currentLocationBtn');
        this.unitToggle = document.getElementById('unitToggle');
        this.unitOptions = document.querySelectorAll('.unit-option');
        this.saveCityBtn = document.getElementById('saveCityBtn');
        
        // Weather Display Elements
        this.currentWeatherSection = document.getElementById('currentWeatherSection');
        this.forecastSection = document.getElementById('forecastSection');
        this.forecastContainer = document.getElementById('forecastContainer');
        this.savedCitiesContainer = document.getElementById('savedCitiesContainer');
        this.noSavedCities = document.getElementById('noSavedCities');
        this.mapContainer = document.getElementById('mapContainer');
        this.lastUpdate = document.querySelector('#lastUpdate span');
        
        // Initialize the application
        this.init();
    }
    
    init() {
        // Set up event listeners
        this.setupEventListeners();
        
        // Load saved cities
        this.loadSavedCities();
        
        // Set default city (London) on load
        this.fetchWeatherData('Nairobi');
        
        // Update time display
        this.updateTime();
        setInterval(() => this.updateTime(), 60000); // Update every minute
    }
    
    setupEventListeners() {
        // Search button click
        this.searchBtn.addEventListener('click', () => {
            const city = this.cityInput.value.trim();
            if (city) {
                this.fetchWeatherData(city);
            }
        });
        
        // Enter key in search input
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchBtn.click();
            }
        });
        
        // Current location button
        this.currentLocationBtn.addEventListener('click', () => {
            this.getCurrentLocation();
        });
        
        // Unit toggle
        this.unitOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                const unit = e.target.dataset.unit;
                this.setUnit(unit);
            });
        });
        
        // Save city button
        this.saveCityBtn.addEventListener('click', () => {
            if (this.currentWeatherData) {
                this.saveCurrentCity();
            }
        });
    }
    
    setUnit(unit) {
        if (this.currentUnit !== unit) {
            this.currentUnit = unit;
            
            // Update button text
            const unitBtn = document.querySelector('#unitToggle i');
            unitBtn.nextSibling.textContent = unit === 'metric' ? ' °C' : ' °F';
            
            // Update display if we have data
            if (this.currentWeatherData) {
                this.updateWeatherDisplay(this.currentWeatherData);
            }
        }
    }
    
    async fetchWeatherData(city) {
        try {
            // Show loading modal
            this.showLoading(true);
            
            // Fetch current weather
            const currentWeatherUrl = `${this.BASE_URL}/weather?q=${city}&appid=${this.API_KEY}&units=${this.currentUnit}`;
            const currentResponse = await fetch(currentWeatherUrl);
            
            if (!currentResponse.ok) {
                throw new Error('City not found');
            }
            
            const currentData = await currentResponse.json();
            
            // Fetch forecast data
            const forecastUrl = `${this.BASE_URL}/forecast?q=${city}&appid=${this.API_KEY}&units=${this.currentUnit}`;
            const forecastResponse = await fetch(forecastUrl);
            const forecastData = await forecastResponse.json();
            
            // Store the data
            this.currentWeatherData = {
                current: currentData,
                forecast: forecastData
            };
            
            // Update the display
            this.updateWeatherDisplay(this.currentWeatherData);
            
            // Update map (placeholder for now - in a real app, you'd use a mapping library)
            this.updateMap(currentData.coord.lat, currentData.coord.lon);
            
            // Hide loading
            this.showLoading(false);
            
            // Clear input
            this.cityInput.value = '';
            
            // Update last update time
            this.updateLastUpdateTime();
            
        } catch (error) {
            console.error('Error fetching weather data:', error);
            this.showLoading(false);
            this.showError('Unable to fetch weather data. Please check the city name and try again.');
        }
    }
    
    updateWeatherDisplay(data) {
        const current = data.current;
        
        // Show sections
        this.currentWeatherSection.style.display = 'block';
        this.forecastSection.style.display = 'block';
        
        // Update current weather
        document.getElementById('currentCity').textContent = `${current.name}`;
        document.getElementById('currentCountry').textContent = current.sys.country;
        document.getElementById('currentTemp').textContent = `${Math.round(current.main.temp)}°`;
        document.getElementById('currentDescription').textContent = current.weather[0].description;
        
        // Update weather icon
        const weatherIcon = document.getElementById('currentWeatherIcon');
        this.setWeatherIcon(weatherIcon, current.weather[0].id, current.weather[0].icon);
        
        // Update details
        document.getElementById('feelsLike').textContent = `${Math.round(current.main.feels_like)}°`;
        document.getElementById('humidity').textContent = `${current.main.humidity}%`;
        document.getElementById('windSpeed').textContent = `${current.wind.speed} ${this.currentUnit === 'metric' ? 'm/s' : 'mph'}`;
        document.getElementById('pressure').textContent = `${current.main.pressure} hPa`;
        
        // Convert sunrise/sunset times
        const sunriseTime = new Date(current.sys.sunrise * 1000);
        const sunsetTime = new Date(current.sys.sunset * 1000);
        document.getElementById('sunrise').textContent = sunriseTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        document.getElementById('sunset').textContent = sunsetTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        // Update forecast
        this.updateForecastDisplay(data.forecast);
        
        // Add fade-in animation
        this.currentWeatherSection.classList.add('fade-in');
        this.forecastSection.classList.add('fade-in');
    }
    
    updateForecastDisplay(forecastData) {
        // Clear previous forecast
        this.forecastContainer.innerHTML = '';
        
        // Get daily forecast (API returns 3-hour intervals, we'll take one per day)
        const dailyForecasts = [];
        const datesAdded = new Set();
        
        forecastData.list.forEach(item => {
            const date = new Date(item.dt * 1000).toLocaleDateString();
            
            if (!datesAdded.has(date) && dailyForecasts.length < 5) {
                datesAdded.add(date);
                dailyForecasts.push(item);
            }
        });
        
        // Create forecast cards
        dailyForecasts.forEach(forecast => {
            const date = new Date(forecast.dt * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            const forecastCard = document.createElement('div');
            forecastCard.className = 'col-md forecast-card fade-in';
            forecastCard.innerHTML = `
                <div class="forecast-date">${dayName}<br><small>${monthDay}</small></div>
                <div class="forecast-icon">
                    <i class="fas ${this.getWeatherIconClass(forecast.weather[0].id, forecast.weather[0].icon)}"></i>
                </div>
                <div class="forecast-temp">${Math.round(forecast.main.temp)}°</div>
                <div class="forecast-desc">${forecast.weather[0].description}</div>
                <div class="mt-2">
                    <small>H: ${Math.round(forecast.main.temp_max)}° | L: ${Math.round(forecast.main.temp_min)}°</small>
                </div>
            `;
            
            this.forecastContainer.appendChild(forecastCard);
        });
    }
    
    setWeatherIcon(iconElement, weatherId, iconCode) {
        // Map weather conditions to icon classes
        let iconClass = 'fa-sun'; // default
        
        if (weatherId >= 200 && weatherId < 300) {
            iconClass = 'fa-bolt'; // thunderstorm
        } else if (weatherId >= 300 && weatherId < 400) {
            iconClass = 'fa-cloud-rain'; // drizzle
        } else if (weatherId >= 500 && weatherId < 600) {
            iconClass = 'fa-cloud-showers-heavy'; // rain
        } else if (weatherId >= 600 && weatherId < 700) {
            iconClass = 'fa-snowflake'; // snow
        } else if (weatherId >= 700 && weatherId < 800) {
            iconClass = 'fa-smog'; // atmosphere
        } else if (weatherId === 800) {
            iconClass = iconCode.includes('d') ? 'fa-sun' : 'fa-moon'; // clear
        } else if (weatherId > 800) {
            iconClass = 'fa-cloud'; // clouds
        }
        
        iconElement.className = `fas ${iconClass} weather-icon-large`;
        
        // Add color class based on weather
        const colorClass = this.getWeatherColorClass(weatherId);
        iconElement.classList.add(colorClass);
    }
    
    getWeatherIconClass(weatherId, iconCode) {
        // Simplified version for forecast icons
        if (weatherId >= 200 && weatherId < 300) return 'fa-bolt';
        if (weatherId >= 300 && weatherId < 400) return 'fa-cloud-rain';
        if (weatherId >= 500 && weatherId < 600) return 'fa-cloud-showers-heavy';
        if (weatherId >= 600 && weatherId < 700) return 'fa-snowflake';
        if (weatherId >= 700 && weatherId < 800) return 'fa-smog';
        if (weatherId === 800) return iconCode.includes('d') ? 'fa-sun' : 'fa-moon';
        if (weatherId > 800) return 'fa-cloud';
        return 'fa-sun';
    }
    
    getWeatherColorClass(weatherId) {
        if (weatherId >= 200 && weatherId < 300) return 'weather-stormy';
        if (weatherId >= 300 && weatherId < 600) return 'weather-rainy';
        if (weatherId >= 600 && weatherId < 700) return 'weather-snowy';
        if (weatherId >= 700 && weatherId < 800) return 'weather-cloudy';
        if (weatherId === 800) return 'weather-sunny';
        if (weatherId > 800) return 'weather-cloudy';
        return 'weather-sunny';
    }
    
    updateMap(lat, lon) {

        this.mapContainer.innerHTML = `
            <div class="map-placeholder">
                <i class="fas fa-map-marked-alt fa-3x mb-3"></i>
                <h4>Weather Map</h4>
                <p>Location: ${lat.toFixed(2)}° N, ${lon.toFixed(2)}° E</p>
                <p class="small"></p>
            </div>
        `;
    }
    
    saveCurrentCity() {
        if (!this.currentWeatherData) return;
        
        const cityData = {
            id: this.currentWeatherData.current.id,
            name: this.currentWeatherData.current.name,
            country: this.currentWeatherData.current.sys.country,
            temp: Math.round(this.currentWeatherData.current.main.temp),
            description: this.currentWeatherData.current.weather[0].description,
            timestamp: Date.now()
        };
        
        // Check if city is already saved
        const existingIndex = this.savedCities.findIndex(city => city.id === cityData.id);
        
        if (existingIndex === -1) {
            // Add new city
            this.savedCities.push(cityData);
        } else {
            // Update existing city
            this.savedCities[existingIndex] = cityData;
        }
        
        // Limit to 10 saved cities
        if (this.savedCities.length > 10) {
            this.savedCities = this.savedCities.slice(-10);
        }
        
        // Save to localStorage
        localStorage.setItem('savedCities', JSON.stringify(this.savedCities));
        
        // Update display
        this.loadSavedCities();
        
        // Show confirmation
        this.showNotification(`${cityData.name} has been saved to your cities!`);
    }
    
    loadSavedCities() {
        this.savedCitiesContainer.innerHTML = '';
        
        if (this.savedCities.length === 0) {
            this.noSavedCities.style.display = 'block';
            return;
        }
        
        this.noSavedCities.style.display = 'none';
        
        // Sort by most recently added/updated
        const sortedCities = [...this.savedCities].sort((a, b) => b.timestamp - a.timestamp);
        
        sortedCities.forEach(city => {
            const cityCard = document.createElement('div');
            cityCard.className = 'saved-city-card fade-in';
            cityCard.innerHTML = `
                <div>
                    <div class="saved-city-name">${city.name}, ${city.country}</div>
                    <div class="saved-city-desc small text-muted">${city.description}</div>
                </div>
                <div class="d-flex align-items-center">
                    <div class="saved-city-temp me-3">${city.temp}°</div>
                    <button class="delete-city-btn" data-id="${city.id}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            
            // Add click event to load city weather
            cityCard.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-city-btn') && 
                    !e.target.closest('.delete-city-btn')) {
                    this.fetchWeatherData(city.name);
                }
            });
            
            // Add delete button event
            const deleteBtn = cityCard.querySelector('.delete-city-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteSavedCity(city.id);
            });
            
            this.savedCitiesContainer.appendChild(cityCard);
        });
    }
    
    deleteSavedCity(cityId) {
        this.savedCities = this.savedCities.filter(city => city.id !== cityId);
        localStorage.setItem('savedCities', JSON.stringify(this.savedCities));
        this.loadSavedCities();
        this.showNotification('City removed from saved list');
    }
    
    async getCurrentLocation() {
        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by your browser');
            return;
        }
        
        this.showLoading(true);
        
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    
                    // Reverse geocoding to get city name
                    const geocodeUrl = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${this.API_KEY}`;
                    const response = await fetch(geocodeUrl);
                    const data = await response.json();
                    
                    if (data && data.length > 0) {
                        const cityName = data[0].name;
                        this.fetchWeatherData(cityName);
                    } else {
                        throw new Error('Location not found');
                    }
                } catch (error) {
                    console.error('Error getting location:', error);
                    this.showLoading(false);
                    this.showError('Unable to get your location. Please try searching manually.');
                }
            },
            (error) => {
                console.error('Geolocation error:', error);
                this.showLoading(false);
                this.showError('Unable to access your location. Please check permissions.');
            }
        );
    }
    
    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        // Update any time displays
        const timeElements = document.querySelectorAll('.current-time');
        timeElements.forEach(el => {
            el.textContent = timeString;
        });
    }
    
    updateLastUpdateTime() {
        const now = new Date();
        this.lastUpdate.textContent = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }
    
    showLoading(show) {
        if (show) {
            // Create and show modal
            const modalHtml = `
                <div class="modal fade show d-block" id="loadingModal" tabindex="-1" style="background-color: rgba(0,0,0,0.5)">
                    <div class="modal-dialog modal-dialog-centered">
                        <div class="modal-content">
                            <div class="modal-body text-center p-5">
                                <div class="spinner-border text-primary mb-3" role="status" style="width: 3rem; height: 3rem;">
                                    <span class="visually-hidden">Loading...</span>
                                </div>
                                <h4>Fetching Weather Data...</h4>
                                <p class="text-muted mt-2">Please wait while we retrieve the latest weather information</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Check if modal already exists
            let modal = document.getElementById('loadingModal');
            if (!modal) {
                document.body.insertAdjacentHTML('beforeend', modalHtml);
            } else {
                modal.classList.add('show', 'd-block');
            }
        } else {
            // Hide modal
            const modal = document.getElementById('loadingModal');
            if (modal) {
                modal.classList.remove('show', 'd-block');
                setTimeout(() => {
                    if (modal.parentNode) {
                        modal.parentNode.removeChild(modal);
                    }
                }, 300);
            }
        }
    }
    
    showError(message) {
        // Create error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-danger alert-dismissible fade show position-fixed';
        errorDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
        errorDiv.innerHTML = `
            <strong>Error!</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }
    
    showNotification(message) {
        // Create success notification
        const notificationDiv = document.createElement('div');
        notificationDiv.className = 'alert alert-success alert-dismissible fade show position-fixed';
        notificationDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
        notificationDiv.innerHTML = `
            <strong>Success!</strong> ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notificationDiv);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notificationDiv.parentNode) {
                notificationDiv.remove();
            }
        }, 3000);
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const dashboard = new WeatherDashboard();
    
    // Make dashboard available globally for debugging
    window.weatherDashboard = dashboard;
    

});