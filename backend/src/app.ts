import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';
import AppError from './utils/AppError';
import globalErrorHandler from './middlewares/errorHandler';
import authRoutes from './routes/auth.routes';
import clientRoutes from './routes/client.routes';
import adminRoutes from './routes/admin.routes';
import paymentRoutes from './routes/payment.routes';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';

const app: Application = express();

// ==================== Security Middlewares ====================

// Set security HTTP headers
app.use(helmet());

// CORS Configuration
const corsOptions = {
    origin: [
        process.env.CLIENT_URL || 'http://localhost:3000',
        process.env.ADMIN_URL || 'http://localhost:3001',
    ],
    credentials: true, // Allow cookies
    optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Rate limiting to prevent brute-force attacks
const limiter = rateLimit({
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
    message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// Body parser (reading data from body into req.body)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Data sanitization against NoSQL query injection  
// TODO: express-mongo-sanitize has compatibility issues with Express 5
// Will implement custom sanitization or find alternative

// Prevent parameter pollution
app.use(hpp());

// Compress all responses
app.use(compression());

// ==================== Routes ====================

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
        status: 'success',
        message: 'Server is running!',
        timestamp: new Date().toISOString(),
    });
});

// Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/client', clientRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payment', paymentRoutes);

// ==================== Error Handling ====================

// Handle undefined routes  
app.use((_req: Request, _res: Response, next: NextFunction) => {
    next(new AppError('Route not found', 404));
});

// Global error handler
app.use(globalErrorHandler);

export default app;
