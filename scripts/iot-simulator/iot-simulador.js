generateSensorReading(aircraft, category, sensorName) {
        const sensor = aircraft.sensors[category][sensorName];
        const config = sensor.config;
        
        // Base value calculation based on aircraft status and flight phase
        let baseValue = this.calculateBaseValue(aircraft, category, sensorName, config);
        
        // Add realistic variations
        const variation = this.generateVariation(aircraft, category, sensorName);
        let newValue = baseValue + variation;
        
        // Apply constraints
        if (config.min !== undefined) {
            newValue = Math.max(newValue, config.min);
        }
        if (config.max !== undefined) {
            newValue = Math.min(newValue, config.max);
        }

        // Round to precision
        if (config.precision !== undefined) {
            newValue = parseFloat(newValue.toFixed(config.precision));
        }

        // Calculate trend
        const previousValue = sensor.value;
        sensor.trend = newValue > previousValue ? 1 : newValue < previousValue ? -1 : 0;

        // Update sensor
        sensor.value = newValue;
        sensor.lastUpdate = new Date();
        sensor.status = this.determineSensorStatus(newValue, config);

        // Add to history (keep last 10 readings)
        sensor.history.push({
            value: newValue,
            timestamp: sensor.lastUpdate.toISOString(),
            status: sensor.status
        });
        if (sensor.history.length > 10) {
            sensor.history.shift();
        }

        return {
            value: newValue,
            unit: config.unit,
            status: sensor.status,
            trend: sensor.trend,
            timestamp: sensor.lastUpdate.toISOString()
        };
    }

    calculateBaseValue(aircraft, category, sensorName, config) {
        const status = aircraft.status;
        const route = aircraft.currentRoute;
        
        if (status === 'MAINTENANCE') {
            // Maintenance mode - most systems off or low
            switch (category) {
                case 'engine':
                    return config.min || 0;
                case 'navigation':
                    if (sensorName === 'fuel') return sensor.value || config.normal;
                    if (sensorName === 'altitude') return 0;
                    if (sensorName === 'speed') return 0;
                    return config.normal || config.min;
                case 'systems':
                    if (sensorName.includes('electrical')) return config.min + (config.normal - config.min) * 0.3;
                    return config.min + (config.normal - config.min) * 0.2;
                default:
                    return config.normal || config.min;
            }
        }

        if (status === 'GROUNDED') {
            // Ground operations
            switch (category) {
                case 'engine':
                    if (sensorName === 'rpm') return config.min + 200;
                    if (sensorName === 'temperature') return config.min + 50;
                    return config.min + (config.normal - config.min) * 0.3;
                case 'navigation':
                    if (sensorName === 'altitude') return 0;
                    if (sensorName === 'speed') return 0;
                    if (sensorName === 'verticalSpeed') return 0;
                    return config.normal || config.min;
                case 'systems':
                    return config.normal || config.min;
                default:
                    return config.normal || config.min;
            }
        }

        if (status === 'INFLIGHT' && route) {
            // Flight operations based on phase
            return this.calculateFlightPhaseValue(route.phase, category, sensorName, config);
        }

        return config.normal || config.min;
    }

    calculateFlightPhaseValue(phase, category, sensorName, config) {
        switch (phase) {
            case 'TAXI':
                if (category === 'engine' && sensorName === 'rpm') return config.min + 200;
                if (category === 'engine' && sensorName === 'temperature') return config.normal * 0.7;
                if (category === 'navigation' && sensorName === 'speed') return 15;
                if (category === 'navigation' && sensorName === 'altitude') return 0;
                if (category === 'navigation' && sensorName === 'verticalSpeed') return 0;
                break;
                
            case 'TAKEOFF':
                if (category === 'engine' && sensorName === 'rpm') return config.max;
                if (category === 'engine' && sensorName === 'temperature') return config.max * 0.95;
                if (category === 'navigation' && sensorName === 'speed') return 180;
                if (category === 'navigation' && sensorName === 'altitude') return 1500;
                if (category === 'navigation' && sensorName === 'verticalSpeed') return 2500;
                break;
                
            case 'CLIMB':
                if (category === 'engine' && sensorName === 'rpm') return config.max * 0.9;
                if (category === 'engine' && sensorName === 'temperature') return config.normal * 1.1;
                if (category === 'navigation' && sensorName === 'speed') return 300;
                if (category === 'navigation' && sensorName === 'altitude') return 25000;
                if (category === 'navigation' && sensorName === 'verticalSpeed') return 1800;
                break;
                
            case 'CRUISE':
                if (category === 'engine' && sensorName === 'rpm') return config.normal;
                if (category === 'engine' && sensorName === 'temperature') return config.normal;
                if (category === 'navigation' && sensorName === 'speed') return config.normal;
                if (category === 'navigation' && sensorName === 'altitude') return config.normal;
                if (category === 'navigation' && sensorName === 'verticalSpeed') return 0;
                break;
                
            case 'DESCENT':
                if (category === 'engine' && sensorName === 'rpm') return config.normal * 0.7;
                if (category === 'engine' && sensorName === 'temperature') return config.normal * 0.9;
                if (category === 'navigation' && sensorName === 'speed') return 320;
                if (category === 'navigation' && sensorName === 'altitude') return 15000;
                if (category === 'navigation' && sensorName === 'verticalSpeed') return -1200;
                break;
                
            case 'APPROACH':
                if (category === 'engine' && sensorName === 'rpm') return config.normal * 0.8;
                if (category === 'engine' && sensorName === 'temperature') return config.normal * 0.85;
                if (category === 'navigation' && sensorName === 'speed') return 250;
                if (category === 'navigation' && sensorName === 'altitude') return 3000;
                if (category === 'navigation' && sensorName === 'verticalSpeed') return -800;
                break;

            case 'LANDING':
                if (category === 'engine' && sensorName === 'rpm') return config.normal * 0.6;
                if (category === 'engine' && sensorName === 'temperature') return config.normal * 0.8;
                if (category === 'navigation' && sensorName === 'speed') return 150;
                if (category === 'navigation' && sensorName === 'altitude') return 50;
                if (category === 'navigation' && sensorName === 'verticalSpeed') return -300;
                break;
        }

        return config.normal || config.min;
    }

    generateVariation(aircraft, category, sensorName) {
        const config = aircraft.sensors[category][sensorName].config;
        const range = (config.max - config.min) * 0.05; // 5% variation
        
        // Add some randomness
        let variation = (Math.random() - 0.5) * range;
        
        // Add realistic patterns
        const time = Date.now();
        const cyclicVariation = Math.sin(time / 60000) * range * 0.3; // 1 minute cycle
        
        // Add aircraft-specific patterns
        const aircraftHash = aircraft.registration.charCodeAt(aircraft.registration.length - 1);
        const aircraftVariation = Math.sin(time / (30000 + aircraftHash * 1000)) * range * 0.2;

        // Add wear-based variation (more variation for older aircraft)
        const wearFactor = aircraft.totalFlightHours / 10000; // Normalize to 0-1
        const wearVariation = variation * (1 + wearFactor * 0.3);

        return variation + cyclicVariation + aircraftVariation + wearVariation;
    }

    determineSensorStatus(value, config) {
        const criticalThreshold = 0.05; // 5%
        const warningThreshold = 0.10; // 10%

        if (config.min !== undefined) {
            if (value <= config.min) return 'CRITICAL';
            if (value <= config.min + (config.max - config.min) * criticalThreshold) return 'WARNING';
        }

        if (config.max !== undefined) {
            if (value >= config.max) return 'CRITICAL';
            if (value >= config.max - (config.max - config.min) * criticalThreshold) return 'WARNING';
        }

        // Special cases for specific sensors
        if (config.unit === '°C' && value > config.normal * 1.15) return 'WARNING';
        if (config.unit === 'PSI' && value < config.normal * 0.85) return 'WARNING';

        return 'NORMAL';
    }

