import axios from 'axios';
const api = axios.create({
baseURL: import.meta.env.VITE_API_BASE_URL || '',
withCredentials: false
});
export const getWeatherByCity = (city) => api.get('/api/weather', { params: {
city } }).then(r => r.data);
export const getWeatherByCoords = (lat, lon) => api.get('/api/weather', {
params: { lat, lon } }).then(r => r.data);
export const getFavorites = () => api.get('/api/favorites').then(r => r.data);
export const addFavorite = (payload) => api.post('/api/favorites',
payload).then(r => r.data);
export const deleteFavorite = (id) => api.delete(`/api/favorites/${id}`).then(r=> r.status === 204);
export const getHistory = () => api.get('/api/history').then(r => r.data);
export default api;