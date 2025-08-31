'use strict';

const { Contract } = require('fabric-contract-api');

class FlightTrackerContract extends Contract {

    async initLedger(ctx) {
        console.info('============= START : Initialize Flight Tracker Ledger ===========');
        
        // Datos iniciales de vuelos
        const flights = [
            {
                id: 'FLT-001',
                flightNumber: 'AR8901',
                aircraftId: 'LV-ABC',
                route: {
                    departureAirport: 'EZE',
                    arrivalAirport: 'MIA',
                    distance: 4420, // nautical miles
                    plannedDuration: 540 // minutes
                },
                status: 'COMPLETED',
                scheduledDeparture: '2025-01-06T22:30:00Z',
                actualDeparture: '2025-01-06T22:45:00Z',
                scheduledArrival: '2025-01-07T07:30:00Z',
                actualArrival: '2025-01-07T07:15:00Z',
                cargo: {
                    weight: 98500, // kg
                    volume: 876,   // cubic meters
                    manifest: ['ELECTRONICS', 'AUTOMOTIVE_PARTS', 'PHARMACEUTICALS'],
                    specialHandling: ['TEMPERATURE_CONTROLLED']
                },
                crew: {
                    captain: 'C001',
                    firstOfficer: 'FO001',
                    flightEngineer: 'FE001',
                    loadmaster: 'LM001'
                },
                fuelData: {
                    plannedFuel: 28500, // kg
                    actualFuelUsed: 27800,
                    fuelEfficiency: 6.29, // kg per nautical mile
                    co2Emissions: 87654 // kg CO2
                },
                performanceMetrics: {
                    onTimePerformance: 'EARLY',
                    fuelEfficiencyRating: 'EXCELLENT',
                    cargoUtilization: 94.2, // percentage
                    costPerNauticalMile: 12.85
                },
                incidents: [],
                weatherConditions: {
                    departure: 'CLEAR',
                    enroute: 'LIGHT_TURBULENCE',
                    arrival: 'CLEAR'
                },
                createdDate: '2025-01-06T20:00:00Z',
                lastUpdate: '2025-01-07T08:00:00Z'
            },
            {
                id: 'FLT-002',
                flightNumber: 'AR8902',
                aircraftId: 'LV-GHI',
                route: {
                    departureAirport: 'COR',
                    arrivalAirport: 'SCL',
                    distance: 610,
                    plannedDuration: 120
                },
                status: 'INFLIGHT',
                scheduledDeparture: '2025-01-07T14:00:00Z',
                actualDeparture: '2025-01-07T14:05:00Z',
                scheduledArrival: '2025-01-07T16:00:00Z',
                actualArrival: null,
                cargo: {
                    weight: 45200,
                    volume: 420,
                    manifest: ['TEXTILES', 'WINE', 'AGRICULTURAL_PRODUCTS'],
                    specialHandling: []
                },
                crew: {
                    captain: 'C002',
                    firstOfficer: 'FO002',
                    flightEngineer: 'FE002',
                    loadmaster: 'LM002'
                },
                fuelData: {
                    plannedFuel: 8500,
                    actualFuelUsed: 0,
                    fuelEfficiency: 0,
                    co2Emissions: 0
                },
                performanceMetrics: {
                    onTimePerformance: 'ON_TIME',
                    fuelEfficiencyRating: 'PENDING',
                    cargoUtilization: 86.8,
                    costPerNauticalMile: 0
                },
                incidents: [],
                weatherConditions: {
                    departure: 'CLEAR',
                    enroute: 'CLEAR',
                    arrival: 'CLEAR'
                },
                currentPosition: {
                    latitude: -32.8908,
                    longitude: -68.8272,
                    altitude: 37000,
                    speed: 485,
                    heading: 270,
                    estimatedTimeToDestination: 45
                },
                createdDate: '2025-01-07T12:30:00Z',
                lastUpdate: '2025-01-07T15:30:00Z'
            },
            {
                id: 'FLT-003',
                flightNumber: 'AR8903',
                aircraftId: 'LV-DEF',
                route: {
                    departureAirport: 'EZE',
                    arrivalAirport: 'MAD',
                    distance: 6210,
                    plannedDuration: 780
                },
                status: 'SCHEDULED',
                scheduledDeparture: '2025-01-08T01:30:00Z',
                actualDeparture: null,
                scheduledArrival: '2025-01-08T14:30:00Z',
                actualArrival: null,
                cargo: {
                    weight: 125000,
                    volume: 1200,
                    manifest: ['BEEF', 'WINE', 'LITHIUM', 'AUTOMOTIVE_PARTS'],
                    specialHandling: ['REFRIGERATED', 'HAZMAT']
                },
                crew: {
                    captain: 'C003',
                    firstOfficer: 'FO003',
                    flightEngineer: 'FE003',
                    loadmaster: 'LM003'
                },
                fuelData: {
                    plannedFuel: 42000,
                    actualFuelUsed: 0,
                    fuelEfficiency: 0,
                    co2Emissions: 0
                },
                performanceMetrics: {
                    onTimePerformance: 'PENDING',
                    fuelEfficiencyRating: 'PENDING',
                    cargoUtilization: 89.3,
                    costPerNauticalMile: 0
                },
                incidents: [],
                weatherConditions: {
                    departure: 'CLEAR',
                    enroute: 'FORECAST_CLEAR',
                    arrival: 'FORECAST_CLEAR'
                },
                createdDate: '2025-01-07T10:15:00Z',
                lastUpdate: '2025-01-07T15:30:00Z'
            }
        ];

        for (let i = 0; i < flights.length; i++) {
            flights[i].docType = 'flight';
            await ctx.stub.putState(flights[i].id, Buffer.from(JSON.stringify(flights[i])));
            console.info('Added flight record <--> ', flights[i]);
        }

        console.info('============= END : Initialize Flight Tracker Ledger ===========');
    }

