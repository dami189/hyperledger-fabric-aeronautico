const AircraftIoTSimulator = require('../iot-simulator');
const axios = require('axios');

// Mock axios for testing
jest.mock('axios');
const mockedAxios = axios;

describe('AircraftIoTSimulator', () => {
    let simulator;

    beforeEach(() => {
        // Create new instance for each test
        simulator = new (require('../iot-simulator').constructor)();
        jest.clearAllMocks();
    });

    afterEach(() => {
        if (simulator.isRunning) {
            simulator.stop();
        }
    });

    describe('Initialization', () => {
        test('should initialize with default aircraft', () => {
            expect(simulator.aircraft.size).toBeGreaterThan(0);
            expect(simulator.isRunning).toBe(false);
        });

        test('should have sensor configurations', () => {
            expect(simulator.sensorConfigs).toBeDefined();
            expect(simulator.sensorConfigs.engine).toBeDefined();
            expect(simulator.sensorConfigs.navigation).toBeDefined();
            expect(simulator.sensorConfigs.systems).toBeDefined();
        });
    });

    describe('Aircraft Management', () => {
        test('should add new aircraft', () => {
            const initialCount = simulator.aircraft.size;
            const newAircraft = {
                registration: 'LV-TEST',
                type: 'B777F',
                status: 'OPERATIONAL'
            };

            simulator.addAircraft(newAircraft);
            expect(simulator.aircraft.size).toBe(initialCount + 1);
            expect(simulator.aircraft.has('LV-TEST')).toBe(true);
        });

        test('should throw error when adding duplicate aircraft', () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            
            expect(() => {
                simulator.addAircraft({
                    registration: aircraft.registration,
                    type: 'B777F',
                    status: 'OPERATIONAL'
                });
            }).toThrow();
        });

        test('should remove aircraft', () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            const initialCount = simulator.aircraft.size;
            
            simulator.removeAircraft(aircraft.registration);
            expect(simulator.aircraft.size).toBe(initialCount - 1);
            expect(simulator.aircraft.has(aircraft.registration)).toBe(false);
        });
    });

    describe('Sensor Data Generation', () => {
        test('should generate realistic sensor readings', () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            const data = simulator.generateFullAircraftData(aircraft);

            expect(data).toBeDefined();
            expect(data.aircraftId).toBe(aircraft.registration);
            expect(data.sensors).toBeDefined();
            expect(data.sensors.engine).toBeDefined();
            expect(data.sensors.navigation).toBeDefined();
            expect(data.metrics).toBeDefined();
        });

        test('should generate different values for different aircraft states', () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            
            // Test OPERATIONAL status
            aircraft.status = 'OPERATIONAL';
            const operationalData = simulator.generateFullAircraftData(aircraft);
            
            // Test MAINTENANCE status
            aircraft.status = 'MAINTENANCE';
            const maintenanceData = simulator.generateFullAircraftData(aircraft);
            
            // Engine RPM should be different
            expect(operationalData.sensors.engine.rpm.value)
                .not.toBe(maintenanceData.sensors.engine.rpm.value);
        });

        test('should calculate metrics correctly', () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            const data = simulator.generateFullAircraftData(aircraft);
            
            expect(data.metrics.overallHealth).toBeGreaterThanOrEqual(0);
            expect(data.metrics.overallHealth).toBeLessThanOrEqual(100);
            expect(data.metrics.enginePerformance).toBeGreaterThanOrEqual(0);
            expect(data.metrics.enginePerformance).toBeLessThanOrEqual(100);
        });
    });

    describe('Alert Generation', () => {
        test('should generate alerts for critical values', () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            
            // Force critical temperature
            aircraft.sensors.engine.temperature.value = 950; // Above max
            
            const data = simulator.generateFullAircraftData(aircraft);
            const criticalAlerts = data.alerts.filter(alert => alert.level === 'CRITICAL');
            
            expect(criticalAlerts.length).toBeGreaterThan(0);
        });

        test('should include aircraft ID in alerts', () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            const data = simulator.generateFullAircraftData(aircraft);
            
            data.alerts.forEach(alert => {
                expect(alert.aircraftId).toBe(aircraft.registration);
                expect(alert.id).toBeDefined();
                expect(alert.timestamp).toBeDefined();
            });
        });
    });

    describe('Data Transmission', () => {
        test('should send data to API successfully', async () => {
            mockedAxios.post.mockResolvedValue({ status: 200 });
            
            const aircraft = Array.from(simulator.aircraft.values())[0];
            const data = simulator.generateFullAircraftData(aircraft);
            
            await simulator.sendDataToAPI(data);
            
            expect(mockedAxios.post).toHaveBeenCalledWith(
                expect.stringContaining('/iot/aircraft/'),
                data,
                expect.any(Object)
            );
        });

        test('should handle API errors gracefully', async () => {
            mockedAxios.post.mockRejectedValue(new Error('Network error'));
            
            const aircraft = Array.from(simulator.aircraft.values())[0];
            const data = simulator.generateFullAircraftData(aircraft);
            
            // Should not throw
            await expect(simulator.sendDataToAPI(data)).resolves.not.toThrow();
        });
    });

    describe('Flight Phase Simulation', () => {
        test('should progress through flight phases', async () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            aircraft.status = 'INFLIGHT';
            aircraft.currentRoute = { from: 'EZE', to: 'MIA', phase: 'TAXI' };
            
            // Mock random to always progress
            const originalRandom = Math.random;
            Math.random = jest.fn().mockReturnValue(0.05); // Less than 0.1
            
            await simulator.simulateFlightPhase(aircraft);
            
            expect(aircraft.currentRoute.phase).toBe('TAKEOFF');
            
            // Restore original random
            Math.random = originalRandom;
        });

        test('should change status to GROUNDED after landing', async () => {
            const aircraft = Array.from(simulator.aircraft.values())[0];
            aircraft.status = 'INFLIGHT';
            aircraft.currentRoute = { from: 'EZE', to: 'MIA', phase: 'LANDING' };
            
            const originalRandom = Math.random;
            Math.random = jest.fn().mockReturnValue(0.05);
            
            await simulator.simulateFlightPhase(aircraft);
            
            expect(aircraft.status).toBe('GROUNDED');
            expect(aircraft.currentRoute).toBeNull();
            
            Math.random = originalRandom;
        });
    });

    describe('Statistics', () => {
        test('should track statistics correctly', () => {
            const stats = simulator.getStatus();
            
            expect(stats.running).toBe(false);
            expect(stats.aircraftCount).toBeGreaterThan(0);
            expect(stats.statistics).toBeDefined();
            expect(stats.aircraft).toBeInstanceOf(Array);
        });
    });
});
