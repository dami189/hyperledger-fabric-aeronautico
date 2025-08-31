'use strict';

const { Contract } = require('fabric-contract-api');

class AircraftRegistryContract extends Contract {

    async initLedger(ctx) {
        console.info('============= START : Initialize Ledger ===========');
        
        // Datos iniciales de ejemplo
        const aircraft = [
            {
                registration: 'LV-ABC',
                aircraftType: 'B777F',
                manufacturer: 'Boeing',
                serialNumber: 'B777F-001-2024',
                owner: 'Aerolíneas Argentinas Cargo',
                operator: 'AAC',
                status: 'OPERATIONAL',
                totalFlightHours: 3847,
                totalCycles: 2156,
                lastMaintenance: '2024-12-01T10:00:00Z',
                nextMaintenance: '2025-03-15T10:00:00Z',
                registrationDate: '2024-01-15T09:00:00Z',
                lastUpdate: '2025-01-07T15:30:00Z',
                compliance: 'COMPLIANT',
                currentLocation: 'EZE',
                savingsYTD: 675000,
                currentROI: 287.5,
                projectedAnnualSavings: 830000
            },
            {
                registration: 'LV-DEF',
                aircraftType: 'B747-8F',
                manufacturer: 'Boeing',
                serialNumber: 'B747-8F-002-2024',
                owner: 'Aerolíneas Argentinas Cargo',
                operator: 'AAC',
                status: 'MAINTENANCE',
                totalFlightHours: 5234,
                totalCycles: 2987,
                lastMaintenance: '2025-01-05T08:00:00Z',
                nextMaintenance: '2025-04-05T08:00:00Z',
                registrationDate: '2023-08-20T14:30:00Z',
                lastUpdate: '2025-01-07T15:30:00Z',
                compliance: 'COMPLIANT',
                currentLocation: 'COR',
                savingsYTD: 745000,
                currentROI: 315.2,
                projectedAnnualSavings: 830000
            },
            {
                registration: 'LV-GHI',
                aircraftType: 'A330F',
                manufacturer: 'Airbus',
                serialNumber: 'A330F-003-2024',
                owner: 'Aerolíneas Argentinas Cargo',
                operator: 'AAC',
                status: 'INFLIGHT',
                totalFlightHours: 2156,
                totalCycles: 1234,
                lastMaintenance: '2024-11-20T12:00:00Z',
                nextMaintenance: '2025-02-20T12:00:00Z',
                registrationDate: '2024-05-10T11:15:00Z',
                lastUpdate: '2025-01-07T15:30:00Z',
                compliance: 'COMPLIANT',
                currentLocation: 'AIRBORNE',
                savingsYTD: 523000,
                currentROI: 245.8,
                projectedAnnualSavings: 830000
            }
        ];

        for (let i = 0; i < aircraft.length; i++) {
            aircraft[i].docType = 'aircraft';
            await ctx.stub.putState(aircraft[i].registration, Buffer.from(JSON.stringify(aircraft[i])));
            console.info('Added <--> ', aircraft[i]);
        }

        console.info('============= END : Initialize Ledger ===========');
    }

