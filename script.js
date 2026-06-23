// =====================================================================
// 0. STATE
// =====================================================================
let currentForecastTab = 'hourly';
let chartInstance = null;
let weatherData = null;
let effectsInterval = null;

const cityInput        = document.getElementById('cityInput');
const getWeatherBtn    = document.getElementById('getWeatherBtn');
const geoBtn           = document.getElementById('geoBtn');
const currentWeatherEl = document.getElementById('currentWeather');
const forecastContent  = document.getElementById('forecastContent');
const suggestionsList  = document.getElementById('suggestions');
const forecastTabs     = document.querySelectorAll('.forecast-tab');

const WORKER_URL = 'https://open-meteo-proxy.aleksejkorotcenko9.workers.dev';

// =====================================================================
// 1. WEATHER CODE → EMOJI + DESCRIPTION
// =====================================================================
const WEATHER_META = {
    0:  { emoji: '☀️', desc: 'Ясно' },
    1:  { emoji: '🌤️', desc: 'Малооблачно' },
    2:  { emoji: '⛅',  desc: 'Переменная облачность' },
    3:  { emoji: '☁️',  desc: 'Пасмурно' },
    45: { emoji: '🌫️', desc: 'Туман' },
    48: { emoji: '🌫️', desc: 'Туман' },
    51: { emoji: '🌦️', desc: 'Мелкий дождь' },
    53: { emoji: '🌧️', desc: 'Дождь' },
    55: { emoji: '🌧️', desc: 'Сильный дождь' },
    61: { emoji: '🌦️', desc: 'Небольшой дождь' },
    63: { emoji: '🌧️', desc: 'Дождь' },
    65: { emoji: '🌧️', desc: 'Сильный дождь' },
    71: { emoji: '❄️', desc: 'Снегопад' },
    73: { emoji: '❄️', desc: 'Снегопад' },
    75: { emoji: '❄️', desc: 'Сильный снегопад' },
    77: { emoji: '❄️', desc: 'Снежные зерна' },
    80: { emoji: '🌧️', desc: 'Ливень' },
    81: { emoji: '🌧️', desc: 'Ливень' },
    82: { emoji: '🌧️', desc: 'Сильный ливень' },
    85: { emoji: '❄️', desc: 'Снегопад' },
    86: { emoji: '❄️', desc: 'Сильный снегопад' },
    95: { emoji: '⛈️', desc: 'Гроза' },
    96: { emoji: '⛈️', desc: 'Гроза с градом' },
    99: { emoji: '⛈️', desc: 'Гроза с сильным градом' },
};

function getMeta(code) {
    return WEATHER_META[code] || { emoji: '🌥️', desc: 'Неизвестно' };
}

function iconHtml(code) {
    return `<span class="weather-emoji">${getMeta(code).emoji}</span>`;
}

