const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
require('dotenv').config();

const { logger } = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');
const fabricService = require('./services/fabricService');

// Routes
const aircraftRoutes = require('./routes/aircraft');
const maintenanceRoutes = require('./routes/maintenance');
const flightRoutes = require('./routes/flights');
const complianceRoutes = require('./routes/compliance');
const economicRoutes = require('./routes/economic');
const certificationRoutes = require('./routes/certification');
const iotRoutes = require('./routes/iot');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware de seguridad
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"]
        }
    }
}));

app.use(compression());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: process.env.API_RATE_LIMIT || 100,
    message: {
        error: 'Too many requests from this IP, please try again later.',
        timestamp: new Date().toISOString()
    },
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api', limiter);

// CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan('combined', { 
    stream: { write: message => logger.info(message.trim()) }
}));

// Request tracking middleware
app.use((req, res, next) => {
    req.requestId = Date.now().toString(36) + Math.random().toString(36).substr(2);
    req.startTime = Date.now();
    
    logger.info(`Request started: ${req.method} ${req.url}`, {
        requestId: req.requestId,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });
    
    next();
});

// Response time tracking
app.use((req, res, next) => {
    const originalSend = res.send;
    res.send = function(data) {
        const duration = Date.now() - req.startTime;
        logger.info(`Request completed: ${req.method} ${req.url}`, {
            requestId: req.requestId,
            statusCode: res.statusCode,
            duration: `${duration}ms`
        });
        return originalSend.call(this, data);
    };
    next();
});

// Swagger Documentation
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Hyperledger Fabric Aeronautico API',
            version: '2.0.0',
            description: 'API completa para el sistema blockchain aeronáutico con Hyperledger Fabric',
            contact: {
                name: 'Blockchain Aeronáutico Team',
                email: 'support@blockchain-aeronautico.com'
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT'
            }
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: 'Development server',
            },
            {
                url: 'https://api.blockchain-aeronautico.com',
                description: 'Production server',
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        }
    },
    apis: ['./routes/*.js'],
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Fabric Aeronautico API Docs'
}));

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        const startTime = Date.now();
        const networkHealth = await fabricService.checkNetworkHealth();
        const responseTime = Date.now() - startTime;
        
        const healthData = {
            status: 'OK',
            timestamp: new Date().toISOString(),
            uptime: Math.floor(process.uptime()),
            version: '2.0.0',
            environment: process.env.NODE_ENV || 'development',
            network: networkHealth,
            services: {
                database: 'healthy',
                blockchain: networkHealth.connected ? 'healthy' : 'degraded',
                api: 'healthy'
            },
            performance: {
                responseTime: `${responseTime}ms`,
                memoryUsage: process.memoryUsage(),
                cpuUsage: process.cpuUsage()
            }
        };

        res.json(healthData);
    } catch (error) {
        logger.error('Health check failed:', error);
        res.status(503).json({
            status: 'ERROR',
            timestamp: new Date().toISOString(),
            error: error.message,
            uptime: Math.floor(process.uptime())
        });
    }
});

