const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true
}));                                           // ✅ Cierre correcto
app.use(express.json({ limit: '10mb' }));      // ✅ Línea separada
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', {
    stream: { write: message => logger.info(message.trim()) }
}));

// Mock data
const mockAircraft = [
    {
        registration: "LV-ABC",
        aircraftType: "B777F",
        manufacturer: "Boeing",
        serialNumber: "B777F-003-2024",
        owner: "Aerolíneas Argentinas Cargo",
        operator: "AAC",
        status: "OPERATIONAL",
        totalFlightHours: 3847,
        savingsYTD: 605000,
        currentROI: 273.2,
        nextMaintenance: "2025-02-15",
        compliance: "COMPLIANT"
    },
    {
        registration: "LV-DEF", 
        aircraftType: "B747-8F",
        manufacturer: "Boeing",
        serialNumber: "B747-8F-002-2023",
        owner: "Cargo Express SA",
        operator: "CESA",
        status: "MAINTENANCE",
        totalFlightHours: 2145,
        savingsYTD: 423000,
        currentROI: 245.8,
        nextMaintenance: "En progreso",
        compliance: "COMPLIANT"
    },
    {
        registration: "LV-GHI",
        aircraftType: "A330F", 
        manufacturer: "Airbus",
        serialNumber: "A330F-001-2024",
        owner: "South America Freight",
        operator: "SAF",
        status: "INFLIGHT",
        totalFlightHours: 1876,
        savingsYTD: 312000,
        currentROI: 198.4,
        nextMaintenance: "2025-01-20",
        compliance: "COMPLIANT"
    },
    {
        registration: "LV-JKL",
        aircraftType: "B767F",
        manufacturer: "Boeing", 
        serialNumber: "B767F-001-2023",
        owner: "Freight Solutions",
        operator: "FS",
        status: "GROUNDED",
        totalFlightHours: 1234,
        savingsYTD: 287000,
        currentROI: 189.3,
        nextMaintenance: "2025-01-25",
        compliance: "COMPLIANT"
    }
];

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        version: '2.0.0-dev',
        mode: 'DEVELOPMENT',
        network: {
            connected: true,
            channels: 6,
            chaincodes: 6,
            peers: 12,
            note: "Mock data for development"
        },
        services: {
            database: 'healthy',
            blockchain: 'mock',
            api: 'healthy'
        }
    });
});

// Aircraft endpoints
app.get('/api/aircraft', (req, res) => {
    res.json({
        success: true,
        data: mockAircraft,
        timestamp: new Date().toISOString()
    });
});

app.get('/api/aircraft/:registration', (req, res) => {
    const { registration } = req.params;
    const aircraft = mockAircraft.find(a => a.registration === registration);
    
    if (!aircraft) {
        return res.status(404).json({
            success: false,
            error: 'Aircraft not found',
            registration
        });
    }

    res.json({
        success: true,
        data: aircraft,
        timestamp: new Date().toISOString()
    });
});

// Maintenance endpoints
app.get('/api/maintenance/schedule', (req, res) => {
    const schedule = [
        {
            id: "MAINT-001",
            aircraftId: "LV-ABC",
            maintenanceType: "C-CHECK",
            scheduledDate: "2025-02-15T10:00:00Z",
            estimatedCost: 595000,
            status: "SCHEDULED"
        },
        {
            id: "MAINT-002", 
            aircraftId: "LV-GHI",
            maintenanceType: "A-CHECK",
            scheduledDate: "2025-01-20T14:00:00Z",
            estimatedCost: 125000,
            status: "SCHEDULED"
        }
    ];

    res.json({
        success: true,
        data: schedule,
        timestamp: new Date().toISOString()
    });
});

