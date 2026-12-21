import express, { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import cgpaRoutes from './routes/cgpaRoutes';
import directoryRoutes from './routes/directoryRoutes';
import forumRoutes from './routes/forumRoutes';
import proposalRoutes from './routes/proposalRoutes';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT: number = Number(process.env.PORT) || 5000;

const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
].filter((origin): origin is string => Boolean(origin));

// Middlewares
app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (e.g., Postman, curl, server-to-server)
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
                return;
            }
            callback(new Error(`CORS policy blocked origin: ${origin}`));
        },
        credentials: true,
    })
);
app.use(express.json());

// Health Check Route
app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: 'SmartUni TypeScript API is running smoothly!',
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', directoryRoutes);
app.use('/api/cgpa', cgpaRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/forum', forumRoutes);

// 404 Handler for unmatched routes
app.use((req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Global Error Handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({
            success: false,
            message: 'Invalid JSON payload',
        });
        return;
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const errors = Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message,
        }));
        res.status(400).json({
            success: false,
            message: 'Database validation failed',
            errors,
        });
        return;
    }

    if (err instanceof mongoose.Error.CastError) {
        res.status(400).json({
            success: false,
            message: `Invalid value for field '${err.path}'`,
        });
        return;
    }

    if (
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code?: number }).code === 11000
    ) {
        const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
        const field = keyValue ? Object.keys(keyValue)[0] : 'field';
        res.status(409).json({
            success: false,
            message: `Duplicate value for '${field}'`,
        });
        return;
    }

    const message =
        err instanceof Error ? err.message : 'Internal server error';
    const statusCode =
        typeof err === 'object' &&
        err !== null &&
        'statusCode' in err &&
        typeof (err as { statusCode?: unknown }).statusCode === 'number'
            ? (err as { statusCode: number }).statusCode
            : 500;

    if (process.env.NODE_ENV !== 'production') {
        console.error('Unhandled Error:', err);
    }

    res.status(statusCode).json({
        success: false,
        message,
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
