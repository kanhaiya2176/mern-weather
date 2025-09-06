import mongoose from 'mongoose';
const favoriteSchema = new mongoose.Schema({
label: { type: String, required: true }, // user-chosen label (e.g., "Home")
city: String,
country_code: String,
lat: { type: Number, required: true },
lon: { type: Number, required: true },
createdAt: { type: Date, default: Date.now }
});
export default mongoose.model('Favorite', favoriteSchema);