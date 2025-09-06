import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import weatherRoutes from './routes/weather.js';

const app = express();

// Middleware

    app.use(helmet());
    app.use(cors({ origin: true, credentials: true }));
    app.use(express.json());
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
// Routes
    app.use('/api', weatherRoutes);
// Health
    app.get('/health', (_req, res) => res.json({ status: 'ok' }));
// DB + Start
    const PORT = process.env.PORT || 4000;
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mernweather';
    mongoose.connect(MONGO_URI).then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    }).catch(err => {
    console.error('Mongo connection error:', err.message);
    process.exit(1);
});