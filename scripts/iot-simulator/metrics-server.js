const express = require('express');
const client = require('prom-client');
const logger = require('./utils/logger');
require('dotenv').config();

class MetricsServer {
    constructor(simulator) {
        this.app = express();
        this.simulator = simulator;
        this.port = process.env.METRICS_PORT || 9101;
        
        // Create custom metrics
        this.createMetrics();
        
        // Setup routes
        this.setupRoutes();
        
        // Setup metric collection
        this.setupMetricCollection();
        
        logger.info('Metrics server initialized');
    }

    createMetrics() {
        // Default metrics (CPU, memory, etc.)
        this.register = new client.Registry();
        client.collectDefaultMetrics({ register: this.register });

        // IoT Simulator specific metrics
        this.totalDataPointsMetric = new client.Counter({
            name: 'iot_data_points_total',
            help: 'Total number of IoT data points generated',
            labelNames: ['aircraft_id', 'aircraft_type'],
            registers: [this.register]
        });

        this.successfulTransmissionsMetric = new client.Counter({
            name: 'iot_transmissions_successful_total',
            help: 'Total number of successful IoT data transmissions',
            labelNames: ['aircraft_id'],
            registers: [this.register]
        });

        this.failedTransmissionsMetric = new client.Counter({
            name: 'iot_transmissions_failed_total',
            help: 'Total number of failed IoT data transmissions',
            labelNames: ['aircraft_id', 'error_type'],
            registers: [this.register]
        });

        this.alertsGeneratedMetric = new client.Counter({
            name: 'iot_alerts_generated_total',
            help: 'Total number of alerts generated',
            labelNames: ['aircraft_id', 'alert_level', 'sensor_category'],
            registers: [this.register]
        });

        this.aircraftStatusMetric = new client.Gauge({
            name: 'aircraft_status_count',
            help: 'Number of aircraft by status',
            labelNames: ['status'],
            registers: [this.register]
        });

        this.sensorValuesMetric = new client.Gauge({
            name: 'aircraft_sensor_value',
            help: 'Current sensor values',
            labelNames: ['aircraft_id', 'sensor_category', 'sensor_name', 'unit'],
            registers: [this.register]
        });

        this.sensorStatusMetric = new client.Gauge({
            name: 'aircraft_sensor_status',
            help: 'Sensor status (0=NORMAL, 1=WARNING, 2=CRITICAL)',
            labelNames: ['aircraft_id', 'sensor_category', 'sensor_name'],
            registers: [this.register]
        });

        this.aircraftMetricsGauge = new client.Gauge({
            name: 'aircraft_metrics',
            help: 'Aircraft calculated metrics',
            labelNames: ['aircraft_id', 'metric_type'],
            registers: [this.register]
        });

        this.flightHoursMetric = new client.Gauge({
            name: 'aircraft_flight_hours_total',
            help: 'Total flight hours for aircraft',
            labelNames: ['aircraft_id', 'aircraft_type'],
            registers: [this.register]
        });

        this.cyclesMetric = new client.Gauge({
            name: 'aircraft_cycles_total',
            help: 'Total cycles for aircraft',
            labelNames: ['aircraft_id', 'aircraft_type'],
            registers: [this.register]
        });

        this.apiResponseTimeMetric = new client.Histogram({
            name: 'iot_api_response_time_seconds',
            help: 'API response time in seconds',
            labelNames: ['endpoint', 'status'],
            buckets: [0.1, 0.5, 1, 2, 5, 10],
            registers: [this.register]
        });

        this.simulatorUptimeMetric = new client.Gauge({
            name: 'iot_simulator_uptime_seconds',
            help: 'IoT simulator uptime in seconds',
            registers: [this.register]
        });

        logger.info('Prometheus metrics created');
    }

