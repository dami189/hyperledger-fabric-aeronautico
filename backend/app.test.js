const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const { logger } = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');

// IMPORTANT: Override fabricService BEFORE requiring routes
const mockFabricService = require('./services/fabricService.test');

// Override the fabricService module
require.cache[require.resolve('./services/fabricService')] = {
    exports: mockFabricService,
    loaded: true,
    id: require.resolve('./services/fabricService')
};

// Now require routes - they will get the mock service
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

// Basic middleware
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan('combined', { 
    stream: { write: message => logger.info(message.trim()) }
}));

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        const networkHealth = await mockFabricService.checkNetworkHealth();
        
        res.json({
            status: 'OK',
            mode: 'TESTING',
            timestamp: new Date().toISOString(),
            uptime: Math.floor(process.uptime()),
            version: '2.0.0-test',
            network: networkHealth,
            services: {
                database: 'healthy',
                blockchain: networkHealth.connected ? 'healthy' : 'degraded',
                api: 'healthy'
            }
        });
    } catch (error) {
        logger.error('Health check failed:', error);
        res.status(503).json({
            status: 'ERROR',
            mode: 'TESTING',
            timestamp: new Date().toISOString(),
            error: error.message
        });
    }
});

// Test endpoints
app.get('/test/fabric-health', async (req, res) => {
    try {
        const health = await mockFabricService.checkNetworkHealth();
        res.json({ success: true, data: health });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/test/transaction', async (req, res) => {
    try {
        const result = await mockFabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getRegisteredAircraft'
        );
        res.json({ success: true, message: 'Test transaction completed', data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Test endpoint to verify mock is working
app.get('/test/mock-status', (req, res) => {
    res.json({
        success: true,
        mockService: 'active',
        contracts: Array.from(mockFabricService.contracts.keys()),
        aircraftCount: mockFabricService.mockData.aircraft.length,
        timestamp: new Date().toISOString()
    });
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

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'Hyperledger Fabric Aeronautico API - TEST MODE',
        version: '2.0.0-test',
        description: 'Sistema blockchain aeronáutico en modo de prueba con mock service',
        mode: 'TESTING',
        health: `http://localhost:${PORT}/health`,
        testEndpoints: [
            `GET http://localhost:${PORT}/test/fabric-health`,
            `POST http://localhost:${PORT}/test/transaction`,
            `GET http://localhost:${PORT}/test/mock-status`
        ],
        apiEndpoints: [
            `GET http://localhost:${PORT}/api/aircraft`,
            `GET http://localhost:${PORT}/api/dashboard`,
            `GET http://localhost:${PORT}/api/compliance/fleet`
        ],
        timestamp: new Date().toISOString()
    });
});

// Error handling
app.use(errorHandler);

app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        mode: 'TESTING',
        path: req.originalUrl,
        availableEndpoints: [
            'GET /health',
            'GET /test/mock-status',
            'GET /api/aircraft',
            'GET /api/dashboard',
            'GET /api/compliance/fleet'
        ],
        timestamp: new Date().toISOString()
    });
});

// Initialize and start
async function startTestApp() {
    try {
        logger.info('🧪 Starting Hyperledger Fabric Aeronautico API in TEST MODE...');
        logger.info('🎭 Using Mock Fabric Service for all operations');
        
        await mockFabricService.initialize();
        logger.info('✅ Mock Fabric service initialized');
        
        const server = app.listen(PORT, () => {
            logger.info(`🌟 TEST API running on port ${PORT}`);
            logger.info(`🏥 Health Check: http://localhost:${PORT}/health`);
            logger.info(`🧪 Mock Status: http://localhost:${PORT}/test/mock-status`);
            logger.info(`✈️ Aircraft API: http://localhost:${PORT}/api/aircraft`);
            logger.info(`📊 Dashboard API: http://localhost:${PORT}/api/dashboard`);
        });

        process.on('SIGINT', async () => {
            logger.info('Shutting down test server...');
            await mockFabricService.disconnect();
            server.close();
            process.exit(0);
        });

    } catch (error) {
        logger.error('Failed to start test application:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    startTestApp();
}

module.exports = app;