generateFullAircraftData(aircraft) {
        const timestamp = new Date().toISOString();
        const data = {
            aircraftId: aircraft.registration,
            aircraftType: aircraft.type,
            status: aircraft.status,
            timestamp: timestamp,
            route: aircraft.currentRoute,
            flightHours: aircraft.totalFlightHours,
            cycles: aircraft.totalCycles,
            lastMaintenance: aircraft.lastMaintenance.toISOString(),
            sensors: {}
        };

        // Generate all sensor readings
        Object.keys(this.sensorConfigs).forEach(category => {
            data.sensors[category] = {};
            Object.keys(this.sensorConfigs[category]).forEach(sensorName => {
                data.sensors[category][sensorName] = this.generateSensorReading(aircraft, category, sensorName);
            });
        });

        // Add calculated metrics
        data.metrics = this.calculateMetrics(data.sensors, aircraft);
        
        // Add alerts
        data.alerts = this.generateAlerts(data.sensors, aircraft);

        // Update aircraft flight hours if in flight
        if (aircraft.status === 'INFLIGHT') {
            aircraft.totalFlightHours += this.simulationInterval / (1000 * 60 * 60); // Convert ms to hours
        }

        // Update statistics
        this.stats.totalDataPoints++;

        return data;
    }

    calculateMetrics(sensors, aircraft) {
        return {
            overallHealth: this.calculateOverallHealth(sensors),
            fuelEfficiency: this.calculateFuelEfficiency(sensors),
            enginePerformance: this.calculateEnginePerformance(sensors.engine),
            systemsHealth: this.calculateSystemsHealth(sensors.systems),
            flightEfficiency: this.calculateFlightEfficiency(sensors, aircraft),
            maintenanceScore: this.calculateMaintenanceScore(aircraft),
            complianceScore: this.calculateComplianceScore(aircraft)
        };
    }

    calculateOverallHealth(sensors) {
        let totalSensors = 0;
        let normalSensors = 0;
        let warningSensors = 0;
        let criticalSensors = 0;

        Object.keys(sensors).forEach(category => {
            Object.keys(sensors[category]).forEach(sensor => {
                totalSensors++;
                switch (sensors[category][sensor].status) {
                    case 'NORMAL':
                        normalSensors++;
                        break;
                    case 'WARNING':
                        warningSensors++;
                        break;
                    case 'CRITICAL':
                        criticalSensors++;
                        break;
                }
            });
        });

        // Calculate weighted score (critical issues have more impact)
        const score = (normalSensors + warningSensors * 0.5 + criticalSensors * 0.1) / totalSensors * 100;
        return Math.round(score);
    }

    calculateFuelEfficiency(sensors) {
        const speed = sensors.navigation?.speed?.value || 0;
        const altitude = sensors.navigation?.altitude?.value || 0;
        const fuelFlow = sensors.engine?.fuelFlow?.value || 1000;
        
        if (speed === 0) return 0;
        
        // Calculate nautical miles per gallon equivalent
        const baseEfficiency = 3.2; // gallons per nautical mile baseline
        const altitudeBonus = Math.min(altitude / 35000, 1) * 0.5; // Higher altitude = better efficiency
        const speedPenalty = speed > 500 ? (speed - 500) / 1000 : 0; // Penalty for very high speeds
        
        const efficiency = baseEfficiency - altitudeBonus + speedPenalty;
        return parseFloat(Math.max(efficiency, 0.5).toFixed(2));
    }

    calculateEnginePerformance(engine) {
        if (!engine) return 0;
        
        const rpm = engine.rpm?.value || 0;
        const temp = engine.temperature?.value || 0;
        const pressure = engine.pressure?.value || 0;
        const oilPressure = engine.oilPressure?.value || 0;
        
        // Normalize values and calculate performance score
        const rpmScore = Math.min(rpm / 3400, 1); // Normalized to normal RPM
        const tempScore = Math.max(0, 1 - Math.abs(temp - 850) / 100); // Penalty for deviation from normal
        const pressureScore = Math.min(pressure / 42, 1); // Normalized to normal pressure
        const oilPressureScore = Math.min(oilPressure / 55, 1); // Normalized to normal oil pressure
        
        const performance = ((rpmScore + tempScore + pressureScore + oilPressureScore) / 4) * 100;
        return Math.round(performance);
    }

    calculateSystemsHealth(systems) {
        if (!systems) return 0;
        
        const systemStatuses = Object.values(systems).map(system => {
            switch (system.status) {
                case 'NORMAL': return 100;
                case 'WARNING': return 70;
                case 'CRITICAL': return 30;
                default: return 50;
            }
        });
        
        return Math.round(systemStatuses.reduce((sum, score) => sum + score, 0) / systemStatuses.length);
    }

    calculateFlightEfficiency(sensors, aircraft) {
        if (aircraft.status !== 'INFLIGHT') return 0;
        
        const speed = sensors.navigation?.speed?.value || 0;
        const altitude = sensors.navigation?.altitude?.value || 0;
        const fuelFlow = sensors.engine?.fuelFlow?.value || 0;
        const windSpeed = sensors.environmental?.windSpeed?.value || 0;
        
        // Calculate efficiency based on optimal flight parameters
        const optimalSpeed = 485;
        const optimalAltitude = 37000;
        const optimalFuelFlow = 1000;
        
        const speedEfficiency = 1 - Math.abs(speed - optimalSpeed) / optimalSpeed;
        const altitudeEfficiency = 1 - Math.abs(altitude - optimalAltitude) / optimalAltitude;
        const fuelEfficiency = 1 - Math.abs(fuelFlow - optimalFuelFlow) / optimalFuelFlow;
        const windBonus = windSpeed > 0 ? Math.min(windSpeed / 100, 0.2) : 0; // Tailwind bonus
        
        const efficiency = ((speedEfficiency + altitudeEfficiency + fuelEfficiency) / 3 + windBonus) * 100;
        return Math.round(Math.max(0, Math.min(100, efficiency)));
    }

    calculateMaintenanceScore(aircraft) {
        const daysSinceLastMaintenance = (Date.now() - aircraft.lastMaintenance) / (1000 * 60 * 60 * 24);
        const hoursPerCycle = aircraft.totalFlightHours / aircraft.totalCycles;
        
        // Score based on maintenance schedule adherence
        let score = 100;
        
        // Penalty for overdue maintenance (assuming 30-day cycle)
        if (daysSinceLastMaintenance > 30) {
            score -= (daysSinceLastMaintenance - 30) * 2;
        }
        
        // Penalty for high hours per cycle (indicates intensive use)
        if (hoursPerCycle > 2.5) {
            score -= (hoursPerCycle - 2.5) * 10;
        }
        
        return Math.round(Math.max(0, Math.min(100, score)));
    }

    calculateComplianceScore(aircraft) {
        // Simplified compliance calculation
        const maintenanceScore = this.calculateMaintenanceScore(aircraft);
        const ageInYears = aircraft.totalFlightHours / 3000; // Rough estimate
        
        let score = 100;
        
        // Age penalty
        if (ageInYears > 15) {
            score -= (ageInYears - 15) * 2;
        }
        
        // Maintenance compliance
        score = (score + maintenanceScore) / 2;
        
        return Math.round(Math.max(0, Math.min(100, score)));
    }

    generateAlerts(sensors, aircraft) {
        const alerts = [];

        Object.keys(sensors).forEach(category => {
            Object.keys(sensors[category]).forEach(sensorName => {
                const sensor = sensors[category][sensorName];
                
                if (sensor.status === 'CRITICAL') {
                    alerts.push({
                        id: uuidv4(),
                        level: 'CRITICAL',
                        category: category,
                        sensor: sensorName,
                        message: `${sensorName} crítico: ${sensor.value}${sensor.unit}`,
                        timestamp: new Date().toISOString(),
                        aircraftId: aircraft.registration,
                        value: sensor.value,
                        unit: sensor.unit,
                        threshold: sensor.config.max || sensor.config.min
                    });
                    this.stats.alertsGenerated++;
                } else if (sensor.status === 'WARNING') {
                    alerts.push({
                        id: uuidv4(),
                        level: 'WARNING',
                        category: category,
                        sensor: sensorName,
                        message: `${sensorName} fuera de rango: ${sensor.value}${sensor.unit}`,
                        timestamp: new Date().toISOString(),
                        aircraftId: aircraft.registration,
                        value: sensor.value,
                        unit: sensor.unit,
                        threshold: sensor.config.normal
                    });
                    this.stats.alertsGenerated++;
                }
            });
        });

        // Special maintenance alerts
        const daysSinceLastMaintenance = (Date.now() - aircraft.lastMaintenance) / (1000 * 60 * 60 * 24);
        if (daysSinceLastMaintenance > 25) {
            alerts.push({
                id: uuidv4(),
                level: 'WARNING',
                category: 'maintenance',
                sensor: 'schedule',
                message: `Mantenimiento vence en ${Math.round(30 - daysSinceLastMaintenance)} días`,
                timestamp: new Date().toISOString(),
                aircraftId: aircraft.registration,
                value: daysSinceLastMaintenance,
                unit: 'days'
            });
        }

        return alerts;
    }

    async sendDataToAPI(aircraftData) {
        try {
            const response = await axios.post(
                `${this.apiBase}/iot/aircraft/${aircraftData.aircraftId}/sensors`, 
                aircraftData, 
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'User-Agent': 'IoT-Simulator/2.0'
                    },
                    timeout: parseInt(process.env.API_TIMEOUT) || 5000
                }
            );

            logger.debug(`IoT data sent for ${aircraftData.aircraftId}: ${response.status}`);
            this.stats.successfulTransmissions++;
            
            this.emit('dataSent', { 
                aircraftId: aircraftData.aircraftId, 
                status: 'success', 
                data: aircraftData,
                responseTime: response.headers['x-response-time']
            });
            
        } catch (error) {
            this.stats.failedTransmissions++;
            logger.error(`Failed to send IoT data for ${aircraftData.aircraftId}:`, {
                error: error.message,
                status: error.response?.status,
                data: error.response?.data
            });
            
            this.emit('dataError', { 
                aircraftId: aircraftData.aircraftId, 
                error: error.message,
                status: error.response?.status
            });
        }
    }