// =====================================================================
// 2. АНИМИРОВАННЫЙ ФОН (полная версия)
// =====================================================================
function applyWeatherEffects(code) {
    const container = document.getElementById('weatherEffects');
    if (!container) return;
    container.innerHTML = '';
    if (effectsInterval) { clearInterval(effectsInterval); effectsInterval = null; }

    const isRain = (code >= 51 && code <= 82) || (code >= 80 && code <= 82);
    const isSnow = (code >= 71 && code <= 77) || (code >= 85 && code <= 86);
    const isStorm = (code >= 95);
    const isClear = (code === 0 || code === 1);
    const isCloudy = (code >= 2 && code <= 3) || (code >= 45 && code <= 48);

    if (isRain || isStorm) {
        const dropCount = isStorm ? 120 : 80;
        for (let i = 0; i < dropCount; i++) {
            const drop = document.createElement('div');
            drop.className = 'rain-drop';
            const left = Math.random() * 100;
            const delay = Math.random() * 2;
            const duration = 0.8 + Math.random() * 1.2;
            const height = 10 + Math.random() * 20;
            drop.style.cssText = `
                left: ${left}%;
                height: ${height}px;
                animation-duration: ${duration}s;
                animation-delay: ${delay}s;
                opacity: ${0.2 + Math.random() * 0.4};
                background: rgba(174, 194, 224, ${0.3 + Math.random() * 0.3});
            `;
            container.appendChild(drop);
        }
    }
    if (isSnow) {
        const flakeCount = 60;
        for (let i = 0; i < flakeCount; i++) {
            const flake = document.createElement('div');
            flake.className = 'snow-flake';
            flake.textContent = ['❄️', '❅', '❆'][Math.floor(Math.random() * 3)];
            const left = Math.random() * 100;
            const delay = Math.random() * 3;
            const duration = 8 + Math.random() * 6;
            const size = 12 + Math.random() * 16;
            flake.style.cssText = `
                left: ${left}%;
                font-size: ${size}px;
                animation-duration: ${duration}s;
                animation-delay: ${delay}s;
                opacity: ${0.5 + Math.random() * 0.4};
            `;
            container.appendChild(flake);
        }
    }
    if (isStorm) {
        const flash = document.createElement('div');
        flash.className = 'lightning-flash';
        container.appendChild(flash);
        effectsInterval = setInterval(() => {
            const extraFlash = document.createElement('div');
            extraFlash.className = 'lightning-flash';
            extraFlash.style.animation = 'none';
            extraFlash.style.opacity = '0.8';
            extraFlash.style.background = 'rgba(255,255,255,0.9)';
            container.appendChild(extraFlash);
            setTimeout(() => extraFlash.remove(), 300);
        }, 4000 + Math.random() * 4000);
    }
    if (isCloudy) {
        for (let i = 0; i < 4; i++) {
            const cloud = document.createElement('div');
            cloud.className = 'cloud-float';
            cloud.textContent = '☁️';
            const top = 10 + Math.random() * 70;
            const size = 50 + Math.random() * 70;
            const duration = 20 + Math.random() * 20;
            const delay = Math.random() * 10;
            cloud.style.cssText = `
                top: ${top}%;
                font-size: ${size}px;
                animation-duration: ${duration}s;
                animation-delay: ${delay}s;
                opacity: ${0.15 + Math.random() * 0.15};
            `;
            container.appendChild(cloud);
        }
    }
    if (isClear) {
        const rays = document.createElement('div');
        rays.className = 'sun-rays';
        container.appendChild(rays);
        for (let i = 0; i < 10; i++) {
            const glint = document.createElement('div');
            glint.style.cssText = `
                position: absolute;
                width: ${4 + Math.random() * 6}px;
                height: ${4 + Math.random() * 6}px;
                background: rgba(255,215,0,${0.2 + Math.random() * 0.3});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                box-shadow: 0 0 ${20 + Math.random() * 30}px rgba(255,215,0,0.3);
                animation: pulseGlow ${2 + Math.random() * 3}s ease-in-out infinite;
                animation-delay: ${Math.random() * 2}s;
            `;
            container.appendChild(glint);
        }
    }
}

// =====================================================================
// 3. GEO / SEARCH
// =====================================================================
async function detectCityByIP() {
    try {
        const r = await fetch('https://ipinfo.io/json');
        if (!r.ok) throw new Error();
        const d = await r.json();
        if (d.city && d.loc) {
            const [lat, lon] = d.loc.split(',').map(Number);
            return { city: d.city, lat, lon };
        }
        throw new Error();
    } catch {
        const r2 = await fetch('https://ip-api.com/json/');
        if (!r2.ok) throw new Error('Не удалось определить местоположение');
        const d2 = await r2.json();
        if (d2.city) return { city: d2.city, lat: d2.lat, lon: d2.lon };
        throw new Error('Не удалось определить город.');
    }
}

