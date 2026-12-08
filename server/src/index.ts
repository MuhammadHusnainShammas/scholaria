import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT: number = Number(process.env.PORT) || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Health Check Route
app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: 'SmartUni TypeScript API is running smoothly!',
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});