    setupRoutes() {
        // Health check
        this.app.get('/health', (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                simulator: {
                    running: this.simulator.isRunning,
                    aircraftCount: this.simulator.aircraft.size
                }
            });
        });

        // Prometheus metrics endpoint
        this.app.get('/metrics', async (req, res) => {
            try {
                res.set('Content-Type', this.register.contentType);
                const metrics = await this.register.metrics();
                res.end(metrics);
            } catch (error) {
                logger.error('Error generating metrics:', error);
                res.status(500).end('Error generating metrics');
            }
        });

        // Detailed status endpoint
        this.app.get('/status', (req, res) => {
            try {
                const status = this.simulator.getStatus();
                res.json(status);
            } catch (error) {
                logger.error('Error getting simulator status:', error);
                res.status(500).json({ error: 'Error getting simulator status' });
            }
        });

        // Aircraft specific metrics
        this.app.get('/aircraft/:registration/metrics', (req, res) => {
            try {
                const registration = req.params.registration;
                const aircraftData = this.simulator.getAircraftData(registration);
                res.json(aircraftData);
            } catch (error) {
                logger.error(`Error getting aircraft metrics for ${req.params.registration}:`, error);
                res.status(404).json({ error: error.message });
            }
        });

        logger.info('Metrics server routes configured');
    }

    setupMetricCollection() {
        // Listen to simulator events and update metrics
        this.simulator.on('dataSent', (event) => {
            const aircraft = this.simulator.aircraft.get(event.aircraftId);
            if (aircraft) {
                this.totalDataPointsMetric.inc({
                    aircraft_id: event.aircraftId,
                    aircraft_type: aircraft.type
                });

                this.successfulTransmissionsMetric.inc({
                    aircraft_id: event.aircraftId
                });

                // Update sensor metrics
                this.updateSensorMetrics(event.data);
            }
        });

        this.simulator.on('dataError', (event) => {
            this.failedTransmissionsMetric.inc({
                aircraft_id: event.aircraftId,
                error_type: event.status || 'unknown'
            });
        });

        // Update metrics every 10 seconds
        setInterval(() => {
            this.updatePeriodicMetrics();
        }, 10000);

        logger.info('Metric collection configured');
    }

    updateSensorMetrics(aircraftData) {
        const aircraftId = aircraftData.aircraftId;

        // Update sensor values and status
        Object.keys(aircraftData.sensors).forEach(category => {
            Object.keys(aircraftData.sensors[category]).forEach(sensorName => {
                const sensor = aircraftData.sensors[category][sensorName];
                
                // Update sensor value
                this.sensorValuesMetric.set(
                    {
                        aircraft_id: aircraftId,
                        sensor_category: category,
                        sensor_name: sensorName,
                        unit: sensor.unit
                    },
                    sensor.value
                );

                // Update sensor status (convert to numeric)
                const statusValue = sensor.status === 'NORMAL' ? 0 : 
                                 sensor.status === 'WARNING' ? 1 : 2;
                
                this.sensorStatusMetric.set(
                    {
                        aircraft_id: aircraftId,
                        sensor_category: category,
                        sensor_name: sensorName
                    },
                    statusValue
                );
            });
        });

        // Update calculated metrics
        if (aircraftData.metrics) {
            Object.keys(aircraftData.metrics).forEach(metricType => {
                this.aircraftMetricsGauge.set(
                    {
                        aircraft_id: aircraftId,
                        metric_type: metricType
                    },
                    aircraftData.metrics[metricType]
                );
            });
        }

        // Update alerts
        if (aircraftData.alerts) {
            aircraftData.alerts.forEach(alert => {
                this.alertsGeneratedMetric.inc({
                    aircraft_id: aircraftId,
                    alert_level: alert.level,
                    sensor_category: alert.category
                });
            });
        }
    }

    updatePeriodicMetrics() {
        try {
            // Update aircraft status counts
            const statusCounts = {
                'OPERATIONAL': 0,
                'INFLIGHT': 0,
                'MAINTENANCE': 0,
                'GROUNDED': 0
            };

            // Update flight hours and cycles
            this.simulator.aircraft.forEach(aircraft => {
                statusCounts[aircraft.status] = (statusCounts[aircraft.status] || 0) + 1;

                this.flightHoursMetric.set(
                    {
                        aircraft_id: aircraft.registration,
                        aircraft_type: aircraft.type
                    },
                    aircraft.totalFlightHours
                );

                this.cyclesMetric.set(
                    {
                        aircraft_id: aircraft.registration,
                        aircraft_type: aircraft.type
                    },
                    aircraft.totalCycles
                );
            });

            // Update status counts
            Object.keys(statusCounts).forEach(status => {
                this.aircraftStatusMetric.set({ status }, statusCounts[status]);
            });

            // Update simulator uptime
            if (this.simulator.stats.startTime) {
                const uptimeSeconds = (Date.now() - this.simulator.stats.startTime.getTime()) / 1000;
                this.simulatorUptimeMetric.set(uptimeSeconds);
            }

        } catch (error) {
            logger.error('Error updating periodic metrics:', error);
        }
    }

    start() {
        this.server = this.app.listen(this.port, () => {
            logger.info(`📊 Metrics server started on port ${this.port}`);
            logger.info(`📈 Metrics endpoint: http://localhost:${this.port}/metrics`);
            logger.info(`🏥 Health endpoint: http://localhost:${this.port}/health`);
            logger.info(`📋 Status endpoint: http://localhost:${this.port}/status`);
        });

        return this.server;
    }

    stop() {
        if (this.server) {
            this.server.close(() => {
                logger.info('📊 Metrics server stopped');
            });
        }
    }
}

// If running as main module, start standalone metrics server
if (require.main === module) {
    const simulator = require('./iot-simulator');
    const metricsServer = new MetricsServer(simulator);
    
    metricsServer.start();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        logger.info('\n🛑 Stopping metrics server...');
        metricsServer.stop();
        process.exit(0);
    });
}

module.exports = MetricsServer;
