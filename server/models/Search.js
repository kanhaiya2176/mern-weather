import mongoose from 'mongoose';
const searchSchema = new mongoose.Schema({
key: { type: String, index: true }, // e.g. city:delhi or coords:28.61,77.21 (2dp)
query: {
city: String,
lat: Number,
lon: Number
},
data: mongoose.Schema.Types.Mixed, // normalized weather payload
createdAt: { type: Date, default: Date.now, expires: 3600 } // auto-deleteafter 1h
});
export default mongoose.model('Search', searchSchema);