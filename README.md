# WeatherVue — Interactive Weather Dashboard

A lightweight client-side weather dashboard that fetches current weather and 5-day forecasts using the OpenWeatherMap API. Built with vanilla JavaScript, Bootstrap 5 and Font Awesome.

## Features
- Current weather (temp, description, feels-like, humidity, wind, pressure, sunrise/sunset)
- 5-day forecast (daily summary from 3-hour forecast)
- Save up to 10 cities (persisted to localStorage)
- Use device geolocation (reverse geocoding)
- Simple map placeholder (update with a mapping library if needed)
- Loading, error, and success notifications

## Files
- [index.html](index.html) — main HTML layout and UI
- [style.css](style.css) — app styles and responsive rules
- [app.js](app.js) — core application logic and UI interactions  
  - Main class: [`WeatherDashboard`](app.js)

## Quick start
1. Clone or copy the project files to a directory.
2. Set your OpenWeatherMap API key in [app.js](app.js):
   - Edit the `API_KEY` value in the top of the [`WeatherDashboard`](app.js) constructor.
3. Open [index.html](index.html) in your browser:
   - Or serve with a simple HTTP server:
     - Node: `npx http-server . -p 8080`
     - Python: `python -m http.server 8080`
4. Search a city, save cities, or use "Use My Location".

## Configuration
- API key: update the `API_KEY` constant in [app.js](app.js).
- Units: choose °C or °F via the unit dropdown (updates fetch unit and UI).

## Development notes
- Main behavior is implemented in the [`WeatherDashboard`](app.js) class. Inspect or extend methods such as `fetchWeatherData`, `updateWeatherDisplay`, `saveCurrentCity`, and `getCurrentLocation`.
- To integrate a real map, replace the map placeholder and hook into `updateMap(lat, lon)` in [app.js](app.js).

## Troubleshooting
- "City not found" — ensure spelling and that your API key is valid.
- Geolocation denied — allow location permissions in the browser.
- CORS / network errors — serve files over HTTP instead of file://.

## License
Open for personal or educational use. Include attribution to OpenWeatherMap when publishing.

---
References: [`WeatherDashboard`](app.js), [app.js](app.js), [index.html](index.html), [style.css](style.css)