async simulateFlightPhase(aircraft) {
        if (!aircraft.currentRoute) return;

        const phases = ['TAXI', 'TAKEOFF', 'CLIMB', 'CRUISE', 'DESCENT', 'APPROACH', 'LANDING'];
        const currentIndex = phases.indexOf(aircraft.currentRoute.phase);
        
        // Randomly progress through flight phases (10% chance every cycle)
        if (Math.random() < 0.1) {
            let nextIndex;
            
            if (currentIndex === phases.length - 1) {
                // Landing completed, change status to GROUNDED
                aircraft.status = 'GROUNDED';
                aircraft.currentRoute = null;
                aircraft.totalCycles++;
                logger.info(`${aircraft.registration} landed and status changed to GROUNDED. Total cycles: ${aircraft.totalCycles}`);
                this.emit('statusChanged', { 
                    aircraftId: aircraft.registration, 
                    oldStatus: 'INFLIGHT', 
                    newStatus: 'GROUNDED',
                    totalCycles: aircraft.totalCycles
                });
                return;
            } else {
                nextIndex = currentIndex + 1;
            }
            
            aircraft.currentRoute.phase = phases[nextIndex];
            
            logger.info(`${aircraft.registration} phase changed to: ${aircraft.currentRoute.phase}`);
            this.emit('phaseChanged', { 
                aircraftId: aircraft.registration, 
                phase: aircraft.currentRoute.phase,
                route: aircraft.currentRoute
            });
        }
    }

    simulateStatusChanges() {
        // Randomly change aircraft status (30% chance every 2 minutes)
        if (Math.random() < 0.3) {
            const aircraftArray = Array.from(this.aircraft.values());
            const randomAircraft = aircraftArray[Math.floor(Math.random() * aircraftArray.length)];
            
            const possibleStatuses = this.getPossibleStatusTransitions(randomAircraft.status);
            if (possibleStatuses.length === 0) return;
            
            const newStatus = possibleStatuses[Math.floor(Math.random() * possibleStatuses.length)];
            const oldStatus = randomAircraft.status;
            
            if (newStatus !== oldStatus) {
                randomAircraft.status = newStatus;
                
                // Update route based on new status
                if (newStatus === 'INFLIGHT' && !randomAircraft.currentRoute) {
                    randomAircraft.currentRoute = this.generateRandomRoute();
                } else if (newStatus !== 'INFLIGHT') {
                    randomAircraft.currentRoute = null;
                }
                
                // Update maintenance date if going into maintenance
                if (newStatus === 'MAINTENANCE') {
                    randomAircraft.lastMaintenance = new Date();
                }
                
                logger.info(`${randomAircraft.registration} status changed: ${oldStatus} -> ${newStatus}`);
                this.emit('statusChanged', { 
                    aircraftId: randomAircraft.registration, 
                    oldStatus: oldStatus, 
                    newStatus: newStatus,
                    route: randomAircraft.currentRoute
                });
            }
        }
    }

    getPossibleStatusTransitions(currentStatus) {
        const transitions = {
            'OPERATIONAL': ['INFLIGHT', 'MAINTENANCE', 'GROUNDED'],
            'INFLIGHT': ['GROUNDED'], // Only landing allowed during flight
            'MAINTENANCE': ['OPERATIONAL'],
            'GROUNDED': ['OPERATIONAL', 'INFLIGHT', 'MAINTENANCE']
        };
        
        return transitions[currentStatus] || [];
    }

    generateRandomRoute() {
        const airports = [
            { code: 'EZE', name: 'Buenos Aires' },
            { code: 'MIA', name: 'Miami' },
            { code: 'COR', name: 'Córdoba' },
            { code: 'SCL', name: 'Santiago' },
            { code: 'LIM', name: 'Lima' },
            { code: 'BOG', name: 'Bogotá' },
            { code: 'GRU', name: 'São Paulo' },
            { code: 'MEX', name: 'México City' }
        ];
        
        const from = airports[Math.floor(Math.random() * airports.length)];
        let to = airports[Math.floor(Math.random() * airports.length)];
        
        // Ensure different airports
        while (to.code === from.code) {
            to = airports[Math.floor(Math.random() * airports.length)];
        }
        
        return {
            from: from.code,
            to: to.code,
            phase: 'TAXI',
            estimatedDuration: Math.floor(Math.random() * 8) + 2 // 2-10 hours
        };
    }

    start() {
        if (this.isRunning) {
            logger.warn('IoT Simulator is already running');
            return;
        }

        logger.info('🚀 Starting IoT Simulator...');
        this.isRunning = true;
        this.stats.startTime = new Date();

        // Main data generation job - every simulation interval (default 5 seconds)
        const mainJob = schedule.scheduleJob(`*/${this.simulationInterval/1000} * * * * *`, () => {
            this.aircraft.forEach(async (aircraft) => {
                try {
                    const data = this.generateFullAircraftData(aircraft);
                    await this.sendDataToAPI(data);
                } catch (error) {
                    logger.error(`Error generating data for ${aircraft.registration}:`, error);
                }
            });
        });

        // Flight phase simulation - every 30 seconds
        const phaseJob = schedule.scheduleJob('*/30 * * * * *', () => {
            this.aircraft.forEach(aircraft => {
                if (aircraft.status === 'INFLIGHT') {
                    this.simulateFlightPhase(aircraft);
                }
            });
        });

        // Status changes - every 2 minutes
        const statusJob = schedule.scheduleJob('*/2 * * * *', () => {
            this.simulateStatusChanges();
        });

        // Statistics logging - every 5 minutes
        const statsJob = schedule.scheduleJob('*/5 * * * *', () => {
            this.logStatistics();
        });

        this.jobs = [mainJob, phaseJob, statusJob, statsJob];

        logger.info('✅ IoT Simulator started successfully');
        logger.info(`📊 Simulating ${this.aircraft.size} aircraft with ${this.simulationInterval/1000}s intervals`);
        this.emit('started');

        // Initial data burst
        setTimeout(() => {
            this.aircraft.forEach(async (aircraft) => {
                try {
                    const data = this.generateFullAircraftData(aircraft);
                    await this.sendDataToAPI(data);
                } catch (error) {
                    logger.error(`Error in initial data burst for ${aircraft.registration}:`, error);
                }
            });
        }, 2000);
    }

    stop() {
        if (!this.isRunning) {
            logger.warn('IoT Simulator is not running');
            return;
        }

        logger.info('🛑 Stopping IoT Simulator...');
        
        this.jobs.forEach(job => {
            if (job) {
                job.cancel();
            }
        });
        
        this.jobs = [];
        this.isRunning = false;
        
        logger.info('✅ IoT Simulator stopped');
        this.emit('stopped');
    }

    logStatistics() {
        const uptime = this.stats.startTime ? Date.now() - this.stats.startTime.getTime() : 0;
        const uptimeMinutes = Math.floor(uptime / 60000);
        const successRate = this.stats.totalDataPoints > 0 ? 
            (this.stats.successfulTransmissions / this.stats.totalDataPoints * 100).toFixed(2) : 0;

        logger.info('📊 IoT Simulator Statistics:', {
            uptime: `${uptimeMinutes} minutes`,
            totalDataPoints: this.stats.totalDataPoints,
            successfulTransmissions: this.stats.successfulTransmissions,
            failedTransmissions: this.stats.failedTransmissions,
            successRate: `${successRate}%`,
            alertsGenerated: this.stats.alertsGenerated,
            aircraftCount: this.aircraft.size
        });
    }

    getStatus() {
        const uptime = this.stats.startTime ? Date.now() - this.stats.startTime.getTime() : 0;
        
        return {
            running: this.isRunning,
            uptime: uptime,
            aircraftCount: this.aircraft.size,
            statistics: this.stats,
            aircraft: Array.from(this.aircraft.values()).map(a => ({
                registration: a.registration,
                type: a.type,
                status: a.status,
                route: a.currentRoute,
                flightHours: a.totalFlightHours,
                cycles: a.totalCycles,
                lastMaintenance: a.lastMaintenance
            })),
            lastGenerated: new Date().toISOString()
        };
    }

    // Add aircraft dynamically
    addAircraft(aircraftData) {
        if (this.aircraft.has(aircraftData.registration)) {
            throw new Error(`Aircraft ${aircraftData.registration} already exists`);
        }

        const aircraft = {
            id: uuidv4(),
            ...aircraftData,
            sensors: this.createSensorSet(),
            totalFlightHours: aircraftData.totalFlightHours || 0,
            totalCycles: aircraftData.totalCycles || 0,
            lastMaintenance: new Date(aircraftData.lastMaintenance || Date.now())
        };

        this.aircraft.set(aircraft.registration, aircraft);
        logger.info(`✅ Added aircraft: ${aircraft.registration}`);
        this.emit('aircraftAdded', aircraft);
        
        return aircraft;
    }

    // Remove aircraft
    removeAircraft(registration) {
        if (!this.aircraft.has(registration)) {
            throw new Error(`Aircraft ${registration} not found`);
        }

        this.aircraft.delete(registration);
        logger.info(`✅ Removed aircraft: ${registration}`);
        this.emit('aircraftRemoved', { registration });
    }

    // Update aircraft status manually
    updateAircraftStatus(registration, status, route = null) {
        const aircraft = this.aircraft.get(registration);
        if (!aircraft) {
            throw new Error(`Aircraft ${registration} not found`);
        }

        const oldStatus = aircraft.status;
        aircraft.status = status;
        aircraft.currentRoute = route;

        logger.info(`✅ Updated aircraft ${registration}: ${oldStatus} -> ${status}`);
        this.emit('statusChanged', { 
            aircraftId: registration, 
            oldStatus: oldStatus, 
            newStatus: status,
            route: route
        });
    }

    // Get specific aircraft data
    getAircraftData(registration) {
        const aircraft = this.aircraft.get(registration);
        if (!aircraft) {
            throw new Error(`Aircraft ${registration} not found`);
        }

        return this.generateFullAircraftData(aircraft);
    }
}