    // Iniciar nuevo vuelo
    async initiateFlight(ctx, flightNumber, aircraftId, departureAirport, arrivalAirport, scheduledDeparture, scheduledArrival, cargoData, crewData) {
        console.info('============= START : Initiate Flight ===========');

        // Validar parámetros
        if (!flightNumber || !aircraftId || !departureAirport || !arrivalAirport || !scheduledDeparture || !scheduledArrival) {
            throw new Error('Faltan parámetros requeridos para iniciar vuelo');
        }

        // Verificar que la aeronave no esté ya en vuelo
        const activeFlights = await this.getActiveFlightsByAircraft(ctx, aircraftId);
        if (activeFlights.length > 0) {
            throw new Error(`La aeronave ${aircraftId} ya tiene un vuelo activo`);
        }

        // Generar ID único
        const flightId = 'FLT-' + Date.now();

        // Parse cargo data
        const cargo = JSON.parse(cargoData || '{}');
        const crew = JSON.parse(crewData || '{}');

        // Calcular distancia estimada (simplificado)
        const distance = this.calculateDistance(departureAirport, arrivalAirport);
        
        // Calcular duración estimada
        const departure = new Date(scheduledDeparture);
        const arrival = new Date(scheduledArrival);
        const plannedDuration = Math.round((arrival - departure) / (1000 * 60)); // minutes

        // Calcular combustible estimado
        const estimatedFuel = this.calculateFuelRequirement(distance, cargo.weight || 0);

        // Crear registro de vuelo
        const flight = {
            docType: 'flight',
            id: flightId,
            flightNumber: flightNumber,
            aircraftId: aircraftId,
            route: {
                departureAirport: departureAirport,
                arrivalAirport: arrivalAirport,
                distance: distance,
                plannedDuration: plannedDuration
            },
            status: 'SCHEDULED',
            scheduledDeparture: scheduledDeparture,
            actualDeparture: null,
            scheduledArrival: scheduledArrival,
            actualArrival: null,
            cargo: {
                weight: cargo.weight || 0,
                volume: cargo.volume || 0,
                manifest: cargo.manifest || [],
                specialHandling: cargo.specialHandling || []
            },
            crew: crew,
            fuelData: {
                plannedFuel: estimatedFuel,
                actualFuelUsed: 0,
                fuelEfficiency: 0,
                co2Emissions: 0
            },
            performanceMetrics: {
                onTimePerformance: 'PENDING',
                fuelEfficiencyRating: 'PENDING',
                cargoUtilization: this.calculateCargoUtilization(aircraftId, cargo.weight || 0),
                costPerNauticalMile: 0
            },
            incidents: [],
            weatherConditions: {
                departure: 'PENDING',
                enroute: 'PENDING',
                arrival: 'PENDING'
            },
            createdDate: new Date().toISOString(),
            lastUpdate: new Date().toISOString()
        };

        // Guardar en blockchain
        await ctx.stub.putState(flightId, Buffer.from(JSON.stringify(flight)));

        // Emitir evento
        const eventPayload = {
            type: 'FLIGHT_INITIATED',
            flightId: flightId,
            flightNumber: flightNumber,
            aircraftId: aircraftId,
            route: flight.route,
            scheduledDeparture: scheduledDeparture,
            timestamp: flight.createdDate
        };
        await ctx.stub.setEvent('FlightInitiated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Initiate Flight ===========');
        return JSON.stringify(flight);
    }