async function fetchCitySuggestions(query) {
    if (query.length < 2) return [];
    try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=0&limit=6&accept-language=ru`;
        const r = await fetch(url, { headers: { 'User-Agent': 'SkyCast-App' } });
        if (!r.ok) return [];
        const data = await r.json();
        return data.map(item => ({
            name:    item.display_name.split(',')[0],
            lat:     parseFloat(item.lat),
            lon:     parseFloat(item.lon),
            display: item.display_name.split(',').slice(0, 3).join(',')
        }));
    } catch { return []; }
}

// =====================================================================
// 4. OPEN-METEO API
// =====================================================================
async function fetchOpenMeteo(lat, lon) {
    const days = 16;
    let params = `latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=${days}`;
    params += `&daily=temperature_2m_max,temperature_2m_min,weathercode`;
    params += `&hourly=temperature_2m,weathercode,windspeed_10m,relative_humidity_2m`;
    params += `&current_weather=true`;
    const url = `${WORKER_URL}/open-meteo/forecast?${params}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Ошибка API ${r.status}`);
    return r.json();
}

// =====================================================================
// 5. ОТОБРАЖЕНИЕ ТЕКУЩЕЙ ПОГОДЫ
// =====================================================================
function formatDate() {
    return new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
}

function renderCurrentWeather(data, city) {
    const cw = data.current_weather;
    if (!cw) {
        currentWeatherEl.innerHTML = `<div class="placeholder-small">Нет данных о погоде</div>`;
        return;
    }
    const code = cw.weathercode;
    const { desc } = getMeta(code);
    const humidity = data.hourly?.relative_humidity_2m?.[0] ?? null;

    applyWeatherEffects(code);

    currentWeatherEl.innerHTML = `
        <div class="cw-city">${city}</div>
        <div class="cw-date">${formatDate()}</div>
        <div class="cw-temp">${Math.round(cw.temperature)}°C</div>
        <div class="cw-bottom">
            <div class="cw-condition">${iconHtml(code)} <span>${desc}</span></div>
            <div class="cw-stats">
                <div class="cw-stat"><i class="fas fa-wind"></i> ${Math.round(cw.windspeed)} км/ч</div>
                ${humidity !== null ? `<div class="cw-stat"><i class="fas fa-droplet"></i> ${humidity}%</div>` : ''}
            </div>
        </div>
    `;
}

// =====================================================================
// 6. ОТОБРАЖЕНИЕ ПРОГНОЗА (24 часа для почасового)
// =====================================================================
function renderHourly(data) {
    const h = data.hourly;
    if (!h?.time) { forecastContent.innerHTML = `<div class="placeholder-small">Нет данных</div>`; return; }
    const now = new Date();
    const items = [];
    h.time.forEach((t, i) => {
        const d = new Date(t);
        if (d > now && items.length < 24) { // теперь 24 часа
            items.push({
                time: d.getHours().toString().padStart(2, '0') + ':00',
                day: d.getDate() !== now.getDate() ? d.toLocaleDateString('ru', { weekday: 'short' }) : null,
                temp: Math.round(h.temperature_2m[i]),
                code: h.weathercode[i],
                wind: Math.round(h.windspeed_10m[i]),
                isNext: items.length === 0
            });
        }
    });
    if (!items.length) {
        forecastContent.innerHTML = `<div class="placeholder-small">Нет предстоящих данных</div>`;
        return;
    }
    let html = `<div class="hourly-grid">`;
    items.forEach((it, idx) => {
        html += `
            <div class="hour-chip ${it.isNext ? 'now' : ''}">
                <div class="hc-time">${it.day ? it.day + '<br>' : ''}${it.time}</div>
                <span class="hc-icon">${iconHtml(it.code)}</span>
                <div class="hc-temp">${it.temp}°</div>
                <div class="hc-wind"><i class="fas fa-wind"></i> ${it.wind}</div>
            </div>
        `;
    });
    html += `</div>`;
    forecastContent.innerHTML = html;
}

function renderWeek(data) {
    const daily = data.daily;
    if (!daily?.time) { forecastContent.innerHTML = `<div class="placeholder-small">Нет данных</div>`; return; }
    renderDailyGrid(daily, 7);
}

function renderMonth(data) {
    const daily = data.daily;
    if (!daily?.time) { forecastContent.innerHTML = `<div class="placeholder-small">Нет данных</div>`; return; }
    renderDailyGrid(daily, 16);
}

function renderDailyGrid(daily, count) {
    const total = Math.min(daily.time.length, count);
    let html = `<div class="day-grid">`;
    for (let i = 0; i < total; i++) {
        const d = new Date(daily.time[i]);
        const label = i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : d.toLocaleDateString('ru', { weekday: 'short', day: 'numeric' });
        const code = daily.weathercode[i];
        const max = Math.round(daily.temperature_2m_max[i]);
        const min = Math.round(daily.temperature_2m_min[i]);
        html += `
            <div class="day-card ${i === 0 ? 'today' : ''}">
                <div class="dc-label">${label}</div>
                <span class="dc-icon">${iconHtml(code)}</span>
                <div class="dc-max">${max}°</div>
                <div class="dc-temps">${min}°</div>
            </div>
        `;
    }
    html += `</div>`;
    forecastContent.innerHTML = html;
}

function renderForecast(tab) {
    if (!weatherData) {
        forecastContent.innerHTML = `<div class="placeholder-small">Сначала загрузите город</div>`;
        return;
    }
    if (tab === 'hourly') renderHourly(weatherData);
    else if (tab === 'week') renderWeek(weatherData);
    else if (tab === 'month') renderMonth(weatherData);
}

// =====================================================================
// 7. ГРАФИК (с линией влажности)
// =====================================================================
function renderChart(data) {
    const daily = data.daily;
    if (!daily?.time) {
        document.querySelector('.chart-container').innerHTML = `<div class="placeholder-small">Нет данных</div>`;
        return;
    }
    const ctx = document.getElementById('wChart');
    if (!ctx) return;
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }

    let labels, maxTemps, minTemps, humidityData;

    if (currentForecastTab === 'hourly') {
        const hourly = data.hourly;
        if (!hourly?.time) { return; }
        const now = new Date();
        const items = [];
        // для графика тоже 24 часа, но с шагом 3 часа (8 точек)
        hourly.time.forEach((t, i) => {
            const d = new Date(t);
            if (d > now && items.length < 8) {
                const h = d.getHours();
                if (h % 3 === 0) {
                    items.push({
                        label: h + ':00',
                        temp: Math.round(hourly.temperature_2m[i]),
                        humidity: Math.round(hourly.relative_humidity_2m[i])
                    });
                }
            }
        });
        if (items.length === 0) {
            let count = 0;
            hourly.time.forEach((t, i) => {
                const d = new Date(t);
                if (d > now && count < 8) {
                    items.push({
                        label: d.getHours() + ':00',
                        temp: Math.round(hourly.temperature_2m[i]),
                        humidity: Math.round(hourly.relative_humidity_2m[i])
                    });
                    count++;
                }
            });
        }
        labels = items.map(it => it.label);
        maxTemps = items.map(it => it.temp);
        humidityData = items.map(it => it.humidity);
        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Температура °C',
                        data: maxTemps,
                        borderColor: '#4a8bf5',
                        backgroundColor: 'rgba(74,139,245,0.1)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 4,
                        pointBackgroundColor: '#4a8bf5',
                        borderWidth: 2,
                        yAxisID: 'y',
                    },
                    {
                        label: 'Влажность %',
                        data: humidityData,
                        borderColor: '#fbbf24',
                        backgroundColor: 'rgba(251,191,36,0.05)',
                        fill: false,
                        tension: 0.3,
                        pointRadius: 4,
                        pointBackgroundColor: '#fbbf24',
                        borderWidth: 2,
                        borderDash: [5, 3],
                        yAxisID: 'y1',
                    }
                ]
            },
            options: getChartOptionsWithHumidity()
        });
    } else {
        labels = daily.time.map(t => new Date(t).toLocaleDateString('ru', { weekday: 'short', day: 'numeric' }));
        maxTemps = daily.temperature_2m_max.map(v => Math.round(v));
        minTemps = daily.temperature_2m_min.map(v => Math.round(v));
        let humidity = [];
        if (data.hourly && data.hourly.time && data.hourly.relative_humidity_2m) {
            const hTimes = data.hourly.time;
            const hHumidity = data.hourly.relative_humidity_2m;
            humidity = daily.time.map((t) => {
                const targetDate = new Date(t);
                targetDate.setHours(12, 0, 0, 0);
                let closestIdx = -1;
                let minDiff = Infinity;
                hTimes.forEach((ht, hidx) => {
                    const diff = Math.abs(new Date(ht) - targetDate);
                    if (diff < minDiff) { minDiff = diff; closestIdx = hidx; }
                });
                return closestIdx >= 0 ? Math.round(hHumidity[closestIdx]) : 0;
            });
        } else {
            humidity = maxTemps.map(() => 0);
        }
        humidityData = humidity;
        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Макс °C',
                        data: maxTemps,
                        borderColor: '#4a8bf5',
                        backgroundColor: 'rgba(74,139,245,0.1)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 4,
                        pointBackgroundColor: '#4a8bf5',
                        borderWidth: 2,
                        yAxisID: 'y',
                    },
                    {
                        label: 'Мин °C',
                        data: minTemps,
                        borderColor: '#60a5fa',
                        backgroundColor: 'rgba(96,165,250,0.05)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 4,
                        pointBackgroundColor: '#60a5fa',
                        borderWidth: 2,
                        borderDash: [4, 4],
                        yAxisID: 'y',
                    },
                    {
                        label: 'Влажность %',
                        data: humidityData,
                        borderColor: '#fbbf24',
                        backgroundColor: 'rgba(251,191,36,0.05)',
                        fill: false,
                        tension: 0.3,
                        pointRadius: 4,
                        pointBackgroundColor: '#fbbf24',
                        borderWidth: 2,
                        borderDash: [5, 3],
                        yAxisID: 'y1',
                    }
                ]
            },
            options: getChartOptionsWithHumidity()
        });
    }
}

function getChartOptionsWithHumidity() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: 'rgba(255,255,255,0.6)', font: { size: 10 }, boxWidth: 10, padding: 6 }
            },
            tooltip: {
                backgroundColor: 'rgba(13,18,38,0.9)',
                titleColor: '#fff',
                bodyColor: '#ccc',
                borderColor: '#2a3650',
                borderWidth: 1,
                cornerRadius: 6,
            }
        },
        scales: {
            y: {
                type: 'linear',
                position: 'left',
                grid: { color: 'rgba(255,255,255,0.05)' },
                ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 9 } },
                beginAtZero: true,
            },
            y1: {
                type: 'linear',
                position: 'right',
                grid: { display: false },
                ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 9 } },
                beginAtZero: true,
            },
            x: {
                grid: { display: false },
                ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 9 }, maxRotation: 30 }
            }
        },
        animation: { duration: 400 }
    };
}

function renderForecastAndChart(tab) {
    renderForecast(tab);
    if (weatherData) renderChart(weatherData);
}

// =====================================================================
// 8. ЗАГРУЗКА ДАННЫХ
// =====================================================================
async function loadWeather(lat, lon, city) {
    currentWeatherEl.innerHTML = `<div class="placeholder-small">Загрузка...</div>`;
    forecastContent.innerHTML = `<div class="placeholder-small">Загрузка прогноза...</div>`;
    try {
        const data = await fetchOpenMeteo(lat, lon);
        weatherData = data;
        renderCurrentWeather(data, city);
        renderForecastAndChart(currentForecastTab);
        initScrollAnimation();
    } catch (err) {
        currentWeatherEl.innerHTML = `<div class="placeholder-small">Ошибка: ${err.message}</div>`;
        console.error(err);
    }
}

async function loadByCity(cityStr) {
    if (!cityStr.trim()) {
        currentWeatherEl.innerHTML = `<div class="placeholder-small">Введите город</div>`;
        return;
    }
    try {
        const results = await fetchCitySuggestions(cityStr);
        if (!results.length) throw new Error('Город не найден');
        const { name, lat, lon } = results[0];
        cityInput.value = name;
        await loadWeather(lat, lon, name);
    } catch (err) {
        currentWeatherEl.innerHTML = `<div class="placeholder-small">${err.message}</div>`;
    }
}

// =====================================================================
// 9. СОБЫТИЯ
// =====================================================================
getWeatherBtn.addEventListener('click', () => loadByCity(cityInput.value.trim()));
cityInput.addEventListener('keypress', e => { if (e.key === 'Enter') loadByCity(cityInput.value.trim()); });

geoBtn.addEventListener('click', async () => {
    try {
        const { city, lat, lon } = await detectCityByIP();
        cityInput.value = city;
        await loadWeather(lat, lon, city);
    } catch (err) {
        currentWeatherEl.innerHTML = `<div class="placeholder-small">${err.message}</div>`;
    }
});

let debounceTimer;
cityInput.addEventListener('input', function () {
    clearTimeout(debounceTimer);
    const q = this.value.trim();
    if (q.length < 2) { suggestionsList.style.display = 'none'; return; }
    debounceTimer = setTimeout(async () => {
        try {
            const cities = await fetchCitySuggestions(q);
            if (!cities.length) { suggestionsList.style.display = 'none'; return; }
            suggestionsList.innerHTML = cities.map(c => `<li data-city="${c.name}" data-lat="${c.lat}" data-lon="${c.lon}">${c.display}</li>`).join('');
            suggestionsList.style.display = 'block';
        } catch { suggestionsList.style.display = 'none'; }
    }, 300);
});
suggestionsList.addEventListener('click', e => {
    if (e.target.tagName === 'LI') {
        const { city, lat, lon } = e.target.dataset;
        cityInput.value = city;
        suggestionsList.style.display = 'none';
        loadWeather(parseFloat(lat), parseFloat(lon), city);
    }
});
cityInput.addEventListener('blur', () => setTimeout(() => suggestionsList.style.display = 'none', 200));

forecastTabs.forEach(tab => {
    tab.addEventListener('click', function () {
        forecastTabs.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        currentForecastTab = this.dataset.forecast;
        if (weatherData) {
            renderForecastAndChart(currentForecastTab);
        }
    });
});

// =====================================================================
// 10. АНИМАЦИЯ ПОЯВЛЕНИЯ БЛОКОВ
// =====================================================================
function initScrollAnimation() {
    const blocks = document.querySelectorAll('.fullscreen-block');
    if (!blocks.length) return;

    blocks.forEach(block => {
        const rect = block.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            block.classList.add('visible');
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    blocks.forEach(block => {
        if (!block.classList.contains('visible')) {
            observer.observe(block);
        }
    });
}

// =====================================================================
// 11. АВТОЗАПУСК
// =====================================================================
window.addEventListener('load', () => {
    cityInput.value = 'Moscow';
    loadByCity('Moscow');
});