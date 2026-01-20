import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import connectDB from './config/database';

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
    console.error('💥 UNCAUGHT EXCEPTION! Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
});

// Connect to database
connectDB();

// Start server
const PORT = process.env.PORT || 8086;
const server = app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('🚀 German LMS Backend Server');
    console.log('='.repeat(50));
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Server running on port ${PORT}`);
    console.log(`🔗 URL: http://localhost:${PORT}`);
    console.log(`💚 Health check: http://localhost:${PORT}/health`);
    console.log('='.repeat(50));
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
    console.error('💥 UNHANDLED REJECTION! Shutting down...');
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});

// Handle SIGTERM signal (for graceful shutdown)
process.on('SIGTERM', () => {
    console.log('👋 SIGTERM RECEIVED. Shutting down gracefully...');
    server.close(() => {
        console.log('🛑 Process terminated!');
    });
});