    // Actualizar datos de vuelo en tiempo real
    async updateFlightData(ctx, flightId, positionData, sensorData, weatherData) {
        console.info('============= START : Update Flight Data ===========');

        const flightAsBytes = await ctx.stub.getState(flightId);
        if (!flightAsBytes || flightAsBytes.length === 0) {
            throw new Error(`Vuelo ${flightId} no existe`);
        }

        const flight = JSON.parse(flightAsBytes.toString());
        
        if (flight.status !== 'INFLIGHT') {
            throw new Error(`El vuelo ${flightId} no está en vuelo`);
        }

        // Actualizar posición actual
        if (positionData) {
            const position = JSON.parse(positionData);
            flight.currentPosition = {
                latitude: position.latitude,
                longitude: position.longitude,
                altitude: position.altitude,
                speed: position.speed,
                heading: position.heading,
                estimatedTimeToDestination: position.eta || this.calculateETA(position, flight.route.arrivalAirport)
            };
        }

        // Actualizar datos de sensores IoT
        if (sensorData) {
            const sensors = JSON.parse(sensorData);
            flight.iotData = {
                engineData: sensors.engine || {},
                fuelFlow: sensors.fuelFlow || 0,
                cabinPressure: sensors.cabinPressure || 0,
                outsideTemperature: sensors.outsideTemperature || 0,
                turbulence: sensors.turbulence || 'NONE',
                timestamp: new Date().toISOString()
            };

            // Actualizar consumo de combustible en tiempo real
            if (sensors.fuelFlow) {
                const currentFuelUsed = flight.fuelData.actualFuelUsed + (sensors.fuelFlow / 60); // por minuto
                flight.fuelData.actualFuelUsed = currentFuelUsed;
                
                // Calcular eficiencia de combustible
                const distanceFlown = this.calculateDistanceFlown(flight);
                if (distanceFlown > 0) {
                    flight.fuelData.fuelEfficiency = currentFuelUsed / distanceFlown;
                }
            }
        }

        // Actualizar condiciones meteorológicas
        if (weatherData) {
            const weather = JSON.parse(weatherData);
            flight.weatherConditions.enroute = weather.current || flight.weatherConditions.enroute;
            flight.weatherConditions.arrival = weather.destination || flight.weatherConditions.arrival;
        }

        flight.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(flightId, Buffer.from(JSON.stringify(flight)));

        // Emitir evento de actualización
        const eventPayload = {
            type: 'FLIGHT_DATA_UPDATED',
            flightId: flightId,
            aircraftId: flight.aircraftId,
            currentPosition: flight.currentPosition,
            iotData: flight.iotData,
            timestamp: flight.lastUpdate
        };
        await ctx.stub.setEvent('FlightDataUpdated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Update Flight Data ===========');
        return JSON.stringify(flight);
    }