    // Registrar nueva aeronave
    async registerAircraft(ctx, registration, aircraftType, manufacturer, serialNumber, owner, operator) {
        console.info('============= START : Register Aircraft ===========');

        // Validar parámetros
        if (!registration || !aircraftType || !manufacturer || !serialNumber || !owner || !operator) {
            throw new Error('Faltan parámetros requeridos para el registro de aeronave');
        }

        // Verificar que no exista
        const aircraftAsBytes = await ctx.stub.getState(registration);
        if (aircraftAsBytes && aircraftAsBytes.length > 0) {
            throw new Error(`La aeronave ${registration} ya existe`);
        }

        // Crear objeto aeronave
        const aircraft = {
            docType: 'aircraft',
            registration: registration,
            aircraftType: aircraftType,
            manufacturer: manufacturer,
            serialNumber: serialNumber,
            owner: owner,
            operator: operator,
            status: 'REGISTERED',
            totalFlightHours: 0,
            totalCycles: 0,
            lastMaintenance: null,
            nextMaintenance: null,
            registrationDate: new Date().toISOString(),
            lastUpdate: new Date().toISOString(),
            compliance: 'PENDING_VERIFICATION',
            currentLocation: 'HANGAR',
            savingsYTD: 0,
            currentROI: 0,
            projectedAnnualSavings: 830000
        };

        // Guardar en blockchain
        await ctx.stub.putState(registration, Buffer.from(JSON.stringify(aircraft)));

        // Emitir evento
        const eventPayload = {
            type: 'AIRCRAFT_REGISTERED',
            registration: registration,
            aircraftType: aircraftType,
            timestamp: aircraft.registrationDate
        };
        await ctx.stub.setEvent('AircraftRegistered', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Register Aircraft ===========');
        return JSON.stringify(aircraft);
    }

    // Obtener aeronave por matrícula
    async getAircraft(ctx, registration) {
        const aircraftAsBytes = await ctx.stub.getState(registration);
        if (!aircraftAsBytes || aircraftAsBytes.length === 0) {
            throw new Error(`La aeronave ${registration} no existe`);
        }
        return aircraftAsBytes.toString();
    }

    // Obtener todas las aeronaves registradas
    async getRegisteredAircraft(ctx) {
        const startKey = '';
        const endKey = '';
        const allResults = [];

        const iterator = await ctx.stub.getStateByRange(startKey, endKey);
        let result = await iterator.next();

        while (!result.done) {
            const strValue = Buffer.from(result.value.value).toString('utf8');
            let record;
            try {
                record = JSON.parse(strValue);
            } catch (err) {
                console.log(err);
                record = strValue;
            }
            
            // Solo incluir documentos de tipo aircraft
            if (record.docType === 'aircraft') {
                allResults.push(record);
            }
            
            result = await iterator.next();
        }

        return JSON.stringify(allResults);
    }

    // Actualizar estado de aeronave
    async updateAircraftStatus(ctx, registration, status, reason, location) {
        console.info('============= START : Update Aircraft Status ===========');

        const aircraftAsBytes = await ctx.stub.getState(registration);
        if (!aircraftAsBytes || aircraftAsBytes.length === 0) {
            throw new Error(`La aeronave ${registration} no existe`);
        }

        const aircraft = JSON.parse(aircraftAsBytes.toString());
        
        // Validar estados válidos
        const validStatuses = ['OPERATIONAL', 'MAINTENANCE', 'GROUNDED', 'INFLIGHT', 'REGISTERED'];
        if (!validStatuses.includes(status)) {
            throw new Error(`Estado inválido: ${status}. Estados válidos: ${validStatuses.join(', ')}`);
        }

        // Actualizar campos
        const previousStatus = aircraft.status;
        aircraft.status = status;
        aircraft.lastUpdate = new Date().toISOString();
        
        if (reason) {
            aircraft.statusReason = reason;
        }
        
        if (location) {
            aircraft.currentLocation = location;
        }

        // Lógica específica por estado
        switch (status) {
            case 'MAINTENANCE':
                aircraft.lastMaintenance = new Date().toISOString();
                break;
            case 'OPERATIONAL':
                if (previousStatus === 'MAINTENANCE') {
                    // Calcular próximo mantenimiento (ejemplo: 90 días)
                    const nextMaintenanceDate = new Date();
                    nextMaintenanceDate.setDate(nextMaintenanceDate.getDate() + 90);
                    aircraft.nextMaintenance = nextMaintenanceDate.toISOString();
                    aircraft.compliance = 'COMPLIANT';
                }
                break;
            case 'INFLIGHT':
                aircraft.currentLocation = 'AIRBORNE';
                break;
        }

        // Guardar cambios
        await ctx.stub.putState(registration, Buffer.from(JSON.stringify(aircraft)));

        // Emitir evento
        const eventPayload = {
            type: 'AIRCRAFT_STATUS_UPDATED',
            registration: registration,
            previousStatus: previousStatus,
            newStatus: status,
            reason: reason || '',
            timestamp: aircraft.lastUpdate
        };
        await ctx.stub.setEvent('AircraftStatusUpdated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Update Aircraft Status ===========');
        return JSON.stringify(aircraft);
    }

    // Obtener aeronaves por estado
    async getAircraftByStatus(ctx, status) {
        const query = {
            selector: {
                docType: 'aircraft',
                status: status
            }
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return JSON.stringify(results);
    }

    // Actualizar horas de vuelo
    async updateFlightHours(ctx, registration, additionalHours, additionalCycles) {
        console.info('============= START : Update Flight Hours ===========');

        const aircraftAsBytes = await ctx.stub.getState(registration);
        if (!aircraftAsBytes || aircraftAsBytes.length === 0) {
            throw new Error(`La aeronave ${registration} no existe`);
        }

        const aircraft = JSON.parse(aircraftAsBytes.toString());
        
        // Validar que sean números positivos
        const hours = parseFloat(additionalHours);
        const cycles = parseInt(additionalCycles);
        
        if (isNaN(hours) || hours < 0) {
            throw new Error('Las horas adicionales deben ser un número positivo');
        }
        
        if (isNaN(cycles) || cycles < 0) {
            throw new Error('Los ciclos adicionales deben ser un número entero positivo');
        }

        // Actualizar horas y ciclos
        aircraft.totalFlightHours += hours;
        aircraft.totalCycles += cycles;
        aircraft.lastUpdate = new Date().toISOString();

        // Verificar si necesita mantenimiento basado en horas
        const hoursUntilMaintenance = this.calculateMaintenanceThreshold(aircraft.aircraftType) - aircraft.totalFlightHours;
        
        if (hoursUntilMaintenance <= 100) { // 100 horas de advertencia
            aircraft.maintenanceAlert = `Mantenimiento requerido en ${hoursUntilMaintenance} horas`;
        }

        // Calcular ahorros realizados basado en mantenimiento predictivo
        const savingsPerHour = 215; // $215 por hora de ahorro
        aircraft.savingsYTD += (hours * savingsPerHour * 0.23); // 23% de ahorro por mantenimiento predictivo

        // Recalcular ROI
        aircraft.currentROI = this.calculateROI(aircraft.savingsYTD, 960000); // Inversión inicial de $960K

        // Guardar cambios
        await ctx.stub.putState(registration, Buffer.from(JSON.stringify(aircraft)));

        // Emitir evento
        const eventPayload = {
            type: 'FLIGHT_HOURS_UPDATED',
            registration: registration,
            hoursAdded: hours,
            cyclesAdded: cycles,
            totalHours: aircraft.totalFlightHours,
            totalCycles: aircraft.totalCycles,
            timestamp: aircraft.lastUpdate
        };
        await ctx.stub.setEvent('FlightHoursUpdated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Update Flight Hours ===========');
        return JSON.stringify(aircraft);
    }

    // Obtener historial de aeronave
    async getAircraftHistory(ctx, registration) {
        console.info('============= START : Get Aircraft History ===========');

        const resultsIterator = await ctx.stub.getHistoryForKey(registration);
        const results = await this.getAllResults(resultsIterator, true);

        console.info('============= END : Get Aircraft History ===========');
        return JSON.stringify(results);
    }

    // Validar cumplimiento normativo
    async validateCompliance(ctx, registration) {
        const aircraftAsBytes = await ctx.stub.getState(registration);
        if (!aircraftAsBytes || aircraftAsBytes.length === 0) {
            throw new Error(`La aeronave ${registration} no existe`);
        }

        const aircraft = JSON.parse(aircraftAsBytes.toString());
        const now = new Date();
        
        let compliance = 'COMPLIANT';
        const issues = [];

        // Verificar mantenimiento
        if (aircraft.nextMaintenance) {
            const nextMaintenanceDate = new Date(aircraft.nextMaintenance);
            if (nextMaintenanceDate <= now) {
                compliance = 'NON_COMPLIANT';
                issues.push('Mantenimiento vencido');
            }
        }

        // Verificar horas máximas entre mantenimientos
        const maxHoursBeforeMaintenance = this.calculateMaintenanceThreshold(aircraft.aircraftType);
        if (aircraft.totalFlightHours >= maxHoursBeforeMaintenance) {
            compliance = 'NON_COMPLIANT';
            issues.push('Excede horas máximas de vuelo');
        }

        // Actualizar estado de cumplimiento
        aircraft.compliance = compliance;
        aircraft.complianceIssues = issues;
        aircraft.lastComplianceCheck = now.toISOString();

        await ctx.stub.putState(registration, Buffer.from(JSON.stringify(aircraft)));

        const result = {
            registration: registration,
            compliance: compliance,
            issues: issues,
            checkDate: now.toISOString()
        };

        return JSON.stringify(result);
    }

    // Funciones auxiliares
    calculateMaintenanceThreshold(aircraftType) {
        const thresholds = {
            'B777F': 6000,
            'B747-8F': 5500,
            'A330F': 5000,
            'B737F': 4000
        };
        return thresholds[aircraftType] || 5000; // Default 5000 horas
    }

    calculateROI(savingsYTD, initialInvestment) {
        if (initialInvestment === 0) return 0;
        return Math.round(((savingsYTD * 5) - initialInvestment) / initialInvestment * 100 * 10) / 10;
    }

    async getAllResults(iterator, isHistory) {
        let allResults = [];
        let res = await iterator.next();
        while (!res.done) {
            if (res.value && res.value.value.toString()) {
                let jsonRes = {};
                console.log(res.value.value.toString('utf8'));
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

    // Función para obtener métricas del sistema
    async getSystemMetrics(ctx) {
        const allAircraft = JSON.parse(await this.getRegisteredAircraft(ctx));
        
        const metrics = {
            totalAircraft: allAircraft.length,
            operational: allAircraft.filter(a => a.status === 'OPERATIONAL').length,
            maintenance: allAircraft.filter(a => a.status === 'MAINTENANCE').length,
            inflight: allAircraft.filter(a => a.status === 'INFLIGHT').length,
            grounded: allAircraft.filter(a => a.status === 'GROUNDED').length,
            compliant: allAircraft.filter(a => a.compliance === 'COMPLIANT').length,
            totalFlightHours: allAircraft.reduce((sum, a) => sum + a.totalFlightHours, 0),
            totalSavingsYTD: allAircraft.reduce((sum, a) => sum + a.savingsYTD, 0),
            averageROI: allAircraft.reduce((sum, a) => sum + a.currentROI, 0) / allAircraft.length,
            lastUpdate: new Date().toISOString()
        };

        return JSON.stringify(metrics);
    }
}

module.exports = AircraftRegistryContract;