// Readiness probe
app.get('/ready', async (req, res) => {
    try {
        // Check if Fabric service is ready
        const health = await fabricService.checkNetworkHealth();
        
        if (health.connected) {
            res.json({
                status: 'READY',
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(503).json({
                status: 'NOT_READY',
                reason: 'Fabric network not connected',
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        res.status(503).json({
            status: 'NOT_READY',
            reason: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Liveness probe
app.get('/live', (req, res) => {
    res.json({
        status: 'ALIVE',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime())
    });
});

// Metrics endpoint for Prometheus
app.get('/metrics', (req, res) => {
    // Basic metrics - in production, use prom-client library
    const metrics = [
        `# HELP nodejs_version_info Node.js version info`,
        `# TYPE nodejs_version_info gauge`,
        `nodejs_version_info{version="${process.version}"} 1`,
        ``,
        `# HELP process_uptime_seconds Process uptime in seconds`,
        `# TYPE process_uptime_seconds gauge`,
        `process_uptime_seconds ${process.uptime()}`,
        ``,
        `# HELP process_memory_usage_bytes Process memory usage in bytes`,
        `# TYPE process_memory_usage_bytes gauge`,
        `process_memory_usage_bytes{type="rss"} ${process.memoryUsage().rss}`,
        `process_memory_usage_bytes{type="heapTotal"} ${process.memoryUsage().heapTotal}`,
        `process_memory_usage_bytes{type="heapUsed"} ${process.memoryUsage().heapUsed}`,
        `process_memory_usage_bytes{type="external"} ${process.memoryUsage().external}`,
        ``
    ].join('\n');

    res.set('Content-Type', 'text/plain');
    res.send(metrics);
});

// API Routes
app.use('/api/aircraft', aircraftRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/economic', economicRoutes);
app.use('/api/certificates', certificationRoutes);
app.use('/api/iot', iotRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Test endpoints for debugging
if (process.env.NODE_ENV !== 'production') {
    app.get('/api/test/fabric-health', async (req, res) => {
        try {
            const health = await fabricService.checkNetworkHealth();
            res.json({ success: true, data: health });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    });

    app.post('/api/test/transaction', async (req, res) => {
        try {
            // Simple test transaction
            const result = await fabricService.evaluateTransaction(
                'aeronaves-channel',
                'aircraft-registry',
                'getRegisteredAircraft'
            );
            res.json({ success: true, message: 'Test transaction completed' });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    });
}

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'Hyperledger Fabric Aeronautico API',
        version: '2.0.0',
        description: 'Sistema blockchain empresarial para la industria aeronáutica',
        documentation: `http://localhost:${PORT}/docs`,
        health: `http://localhost:${PORT}/health`,
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        path: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString(),
        availableEndpoints: [
            'GET /health',
            'GET /docs',
            'GET /api/aircraft',
            'GET /api/maintenance/schedule',
            'GET /api/flights/active',
            'GET /api/compliance/fleet',
            'GET /api/economic/fleet-summary',
            'GET /api/certificates/expiring',
            'GET /api/iot/alerts',
            'GET /api/dashboard'
        ]
    });
});

// Initialize Fabric Service and start server
async function initializeApp() {
    try {
        logger.info('🚀 Initializing Hyperledger Fabric Aeronautico API...');
        
        // Initialize Fabric service
        await fabricService.initialize();
        logger.info('✅ Fabric service initialized successfully');
        
        // Start server
        const server = app.listen(PORT, '0.0.0.0', () => {
            logger.info(`🌟 Hyperledger Fabric Aeronautico API running on port ${PORT}`);
            logger.info(`📚 API Documentation: http://localhost:${PORT}/docs`);
            logger.info(`🏥 Health Check: http://localhost:${PORT}/health`);
            logger.info(`📊 Metrics: http://localhost:${PORT}/metrics`);
            logger.info(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
        });

        // Graceful shutdown
        const gracefulShutdown = async (signal) => {
            logger.info(`Received ${signal}. Starting graceful shutdown...`);
            
            server.close(async () => {
                logger.info('HTTP server closed');
                
                try {
                    await fabricService.disconnect();
                    logger.info('Fabric service disconnected');
                    process.exit(0);
                } catch (error) {
                    logger.error('Error during shutdown:', error);
                    process.exit(1);
                }
            });
        };

        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

        // Handle uncaught exceptions
        process.on('uncaughtException', (error) => {
            logger.error('Uncaught Exception:', error);
            process.exit(1);
        });

        process.on('unhandledRejection', (reason, promise) => {
            logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
            process.exit(1);
        });

    } catch (error) {
        logger.error('Failed to initialize application:', error);
        process.exit(1);
    }
}

// Start the application
if (require.main === module) {
    initializeApp();
}

module.exports = app;