// Create and export singleton instance
const simulator = new AircraftIoTSimulator();

// Event logging
simulator.on('started', () => {
    logger.info('📡 IoT Simulator: Generating realistic sensor data');
});

simulator.on('stopped', () => {
    logger.info('📡 IoT Simulator: Data generation stopped');
});

simulator.on('dataSent', (event) => {
    logger.debug(`📊 IoT Data sent: ${event.aircraftId} (Health: ${event.data.metrics.overallHealth}%)`);
});

simulator.on('dataError', (event) => {
    logger.error(`❌ IoT Data error: ${event.aircraftId} - ${event.error}`);
});

simulator.on('phaseChanged', (event) => {
    logger.info(`✈️ Flight phase: ${event.aircraftId} -> ${event.phase}`);
});

simulator.on('statusChanged', (event) => {
    logger.info(`📡 Status change: ${event.aircraftId} (${event.oldStatus} -> ${event.newStatus})`);
});

simulator.on('aircraftAdded', (aircraft) => {
    logger.info(`➕ Aircraft added: ${aircraft.registration} (${aircraft.type})`);
});

simulator.on('aircraftRemoved', (event) => {
    logger.info(`➖ Aircraft removed: ${event.registration}`);
});

// Auto-start if running as main module
if (require.main === module) {
    logger.info('🚀 Starting IoT Simulator as main module...');
    simulator.start();
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        logger.info('\n🛑 Received SIGINT, stopping IoT Simulator...');
        simulator.stop();
        process.exit(0);
    });
    
    process.on('SIGTERM', () => {
        logger.info('\n🛑 Received SIGTERM, stopping IoT Simulator...');
        simulator.stop();
        process.exit(0);
    });
}

module.exports = simulator;