// Flight endpoints
app.get('/api/flights/active', (req, res) => {
    const flights = [
        {
            id: "FL-001",
            aircraftId: "LV-GHI",
            flightNumber: "AR8901",
            departureAirport: "EZE",
            arrivalAirport: "MIA", 
            status: "INFLIGHT",
            cargo: {
                weight: 98500,
                volume: 876
            }
        }
    ];

    res.json({
        success: true,
        data: flights,
        timestamp: new Date().toISOString()
    });
});

// Compliance endpoints
app.get('/api/compliance/fleet', (req, res) => {
    const totalAircraft = mockAircraft.length;
    const compliantAircraft = mockAircraft.filter(a => a.compliance === 'COMPLIANT').length;
    const complianceRate = Math.round((compliantAircraft / totalAircraft) * 100);

    res.json({
        success: true,
        data: {
            totalAircraft,
            compliantAircraft,
            complianceRate,
            timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
    });
});

// Economic endpoints
app.get('/api/economic/roi/:registration', (req, res) => {
    const { registration } = req.params;
    const aircraft = mockAircraft.find(a => a.registration === registration);
    
    if (!aircraft) {
        return res.status(404).json({
            success: false,
            error: 'Aircraft not found'
        });
    }

    res.json({
        success: true,
        data: {
            aircraftId: registration,
            roi: aircraft.currentROI,
            paybackMonths: 15.2,
            annualSavings: 830000,
            totalInvestment: 960000,
            savingsYTD: aircraft.savingsYTD
        },
        timestamp: new Date().toISOString()
    });
});

// Dashboard endpoint
app.get('/api/dashboard', (req, res) => {
    const operationalCount = mockAircraft.filter(a => a.status === 'OPERATIONAL').length;
    const maintenanceCount = mockAircraft.filter(a => a.status === 'MAINTENANCE').length;
    const inflightCount = mockAircraft.filter(a => a.status === 'INFLIGHT').length;
    const groundedCount = mockAircraft.filter(a => a.status === 'GROUNDED').length;
    
    res.json({
        success: true,
        data: {
            activeChannels: 6,
            connectedPeers: 12,
            orderers: 3,
            txPerBlock: 47,
            blockTime: 2.1,
            networkStatus: 'connected',
            aircraft: {
                total: mockAircraft.length,
                operational: operationalCount,
                maintenance: maintenanceCount,
                inflight: inflightCount,
                grounded: groundedCount
            }
        },
        timestamp: new Date().toISOString()
    });
});

// IoT endpoint
app.post('/api/iot/aircraft/:aircraftId/sensors', (req, res) => {
    const { aircraftId } = req.params;
    const sensorData = req.body;
    
    logger.info(`IoT data received for ${aircraftId}`);

    res.json({
        success: true,
        message: 'IoT data processed successfully',
        aircraftId,
        timestamp: new Date().toISOString()
    });
});

// IoT metrics endpoint
app.get("/api/iot/metrics", (req, res) => {
    res.json({
        success: true,
        data: {
            temperature: Math.round(Math.random() * 30 + 15), // 15-45°C
            pressure: Math.round(Math.random() * 200 + 800), // 800-1000 hPa
            altitude: Math.round(Math.random() * 5000 + 35000), // 35000-40000 ft
            speed: Math.round(Math.random() * 100 + 450), // 450-550 knots
            fuel: Math.round(Math.random() * 30 + 60), // 60-90%
            vibration: Math.round(Math.random() * 5 + 1), // 1-6 Hz
            lastUpdate: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
    });
});

// Error handling
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString()
    });
});

// Remove the duplicate app.listen call to avoid port conflict
app.listen(PORT, () => {
    logger.info(`🚀 Hyperledger Fabric Aeronautico API (DEV MODE) running on port ${PORT}`);
    logger.info(`📚 Health Check: http://localhost:${PORT}/health`);
    logger.info(`⚠️ Running in DEVELOPMENT mode with mock data`);
});

module.exports = app;

// Error handling
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.originalUrl,
        method: req.method,
        timestamp: new Date().toISOString()
    });
});

// Removed the duplicate app.listen call to prevent port conflict

module.exports = app;
