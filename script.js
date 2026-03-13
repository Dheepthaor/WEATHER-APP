const API_KEY = "e4d3b2678d60c2471c9a3fd6068e38ec";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const unitToggle = document.getElementById("unitToggle");

const cityName = document.getElementById("cityName");
const temperatureEl = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const icon = document.getElementById("weatherIcon");

const errorDiv = document.getElementById("error");
const loadingDiv = document.getElementById("loading");

let isCelsius = true;
let lastWeatherData = null;

/* ---------------- EVENTS ---------------- */
searchBtn.addEventListener("click", getWeatherByCity);
unitToggle.addEventListener("click", toggleUnit);
window.addEventListener("load", getWeatherByLocation);

/* ---------------- FUNCTIONS ---------------- */

async function getWeatherByCity() {
  const city = cityInput.value.trim();
  if (!city) return showError("Please enter a city name");
  fetchWeather(`q=${city}`);
}

function getWeatherByLocation() {
  if (!navigator.geolocation) return;

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetchWeather(
        `lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
      );
    },
    () => showError("Location permission denied")
  );
}

async function fetchWeather(query) {
  try {
    showLoading(true);

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?${query}&appid=${API_KEY}&units=metric`
    );

    if (!res.ok) throw new Error("City not found");

    const data = await res.json();
    lastWeatherData = data;
    displayWeather(data);

  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
}

function displayWeather(data) {
  errorDiv.classList.add("hidden");

  cityName.textContent = data.name;
  description.textContent = data.weather[0].description;
  humidity.textContent = `💧 ${data.main.humidity}%`;
  wind.textContent = `🌬️ ${data.wind.speed} km/h`;

  icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  updateTemperature(data.main.temp);

  // Set current time
  document.getElementById("time").textContent =
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
}

function updateTemperature(tempC) {
  if (isCelsius) {
    temperatureEl.textContent = `${Math.round(tempC)}°C`;
    unitToggle.textContent = "°F";
  } else {
    const tempF = (tempC * 9) / 5 + 32;
    temperatureEl.textContent = `${Math.round(tempF)}°F`;
    unitToggle.textContent = "°C";
  }
}

function toggleUnit() {
  if (!lastWeatherData) return;
  isCelsius = !isCelsius;
  updateTemperature(lastWeatherData.main.temp);
}

function showError(msg) {
  errorDiv.textContent = msg;
  errorDiv.classList.remove("hidden");
}

function showLoading(state) {
  loadingDiv.classList.toggle("hidden", !state);
}