    // Despegar (actualizar estado a INFLIGHT)
    async takeoff(ctx, flightId, actualDepartureTime, weatherConditions) {
        console.info('============= START : Takeoff ===========');

        const flightAsBytes = await ctx.stub.getState(flightId);
        if (!flightAsBytes || flightAsBytes.length === 0) {
            throw new Error(`Vuelo ${flightId} no existe`);
        }

        const flight = JSON.parse(flightAsBytes.toString());
        
        if (flight.status !== 'SCHEDULED') {
            throw new Error(`El vuelo ${flightId} no está programado`);
        }

        // Actualizar estado
        flight.status = 'INFLIGHT';
        flight.actualDeparture = actualDepartureTime || new Date().toISOString();
        
        // Actualizar condiciones meteorológicas de salida
        if (weatherConditions) {
            flight.weatherConditions.departure = weatherConditions;
        }

        // Calcular delay si existe
        const scheduledTime = new Date(flight.scheduledDeparture);
        const actualTime = new Date(flight.actualDeparture);
        const delayMinutes = Math.round((actualTime - scheduledTime) / (1000 * 60));
        
        flight.departureDelay = delayMinutes;
        
        if (delayMinutes <= 15) {
            flight.performanceMetrics.onTimePerformance = 'ON_TIME';
        } else if (delayMinutes <= 30) {
            flight.performanceMetrics.onTimePerformance = 'DELAYED';
        } else {
            flight.performanceMetrics.onTimePerformance = 'SIGNIFICANTLY_DELAYED';
        }

        flight.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(flightId, Buffer.from(JSON.stringify(flight)));

        // Emitir evento
        const eventPayload = {
            type: 'FLIGHT_TAKEOFF',
            flightId: flightId,
            flightNumber: flight.flightNumber,
            aircraftId: flight.aircraftId,
            actualDeparture: flight.actualDeparture,
            delayMinutes: delayMinutes,
            weatherConditions: flight.weatherConditions.departure,
            timestamp: flight.lastUpdate
        };
        await ctx.stub.setEvent('FlightTakeoff', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Takeoff ===========');
        return JSON.stringify(flight);
    }

    // Aterrizar (completar vuelo)
    async land(ctx, flightId, actualArrivalTime, finalFuelUsed, weatherConditions) {
        console.info('============= START : Land ===========');

        const flightAsBytes = await ctx.stub.getState(flightId);
        if (!flightAsBytes || flightAsBytes.length === 0) {
            throw new Error(`Vuelo ${flightId} no existe`);
        }

        const flight = JSON.parse(flightAsBytes.toString());
        
        if (flight.status !== 'INFLIGHT') {
            throw new Error(`El vuelo ${flightId} no está en vuelo`);
        }

        // Actualizar estado
        flight.status = 'COMPLETED';
        flight.actualArrival = actualArrivalTime || new Date().toISOString();
        
        // Actualizar datos finales de combustible
        if (finalFuelUsed) {
            flight.fuelData.actualFuelUsed = parseFloat(finalFuelUsed);
            flight.fuelData.fuelEfficiency = flight.fuelData.actualFuelUsed / flight.route.distance;
            
            // Calcular emisiones de CO2 (aproximación: 3.15 kg CO2 per kg fuel)
            flight.fuelData.co2Emissions = Math.round(flight.fuelData.actualFuelUsed * 3.15);
        }

        // Actualizar condiciones meteorológicas de llegada
        if (weatherConditions) {
            flight.weatherConditions.arrival = weatherConditions;
        }

        // Calcular métricas de rendimiento finales
        const scheduledArrival = new Date(flight.scheduledArrival);
        const actualArrival = new Date(flight.actualArrival);
        const arrivalDelay = Math.round((actualArrival - scheduledArrival) / (1000 * 60));
        
        flight.arrivalDelay = arrivalDelay;

        // Actualizar OTP (On-Time Performance) basado en llegada
        if (arrivalDelay <= 15) {
            flight.performanceMetrics.onTimePerformance = 'ON_TIME';
        } else if (arrivalDelay <= 30) {
            flight.performanceMetrics.onTimePerformance = 'DELAYED';
        } else {
            flight.performanceMetrics.onTimePerformance = 'SIGNIFICANTLY_DELAYED';
        }

        // Calcular eficiencia de combustible rating
        const expectedFuelEfficiency = this.getExpectedFuelEfficiency(flight.aircraftId);
        const actualEfficiency = flight.fuelData.fuelEfficiency;
        
        if (actualEfficiency <= expectedFuelEfficiency * 0.9) {
            flight.performanceMetrics.fuelEfficiencyRating = 'EXCELLENT';
        } else if (actualEfficiency <= expectedFuelEfficiency * 1.05) {
            flight.performanceMetrics.fuelEfficiencyRating = 'GOOD';
        } else if (actualEfficiency <= expectedFuelEfficiency * 1.15) {
            flight.performanceMetrics.fuelEfficiencyRating = 'AVERAGE';
        } else {
            flight.performanceMetrics.fuelEfficiencyRating = 'POOR';
        }

        // Calcular costo por milla náutica
        const totalOperatingCost = this.calculateOperatingCost(flight);
        flight.performanceMetrics.costPerNauticalMile = totalOperatingCost / flight.route.distance;

        // Calcular duración real del vuelo
        const departureTime = new Date(flight.actualDeparture);
        const realFlightDuration = Math.round((actualArrival - departureTime) / (1000 * 60));
        flight.actualDuration = realFlightDuration;

        flight.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(flightId, Buffer.from(JSON.stringify(flight)));

        // Emitir evento
        const eventPayload = {
            type: 'FLIGHT_COMPLETED',
            flightId: flightId,
            flightNumber: flight.flightNumber,
            aircraftId: flight.aircraftId,
            actualArrival: flight.actualArrival,
            arrivalDelay: arrivalDelay,
            fuelUsed: flight.fuelData.actualFuelUsed,
            fuelEfficiency: flight.fuelData.fuelEfficiency,
            co2Emissions: flight.fuelData.co2Emissions,
            onTimePerformance: flight.performanceMetrics.onTimePerformance,
            timestamp: flight.lastUpdate
        };
        await ctx.stub.setEvent('FlightCompleted', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Land ===========');
        return JSON.stringify(flight);
    }

    // Reportar incidente durante vuelo
    async reportIncident(ctx, flightId, incidentType, description, severity, location) {
        console.info('============= START : Report Incident ===========');

        const flightAsBytes = await ctx.stub.getState(flightId);
        if (!flightAsBytes || flightAsBytes.length === 0) {
            throw new Error(`Vuelo ${flightId} no existe`);
        }

        const flight = JSON.parse(flightAsBytes.toString());

        const incident = {
            id: 'INC-' + Date.now(),
            type: incidentType,
            description: description,
            severity: severity, // LOW, MEDIUM, HIGH, CRITICAL
            location: location,
            reportedAt: new Date().toISOString(),
            reportedBy: ctx.clientIdentity.getID()
        };

        // Agregar incidente al vuelo
        flight.incidents.push(incident);
        flight.lastUpdate = new Date().toISOString();

        // Si es crítico, cambiar estado del vuelo
        if (severity === 'CRITICAL') {
            flight.status = 'EMERGENCY';
        }

        // Guardar cambios
        await ctx.stub.putState(flightId, Buffer.from(JSON.stringify(flight)));

        // Emitir evento crítico
        const eventPayload = {
            type: 'FLIGHT_INCIDENT_REPORTED',
            flightId: flightId,
            aircraftId: flight.aircraftId,
            incident: incident,
            timestamp: incident.reportedAt
        };
        await ctx.stub.setEvent('FlightIncidentReported', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Report Incident ===========');
        return JSON.stringify(incident);
    }

    // Obtener vuelos activos
    async getActiveFlights(ctx) {
        const query = {
            selector: {
                docType: 'flight',
                status: {
                    $in: ['SCHEDULED', 'INFLIGHT', 'EMERGENCY']
                }
            },
            sort: [
                { scheduledDeparture: 'asc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return JSON.stringify(results);
    }

    // Obtener vuelos por aeronave
    async getFlightsByAircraft(ctx, aircraftId) {
        const query = {
            selector: {
                docType: 'flight',
                aircraftId: aircraftId
            },
            sort: [
                { createdDate: 'desc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return JSON.stringify(results);
    }

    // Obtener vuelos activos por aeronave
    async getActiveFlightsByAircraft(ctx, aircraftId) {
        const query = {
            selector: {
                docType: 'flight',
                aircraftId: aircraftId,
                status: {
                    $in: ['SCHEDULED', 'INFLIGHT', 'EMERGENCY']
                }
            }
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return results;
    }

    // Obtener vuelo específico
    async getFlight(ctx, flightId) {
        const flightAsBytes = await ctx.stub.getState(flightId);
        if (!flightAsBytes || flightAsBytes.length === 0) {
            throw new Error(`Vuelo ${flightId} no existe`);
        }
        return flightAsBytes.toString();
    }

    // Obtener métricas de rendimiento de vuelos
    async getFlightPerformanceMetrics(ctx, aircraftId, fromDate, toDate) {
        const flights = JSON.parse(await this.getFlightsByAircraft(ctx, aircraftId));
        
        // Filtrar por fechas si se proporcionan
        let filteredFlights = flights;
        if (fromDate && toDate) {
            const from = new Date(fromDate);
            const to = new Date(toDate);
            filteredFlights = flights.filter(f => {
                const flightDate = new Date(f.Record.scheduledDeparture);
                return flightDate >= from && flightDate <= to;
            });
        }

        const completedFlights = filteredFlights.filter(f => f.Record.status === 'COMPLETED');
        
        if (completedFlights.length === 0) {
            return JSON.stringify({ message: 'No hay vuelos completados en el período especificado' });
        }

        const metrics = {
            totalFlights: completedFlights.length,
            onTimePerformance: {
                onTime: completedFlights.filter(f => f.Record.performanceMetrics.onTimePerformance === 'ON_TIME').length,
                delayed: completedFlights.filter(f => f.Record.performanceMetrics.onTimePerformance === 'DELAYED').length,
                significantlyDelayed: completedFlights.filter(f => f.Record.performanceMetrics.onTimePerformance === 'SIGNIFICANTLY_DELAYED').length
            },
            fuelEfficiency: {
                excellent: completedFlights.filter(f => f.Record.performanceMetrics.fuelEfficiencyRating === 'EXCELLENT').length,
                good: completedFlights.filter(f => f.Record.performanceMetrics.fuelEfficiencyRating === 'GOOD').length,
                average: completedFlights.filter(f => f.Record.performanceMetrics.fuelEfficiencyRating === 'AVERAGE').length,
                poor: completedFlights.filter(f => f.Record.performanceMetrics.fuelEfficiencyRating === 'POOR').length
            },
            averageCargoUtilization: completedFlights.reduce((sum, f) => sum + f.Record.performanceMetrics.cargoUtilization, 0) / completedFlights.length,
            totalDistanceFlown: completedFlights.reduce((sum, f) => sum + f.Record.route.distance, 0),
            totalFuelUsed: completedFlights.reduce((sum, f) => sum + f.Record.fuelData.actualFuelUsed, 0),
            totalCO2Emissions: completedFlights.reduce((sum, f) => sum + f.Record.fuelData.co2Emissions, 0),
            totalIncidents: completedFlights.reduce((sum, f) => sum + f.Record.incidents.length, 0),
            averageCostPerNauticalMile: completedFlights.reduce((sum, f) => sum + f.Record.performanceMetrics.costPerNauticalMile, 0) / completedFlights.length
        };

        // Calcular porcentajes
        metrics.onTimePerformanceRate = Math.round((metrics.onTimePerformance.onTime / completedFlights.length) * 100);
        metrics.fuelEfficiencyRate = Math.round(((metrics.fuelEfficiency.excellent + metrics.fuelEfficiency.good) / completedFlights.length) * 100);

        return JSON.stringify(metrics);
    }

    // Funciones auxiliares
    calculateDistance(departure, arrival) {
        // Distancias aproximadas entre aeropuertos principales (en millas náuticas)
        const distances = {
            'EZE-MIA': 4420,
            'MIA-EZE': 4420,
            'COR-SCL': 610,
            'SCL-COR': 610,
            'EZE-MAD': 6210,
            'MAD-EZE': 6210,
            'EZE-JFK': 5290,
            'JFK-EZE': 5290
        };
        
        const key = `${departure}-${arrival}`;
        return distances[key] || 1000; // Default 1000 nm
    }

    calculateFuelRequirement(distance, cargoWeight) {
        // Cálculo simplificado: base + distancia + peso
        const baseFuel = 5000; // kg base
        const fuelPerNM = 6.5;  // kg por milla náutica
        const fuelPerKgCargo = 0.02; // kg combustible por kg de carga
        
        return Math.round(baseFuel + (distance * fuelPerNM) + (cargoWeight * fuelPerKgCargo));
    }

    calculateCargoUtilization(aircraftId, cargoWeight) {
        // Capacidades máximas por tipo de aeronave
        const maxCapacities = {
            'LV-ABC': 104000, // B777F
            'LV-DEF': 140000, // B747-8F
            'LV-GHI': 70000   // A330F
        };
        
        const maxCapacity = maxCapacities[aircraftId] || 100000;
        return Math.round((cargoWeight / maxCapacity) * 100 * 10) / 10;
    }

    calculateDistanceFlown(flight) {
        // Simplificado: si está en vuelo, estimar basado en tiempo transcurrido
        if (!flight.currentPosition || !flight.actualDeparture) return 0;
        
        const departureTime = new Date(flight.actualDeparture);
        const now = new Date();
        const flightTimeHours = (now - departureTime) / (1000 * 60 * 60);
        
        return Math.round(flightTimeHours * (flight.currentPosition.speed || 485) / 1.15); // convertir kts a nm/h
    }

    calculateETA(position, arrivalAirport) {
        // Cálculo simplificado de ETA basado en velocidad y distancia estimada
        const estimatedDistanceRemaining = 500; // simplificado
        const groundSpeed = position.speed || 485;
        
        return Math.round(estimatedDistanceRemaining / groundSpeed * 60); // minutos
    }

    getExpectedFuelEfficiency(aircraftId) {
        // Eficiencia esperada por tipo de aeronave (kg/nm)
        const expectedEfficiencies = {
            'LV-ABC': 6.5,  // B777F
            'LV-DEF': 8.2,  // B747-8F
            'LV-GHI': 5.8   // A330F
        };
        
        return expectedEfficiencies[aircraftId] || 7.0;
    }

    calculateOperatingCost(flight) {
        // Cálculo simplificado de costo operativo
        const fuelCostPerKg = 0.85; // USD por kg
        const crewCost = 2500; // USD por vuelo
        const maintenanceCostPerNM = 8.5; // USD por milla náutica
        const airportFees = 1200; // USD
        
        const fuelCost = flight.fuelData.actualFuelUsed * fuelCostPerKg;
        const maintenanceCost = flight.route.distance * maintenanceCostPerNM;
        
        return fuelCost + crewCost + maintenanceCost + airportFees;
    }

    async getAllResults(iterator, isHistory) {
        let allResults = [];
        let res = await iterator.next();
        while (!res.done) {
            if (res.value && res.value.value.toString()) {
                let jsonRes = {};
                if (isHistory && isHistory === true) {
                    jsonRes.TxId = res.value.tx_id;
                    jsonRes.Timestamp = res.value.timestamp;
                    try {
                        jsonRes.Value = JSON.parse(res.value.value.toString('utf8'));
                    } catch (err) {
                        console.log(err);
                        jsonRes.Value = res.value.value.toString('utf8');
                    }
                } else {
                    jsonRes.Key = res.value.key;
                    try {
                        jsonRes.Record = JSON.parse(res.value.value.toString('utf8'));
                    } catch (err) {
                        console.log(err);
                        jsonRes.Record = res.value.value.toString('utf8');
                    }
                }
                allResults.push(jsonRes);
            }
            res = await iterator.next();
        }
        iterator.close();
        return allResults;
    }
}

module.exports = FlightTrackerContract;
