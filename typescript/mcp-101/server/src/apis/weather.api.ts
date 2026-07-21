const NWS_API_BASE = "https://api.weather.gov";
const USER_AGENT = "weather-app/1.0";

const fetchWeatherInfo = async (location: string) => {
  const response = await fetch(`${NWS_API_BASE}/points/${location}`, {
    headers: {
      "User-Agent": USER_AGENT,
    },
  });
  return response.json();
};

export { fetchWeatherInfo };