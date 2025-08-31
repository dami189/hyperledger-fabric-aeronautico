// ====================================================
// Simulador IoT Aeronáutico para Hyperledger Fabric
// Genera datos de sensores en tiempo real
// ====================================================

const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

class AeroIoTSimulator {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 9101;
        this.startTime = Date.now();
        this.aircraftData = new Map();
        this.systemAlerts = [];
        this.statistics = {
            totalDataPoints: 0,
            successfulTransmissions: 0,
            failedTransmissions: 0,
            alertsGenerated: 0
        };
        
        this.setupMiddleware();
        this.initializeAircraft();
        this.setupRoutes();
        this.startDataGeneration();
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        
        // Logging middleware
        this.app.use((req, res, next) => {
            console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
            next();
        });
    }

    initializeAircraft() {
        const aircraftConfigs = [
            {
                registration: 'LV-ABC',
                type: 'B777F',
                status: 'INFLIGHT',
                baseAltitude: 37000,
                baseSpeed: 485
            },
            {
                registration: 'LV-DEF', 
                type: 'B747-8F',
                status: 'MAINTENANCE',
                baseAltitude: 0,
                baseSpeed: 0
            },
            {
                registration: 'LV-GHI',
                type: 'A330F', 
                status: 'OPERATIONAL',
                baseAltitude: 0,
                baseSpeed: 25
            },
            {
                registration: 'LV-JKL',
                type: 'B767F',
                status: 'GROUNDED',
                baseAltitude: 0,
                baseSpeed: 0
            }
        ];

        aircraftConfigs.forEach(config => {
            this.aircraftData.set(config.registration, {
                ...config,
                lastUpdate: Date.now(),
                alerts: [],
                sensorHistory: []
            });
        });

        console.log(`✅ Initialized ${aircraftConfigs.length} aircraft configurations`);
    }

    generateSensorData(aircraft) {
        const now = Date.now();
        const isInFlight = aircraft.status === 'INFLIGHT';
        const isInMaintenance = aircraft.status === 'MAINTENANCE';
        
        // Base values with realistic variations
        const baseTemp = isInFlight ? 850 + Math.sin(now / 60000) * 20 : 200 + Math.random() * 50;
        const baseRPM = isInMaintenance ? 500 + Math.random() * 200 : 3300 + Math.sin(now / 30000) * 300;
        const baseAltitude = isInFlight ? aircraft.baseAltitude + Math.sin(now / 120000) * 2000 : 0;
        const baseSpeed = isInFlight ? aircraft.baseSpeed + Math.sin(now / 90000) * 50 : aircraft.baseSpeed;

        return {
            aircraftId: aircraft.registration,
            timestamp: new Date().toISOString(),
            status: aircraft.status,
            sensors: {
                engine: {
                    rpm: { 
                        value: Math.round(baseRPM), 
                        status: baseRPM < 2000 ? 'WARNING' : 'NORMAL', 
                        unit: 'RPM' 
                    },
                    temperature: { 
                        value: Math.round(baseTemp), 
                        status: baseTemp > 900 ? 'CRITICAL' : baseTemp > 870 ? 'WARNING' : 'NORMAL', 
                        unit: '°C' 
                    },
                    pressure: { 
                        value: (Math.random() * 8 + 38).toFixed(1), 
                        status: 'NORMAL', 
                        unit: 'PSI' 
                    },
                    vibration: { 
                        value: (Math.random() * 0.5 + 0.1).toFixed(2), 
                        status: 'NORMAL', 
                        unit: 'mm/s' 
                    },
                    oilPressure: { 
                        value: (Math.random() * 15 + 50).toFixed(1), 
                        status: 'NORMAL', 
                        unit: 'PSI' 
                    },
                    fuelFlow: { 
                        value: Math.round(isInFlight ? Math.random() * 300 + 900 : Math.random() * 50), 
                        status: 'NORMAL', 
                        unit: 'lbs/hr' 
                    }
                },
                navigation: {
                    altitude: { 
                        value: Math.round(baseAltitude), 
                        status: 'NORMAL', 
                        unit: 'ft' 
                    },
                    speed: { 
                        value: Math.round(baseSpeed), 
                        status: 'NORMAL', 
                        unit: 'kts' 
                    },
                    fuel: { 
                        value: Math.round(Math.random() * 20000 + 15000), 
                        status: 'NORMAL', 
                        unit: 'lbs' 
                    },
                    heading: { 
                        value: Math.round(Math.random() * 360), 
                        status: 'NORMAL', 
                        unit: '°' 
                    },
                    verticalSpeed: { 
                        value: Math.round((Math.random() - 0.5) * 2000), 
                        status: 'NORMAL', 
                        unit: 'ft/min' 
                    },
                    latitude: { 
                        value: (Math.random() * 60 - 30).toFixed(4), 
                        status: 'NORMAL', 
                        unit: '°' 
                    },
                    longitude: { 
                        value: (Math.random() * 120 - 60).toFixed(4), 
                        status: 'NORMAL', 
                        unit: '°' 
                    }
                },
                systems: {
                    hydraulicPrimary: { 
                        value: Math.round(Math.random() * 300 + 2900), 
                        status: 'NORMAL', 
                        unit: 'PSI' 
                    },
                    hydraulicSecondary: { 
                        value: Math.round(Math.random() * 300 + 2900), 
                        status: 'NORMAL', 
                        unit: 'PSI' 
                    },
                    electricalMain: { 
                        value: (Math.random() * 3 + 27).toFixed(1), 
                        status: 'NORMAL', 
                        unit: 'V' 
                    },
                    electricalBackup: { 
                        value: (Math.random() * 3 + 25).toFixed(1), 
                        status: 'NORMAL', 
                        unit: 'V' 
                    },
                    cabinPressure: { 
                        value: (Math.random() * 2 + 7).toFixed(1), 
                        status: 'NORMAL', 
                        unit: 'PSI' 
                    },
                    cabinTemperature: { 
                        value: Math.round(Math.random() * 5 + 20), 
                        status: 'NORMAL', 
                        unit: '°C' 
                    }
                },
                environmental: {
                    outsideAirTemp: { 
                        value: Math.round(isInFlight ? Math.random() * 80 - 50 : Math.random() * 40 + 10), 
                        status: 'NORMAL', 
                        unit: '°C' 
                    },
                    windSpeed: { 
                        value: Math.round(Math.random() * 100), 
                        status: 'NORMAL', 
                        unit: 'kts' 
                    },
                    windDirection: { 
                        value: Math.round(Math.random() * 360), 
                        status: 'NORMAL', 
                        unit: '°' 
                    },
                    turbulence: { 
                        value: (Math.random() * 5).toFixed(1), 
                        status: 'NORMAL', 
                        unit: 'scale' 
                    },
                    visibility: { 
                        value: Math.round(Math.random() * 30 + 10), 
                        status: 'NORMAL', 
                        unit: 'km' 
                    }
                },
                cargo: {
                    weight: { 
                        value: Math.round(Math.random() * 80000 + 40000), 
                        status: 'NORMAL', 
                        unit: 'lbs' 
                    },
                    temperature: { 
                        value: Math.round(Math.random() * 20 + 0), 
                        status: 'NORMAL', 
                        unit: '°C' 
                    },
                    humidity: { 
                        value: Math.round(Math.random() * 40 + 30), 
                        status: 'NORMAL', 
                        unit: '%' 
                    }
                }
            },
            metrics: {
                overallHealth: Math.round(isInMaintenance ? Math.random() * 40 + 50 : Math.random() * 30 + 70),
                enginePerformance: Math.round(isInMaintenance ? Math.random() * 50 + 30 : Math.random() * 25 + 75),
                fuelEfficiency: (Math.random() * 1.5 + 2.5).toFixed(1),
                flightEfficiency: Math.round(Math.random() * 20 + 80),
                maintenanceScore: Math.round(isInMaintenance ? Math.random() * 60 + 20 : Math.random() * 25 + 75),
                complianceScore: Math.round(Math.random() * 15 + 85)
            },
            alerts: this.generateAlertsForAircraft(aircraft)
        };
    }

    generateAlertsForAircraft(aircraft) {
        const alerts = [];
        const now = Date.now();
        
        // Generate random alerts based on aircraft status
        if (aircraft.status === 'MAINTENANCE') {
            if (Math.random() < 0.7) {
                alerts.push({
                    id: uuidv4(),
                    level: 'WARNING',
                    message: 'Aeronave en mantenimiento programado',
                    category: 'maintenance',
                    sensor: 'schedule',
                    timestamp: new Date(now - Math.random() * 3600000).toISOString()
                });
            }
        }
        
        if (aircraft.status === 'INFLIGHT') {
            if (Math.random() < 0.1) {
                alerts.push({
                    id: uuidv4(),
                    level: 'INFO',
                    message: 'Vuelo en curso - todos los sistemas normales',
                    category: 'operational',
                    sensor: 'general',
                    timestamp: new Date(now - Math.random() * 600000).toISOString()
                });
            }
        }
        
        // Random system alerts
        if (Math.random() < 0.05) {
            const alertTypes = [
                { level: 'WARNING', message: 'Temperatura motor ligeramente elevada', category: 'engine' },
                { level: 'INFO', message: 'Combustible en nivel óptimo', category: 'fuel' },
                { level: 'CRITICAL', message: 'Presión hidráulica baja detectada', category: 'hydraulics' }
            ];
            
            const alert = alertTypes[Math.floor(Math.random() * alertTypes.length)];
            alerts.push({
                id: uuidv4(),
                level: alert.level,
                message: alert.message,
                category: alert.category,
                sensor: 'auto-detected',
                timestamp: new Date(now - Math.random() * 1800000).toISOString()
            });
        }
        
        return alerts;
    }

    updateStatistics() {
        this.statistics.totalDataPoints += this.aircraftData.size;
        
        // Simulate transmission success/failure
        const successRate = 0.985; // 98.5% success rate
        const successful = Math.floor(this.aircraftData.size * successRate);
        const failed = this.aircraftData.size - successful;
        
        this.statistics.successfulTransmissions += successful;
        this.statistics.failedTransmissions += failed;
        
        // Count alerts
        let totalAlerts = 0;
        this.aircraftData.forEach(aircraft => {
            if (aircraft.alerts) {
                totalAlerts += aircraft.alerts.length;
            }
        });
        this.statistics.alertsGenerated = totalAlerts;
    }

    startDataGeneration() {
        setInterval(() => {
            this.aircraftData.forEach((aircraft, registration) => {
                const sensorData = this.generateSensorData(aircraft);
                
                // Update aircraft with new data
                aircraft.lastUpdate = Date.now();
                aircraft.currentData = sensorData;
                aircraft.alerts = sensorData.alerts;
                
                // Keep history (last 100 readings)
                if (!aircraft.sensorHistory) {
                    aircraft.sensorHistory = [];
                }
                aircraft.sensorHistory.push(sensorData);
                if (aircraft.sensorHistory.length > 100) {
                    aircraft.sensorHistory.shift();
                }
            });
            
            this.updateStatistics();
        }, 3000); // Update every 3 seconds
        
        console.log('📊 Data generation started - updating every 3 seconds');
    }

    setupRoutes() {
        // Health check / Status
        this.app.get('/status', (req, res) => {
            res.json({
                running: true,
                uptime: Date.now() - this.startTime,
                aircraftCount: this.aircraftData.size,
                version: '1.0.0',
                lastUpdate: new Date().toISOString(),
                statistics: this.statistics
            });
        });

        // General metrics
        this.app.get('/metrics', (req, res) => {
            const aircraftMetrics = Array.from(this.aircraftData.entries()).map(([registration, aircraft]) => ({
                registration,
                status: aircraft.status,
                type: aircraft.type,
                lastUpdate: aircraft.lastUpdate,
                currentData: aircraft.currentData,
                alertCount: aircraft.alerts ? aircraft.alerts.length : 0
            }));

            res.json({
                timestamp: new Date().toISOString(),
                uptime: Date.now() - this.startTime,
                statistics: this.statistics,
                aircraft: aircraftMetrics
            });
        });

        // Aircraft list
        this.app.get('/aircraft', (req, res) => {
            const aircraftList = Array.from(this.aircraftData.entries()).map(([registration, aircraft]) => ({
                registration,
                type: aircraft.type,
                status: aircraft.status,
                lastUpdate: aircraft.lastUpdate,
                alertCount: aircraft.alerts ? aircraft.alerts.length : 0
            }));

            res.json({
                count: aircraftList.length,
                aircraft: aircraftList
            });
        });

        // Specific aircraft metrics
        this.app.get('/aircraft/:id/metrics', (req, res) => {
            const aircraftId = req.params.id.toUpperCase();
            const aircraft = this.aircraftData.get(aircraftId);
            
            if (!aircraft) {
                return res.status(404).json({
                    error: 'Aircraft not found',
                    availableAircraft: Array.from(this.aircraftData.keys())
                });
            }

            res.json(aircraft.currentData || this.generateSensorData(aircraft));
        });

        // Aircraft history
        this.app.get('/aircraft/:id/history', (req, res) => {
            const aircraftId = req.params.id.toUpperCase();
            const aircraft = this.aircraftData.get(aircraftId);
            
            if (!aircraft) {
                return res.status(404).json({
                    error: 'Aircraft not found'
                });
            }

            const limit = parseInt(req.query.limit) || 50;
            const history = aircraft.sensorHistory ? aircraft.sensorHistory.slice(-limit) : [];

            res.json({
                aircraftId,
                historyCount: history.length,
                history
            });
        });

        // Active alerts
        this.app.get('/alerts', (req, res) => {
            const allAlerts = [];
            
            this.aircraftData.forEach((aircraft, registration) => {
                if (aircraft.alerts) {
                    aircraft.alerts.forEach(alert => {
                        allAlerts.push({
                            ...alert,
                            aircraftId: registration
                        });
                    });
                }
            });

            // Add system alerts
            allAlerts.push(...this.systemAlerts);

            // Sort by severity and timestamp
            allAlerts.sort((a, b) => {
                const severityOrder = { CRITICAL: 3, WARNING: 2, INFO: 1 };
                const severityDiff = (severityOrder[b.level] || 0) - (severityOrder[a.level] || 0);
                if (severityDiff !== 0) return severityDiff;
                return new Date(b.timestamp) - new Date(a.timestamp);
            });

            res.json({
                count: allAlerts.length,
                alerts: allAlerts
            });
        });

        // API documentation
        this.app.get('/', (req, res) => {
            res.json({
                name: 'Hyperledger Fabric IoT Simulator',
                version: '1.0.0',
                description: 'Simulador IoT para aeronaves con datos en tiempo real',
                endpoints: {
                    'GET /status': 'Estado del simulador',
                    'GET /metrics': 'Métricas generales',
                    'GET /aircraft': 'Lista de aeronaves',
                    'GET /aircraft/:id/metrics': 'Métricas específicas de aeronave',
                    'GET /aircraft/:id/history': 'Historial de sensores',
                    'GET /alerts': 'Alertas activas'
                },
                aircraft: Array.from(this.aircraftData.keys()),
                uptime: Date.now() - this.startTime
            });
        });

        // 404 handler
        this.app.use((req, res) => {
            res.status(404).json({
                error: 'Endpoint not found',
                availableEndpoints: ['/status', '/metrics', '/aircraft', '/alerts']
            });
        });
    }

    start() {
        this.app.listen(this.port, () => {
            console.log('');
            console.log('🛰️  HYPERLEDGER FABRIC IoT SIMULATOR');
            console.log('=====================================');
            console.log(`🚀 Server running on port ${this.port}`);
            console.log(`🌐 API available at: http://localhost:${this.port}`);
            console.log('📋 Endpoints:');
            console.log('   GET /status      - Simulator status');
            console.log('   GET /metrics     - General metrics');  
            console.log('   GET /aircraft    - Aircraft list');
            console.log('   GET /alerts      - Active alerts');
            console.log(`📊 Simulating ${this.aircraftData.size} aircraft with real-time sensor data`);
            console.log('✅ Simulator ready and generating data...');
            console.log('');
        });
    }
}

// Start the simulator
const simulator = new AeroIoTSimulator();
simulator.start();

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down IoT Simulator...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down IoT Simulator...');
    process.exit(0);
});
