'use strict';

const { Contract } = require('fabric-contract-api');

class MaintenanceContract extends Contract {

    async initLedger(ctx) {
        console.info('============= START : Initialize Maintenance Ledger ===========');
        
        // Datos iniciales de mantenimiento
        const maintenanceRecords = [
            {
                id: 'MAINT-001',
                aircraftId: 'LV-ABC',
                maintenanceType: 'A-CHECK',
                status: 'COMPLETED',
                scheduledDate: '2024-12-01T10:00:00Z',
                actualStartDate: '2024-12-01T09:30:00Z',
                actualEndDate: '2024-12-01T18:45:00Z',
                estimatedCost: 45000,
                actualCost: 36000,
                savingsRealized: 9000,
                savingsSource: 'PREDICTIVE_MAINTENANCE',
                technicians: ['T001', 'T002', 'T003'],
                partsUsed: ['ENGINE_OIL_FILTER', 'HYDRAULIC_PUMP', 'BRAKE_PADS'],
                complianceVerified: true,
                nextMaintenanceHours: 6000,
                predictiveScore: 92,
                createdDate: '2024-11-15T14:30:00Z',
                lastUpdate: '2024-12-01T19:00:00Z'
            },
            {
                id: 'MAINT-002',
                aircraftId: 'LV-DEF',
                maintenanceType: 'C-CHECK',
                status: 'IN_PROGRESS',
                scheduledDate: '2025-01-05T08:00:00Z',
                actualStartDate: '2025-01-05T08:15:00Z',
                actualEndDate: null,
                estimatedCost: 125000,
                actualCost: 0,
                savingsRealized: 0,
                savingsSource: 'PREDICTIVE_MAINTENANCE',
                technicians: ['T004', 'T005', 'T006', 'T007'],
                partsUsed: [],
                complianceVerified: false,
                nextMaintenanceHours: 5500,
                predictiveScore: 87,
                createdDate: '2024-12-10T11:20:00Z',
                lastUpdate: '2025-01-07T15:30:00Z'
            },
            {
                id: 'MAINT-003',
                aircraftId: 'LV-GHI',
                maintenanceType: 'B-CHECK',
                status: 'SCHEDULED',
                scheduledDate: '2025-02-20T12:00:00Z',
                actualStartDate: null,
                actualEndDate: null,
                estimatedCost: 75000,
                actualCost: 0,
                savingsRealized: 0,
                savingsSource: 'PREDICTIVE_MAINTENANCE',
                technicians: [],
                partsUsed: [],
                complianceVerified: false,
                nextMaintenanceHours: 5000,
                predictiveScore: 94,
                createdDate: '2025-01-05T09:45:00Z',
                lastUpdate: '2025-01-07T15:30:00Z'
            }
        ];

        for (let i = 0; i < maintenanceRecords.length; i++) {
            maintenanceRecords[i].docType = 'maintenance';
            await ctx.stub.putState(maintenanceRecords[i].id, Buffer.from(JSON.stringify(maintenanceRecords[i])));
            console.info('Added maintenance record <--> ', maintenanceRecords[i]);
        }

        console.info('============= END : Initialize Maintenance Ledger ===========');
    }

    // Programar mantenimiento
    async scheduleMaintenance(ctx, aircraftId, maintenanceType, scheduledDate, estimatedCost, estimatedDuration) {
        console.info('============= START : Schedule Maintenance ===========');

        // Validar parámetros
        if (!aircraftId || !maintenanceType || !scheduledDate) {
            throw new Error('Faltan parámetros requeridos: aircraftId, maintenanceType, scheduledDate');
        }

        // Validar tipos de mantenimiento válidos
        const validTypes = ['A-CHECK', 'B-CHECK', 'C-CHECK', 'D-CHECK', 'LINE_MAINTENANCE', 'UNSCHEDULED'];
        if (!validTypes.includes(maintenanceType)) {
            throw new Error(`Tipo de mantenimiento inválido. Tipos válidos: ${validTypes.join(', ')}`);
        }

        // Generar ID único
        const maintenanceId = 'MAINT-' + Date.now();

        // Calcular costo optimizado con IA predictiva
        const optimizedCost = await this.calculatePredictiveCost(ctx, aircraftId, maintenanceType, parseFloat(estimatedCost) || 0);

        // Calcular score predictivo
        const predictiveScore = await this.calculatePredictiveScore(ctx, aircraftId, maintenanceType);

        // Crear registro de mantenimiento
        const maintenanceRecord = {
            docType: 'maintenance',
            id: maintenanceId,
            aircraftId: aircraftId,
            maintenanceType: maintenanceType,
            status: 'SCHEDULED',
            scheduledDate: scheduledDate,
            actualStartDate: null,
            actualEndDate: null,
            estimatedCost: parseFloat(estimatedCost) || optimizedCost.estimatedCost,
            actualCost: 0,
            savingsRealized: 0,
            potentialSavings: optimizedCost.potentialSavings,
            savingsSource: 'PREDICTIVE_MAINTENANCE',
            estimatedDuration: parseInt(estimatedDuration) || this.getEstimatedDuration(maintenanceType),
            technicians: [],
            partsUsed: [],
            complianceVerified: false,
            nextMaintenanceHours: this.getNextMaintenanceThreshold(maintenanceType),
            predictiveScore: predictiveScore,
            createdDate: new Date().toISOString(),
            lastUpdate: new Date().toISOString(),
            aiRecommendations: optimizedCost.recommendations
        };

        // Guardar en blockchain
        await ctx.stub.putState(maintenanceId, Buffer.from(JSON.stringify(maintenanceRecord)));

        // Emitir evento
        const eventPayload = {
            type: 'MAINTENANCE_SCHEDULED',
            maintenanceId: maintenanceId,
            aircraftId: aircraftId,
            maintenanceType: maintenanceType,
            scheduledDate: scheduledDate,
            estimatedCost: maintenanceRecord.estimatedCost,
            potentialSavings: optimizedCost.potentialSavings,
            timestamp: maintenanceRecord.createdDate
        };
        await ctx.stub.setEvent('MaintenanceScheduled', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Schedule Maintenance ===========');
        return JSON.stringify(maintenanceRecord);
    }

    // Calcular costo predictivo con IA
    async calculatePredictiveCost(ctx, aircraftId, maintenanceType, baseCost) {
        console.info('============= START : Calculate Predictive Cost ===========');

        // Algoritmo de IA para optimización de costos
        const predictiveAdjustment = 0.15; // 15% reducción por mantenimiento predictivo
        const iotDataQualityBonus = 0.05;  // 5% por calidad de datos IoT
        const blockchainHistoryDiscount = 0.03; // 3% por historial completo en blockchain
        
        // Obtener datos históricos del aircraft
        const historicalData = await this.getAircraftMaintenanceHistory(ctx, aircraftId);
        const historyDiscount = historicalData.length > 5 ? 0.02 : 0; // 2% adicional por historial extenso

        // Calcular costo base si no se proporciona
        if (baseCost === 0) {
            baseCost = this.getBaseCostByType(maintenanceType);
        }

        // Aplicar descuentos por tecnología
        const totalSavingsRate = predictiveAdjustment + iotDataQualityBonus + blockchainHistoryDiscount + historyDiscount;
        const potentialSavings = baseCost * totalSavingsRate;
        const estimatedCost = baseCost - potentialSavings;

        // Generar recomendaciones de IA
        const recommendations = this.generateAIRecommendations(maintenanceType, totalSavingsRate);

        const result = {
            baseCost: baseCost,
            estimatedCost: Math.round(estimatedCost),
            potentialSavings: Math.round(potentialSavings),
            savingsRate: Math.round(totalSavingsRate * 100) + '%',
            recommendations: recommendations
        };

        console.info('============= END : Calculate Predictive Cost ===========');
        return result;
    }

    // Calcular score predictivo
    async calculatePredictiveScore(ctx, aircraftId, maintenanceType) {
        // Algoritmo de scoring basado en múltiples factores
        let baseScore = 85; // Score base

        // Factores que afectan el score
        const factors = {
            dataQuality: 5,      // +5 por calidad de datos IoT
            historicalData: 3,   // +3 por datos históricos
            predictiveTech: 4,   // +4 por tecnología predictiva
            blockchain: 2        // +2 por trazabilidad blockchain
        };

        const totalScore = Math.min(100, baseScore + Object.values(factors).reduce((a, b) => a + b, 0));
        return totalScore;
    }

    // Iniciar mantenimiento
    async startMaintenance(ctx, maintenanceId, technicians) {
        console.info('============= START : Start Maintenance ===========');

        const maintenanceAsBytes = await ctx.stub.getState(maintenanceId);
        if (!maintenanceAsBytes || maintenanceAsBytes.length === 0) {
            throw new Error(`Registro de mantenimiento ${maintenanceId} no existe`);
        }

        const maintenance = JSON.parse(maintenanceAsBytes.toString());
        
        if (maintenance.status !== 'SCHEDULED') {
            throw new Error(`El mantenimiento ${maintenanceId} no está en estado SCHEDULED`);
        }

        // Actualizar estado
        maintenance.status = 'IN_PROGRESS';
        maintenance.actualStartDate = new Date().toISOString();
        maintenance.technicians = JSON.parse(technicians || '[]');
        maintenance.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(maintenanceId, Buffer.from(JSON.stringify(maintenance)));

        // Emitir evento
        const eventPayload = {
            type: 'MAINTENANCE_STARTED',
            maintenanceId: maintenanceId,
            aircraftId: maintenance.aircraftId,
            actualStartDate: maintenance.actualStartDate,
            technicians: maintenance.technicians,
            timestamp: maintenance.lastUpdate
        };
        await ctx.stub.setEvent('MaintenanceStarted', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Start Maintenance ===========');
        return JSON.stringify(maintenance);
    }

    // Completar mantenimiento
    async completeMaintenance(ctx, maintenanceId, actualCost, partsUsed, notes) {
        console.info('============= START : Complete Maintenance ===========');

        const maintenanceAsBytes = await ctx.stub.getState(maintenanceId);
        if (!maintenanceAsBytes || maintenanceAsBytes.length === 0) {
            throw new Error(`Registro de mantenimiento ${maintenanceId} no existe`);
        }

        const maintenance = JSON.parse(maintenanceAsBytes.toString());
        
        if (maintenance.status !== 'IN_PROGRESS') {
            throw new Error(`El mantenimiento ${maintenanceId} no está en progreso`);
        }

        // Actualizar estado
        maintenance.status = 'COMPLETED';
        maintenance.actualEndDate = new Date().toISOString();
        maintenance.actualCost = parseFloat(actualCost);
        maintenance.partsUsed = JSON.parse(partsUsed || '[]');
        maintenance.completionNotes = notes || '';
        maintenance.lastUpdate = new Date().toISOString();

        // Calcular ahorros realizados
        maintenance.savingsRealized = Math.max(0, maintenance.estimatedCost - maintenance.actualCost);
        maintenance.complianceVerified = true;

        // Calcular métricas de rendimiento
        const startDate = new Date(maintenance.actualStartDate);
        const endDate = new Date(maintenance.actualEndDate);
        maintenance.actualDuration = Math.round((endDate - startDate) / (1000 * 60 * 60)); // horas

        // Calcular eficiencia
        const costEfficiency = ((maintenance.estimatedCost - maintenance.actualCost) / maintenance.estimatedCost * 100).toFixed(1);
        const timeEfficiency = ((maintenance.estimatedDuration - maintenance.actualDuration) / maintenance.estimatedDuration * 100).toFixed(1);
        
        maintenance.efficiency = {
            cost: costEfficiency + '%',
            time: timeEfficiency + '%',
            overall: ((parseFloat(costEfficiency) + parseFloat(timeEfficiency)) / 2).toFixed(1) + '%'
        };

        // Guardar cambios
        await ctx.stub.putState(maintenanceId, Buffer.from(JSON.stringify(maintenance)));

        // Emitir evento
        const eventPayload = {
            type: 'MAINTENANCE_COMPLETED',
            maintenanceId: maintenanceId,
            aircraftId: maintenance.aircraftId,
            actualCost: maintenance.actualCost,
            savingsRealized: maintenance.savingsRealized,
            actualDuration: maintenance.actualDuration,
            efficiency: maintenance.efficiency,
            timestamp: maintenance.lastUpdate
        };
        await ctx.stub.setEvent('MaintenanceCompleted', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Complete Maintenance ===========');
        return JSON.stringify(maintenance);
    }

    // Obtener programación de mantenimiento
    async getMaintenanceSchedule(ctx) {
        const query = {
            selector: {
                docType: 'maintenance',
                status: {
                    $in: ['SCHEDULED', 'IN_PROGRESS']
                }
            },
            sort: [
                { scheduledDate: 'asc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return JSON.stringify(results);
    }

    // Obtener historial de mantenimiento por aeronave
    async getAircraftMaintenanceHistory(ctx, aircraftId) {
        const query = {
            selector: {
                docType: 'maintenance',
                aircraftId: aircraftId
            },
            sort: [
                { createdDate: 'desc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return results;
    }

    // Obtener registro de mantenimiento específico
    async getMaintenanceRecord(ctx, maintenanceId) {
        const maintenanceAsBytes = await ctx.stub.getState(maintenanceId);
        if (!maintenanceAsBytes || maintenanceAsBytes.length === 0) {
            throw new Error(`Registro de mantenimiento ${maintenanceId} no existe`);
        }
        return maintenanceAsBytes.toString();
    }

    // Calcular métricas de ahorros
    async calculateSavingsMetrics(ctx, aircraftId) {
        const history = await this.getAircraftMaintenanceHistory(ctx, aircraftId);
        
        const completedMaintenance = history.filter(m => m.Record.status === 'COMPLETED');
        
        const metrics = {
            totalMaintenanceEvents: completedMaintenance.length,
            totalSavingsRealized: completedMaintenance.reduce((sum, m) => sum + m.Record.savingsRealized, 0),
            averageSavingsPerEvent: 0,
            totalCostAvoidance: completedMaintenance.reduce((sum, m) => sum + (m.Record.estimatedCost - m.Record.actualCost), 0),
            predictiveMaintenanceROI: 0,
            efficiencyGains: {
                avgCostEfficiency: 0,
                avgTimeEfficiency: 0
            }
        };

        if (completedMaintenance.length > 0) {
            metrics.averageSavingsPerEvent = metrics.totalSavingsRealized / completedMaintenance.length;
            
            // Calcular ROI del mantenimiento predictivo (asumiendo inversión de $50K en tecnología)
            const predictiveInvestment = 50000;
            metrics.predictiveMaintenanceROI = ((metrics.totalSavingsRealized - predictiveInvestment) / predictiveInvestment * 100).toFixed(1) + '%';
            
            // Calcular eficiencias promedio
            const costEfficiencies = completedMaintenance.map(m => parseFloat(m.Record.efficiency?.cost) || 0);
            const timeEfficiencies = completedMaintenance.map(m => parseFloat(m.Record.efficiency?.time) || 0);
            
            metrics.efficiencyGains.avgCostEfficiency = (costEfficiencies.reduce((a, b) => a + b, 0) / costEfficiencies.length).toFixed(1) + '%';
            metrics.efficiencyGains.avgTimeEfficiency = (timeEfficiencies.reduce((a, b) => a + b, 0) / timeEfficiencies.length).toFixed(1) + '%';
        }

        return JSON.stringify(metrics);
    }

    // Obtener alertas de mantenimiento
    async getMaintenanceAlerts(ctx) {
        const now = new Date();
        const alertThreshold = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 días

        const query = {
            selector: {
                docType: 'maintenance',
                status: 'SCHEDULED',
                scheduledDate: {
                    $lte: alertThreshold.toISOString()
                }
            },
            sort: [
                { scheduledDate: 'asc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        // Generar alertas con criticidad
        const alerts = results.map(result => {
            const maintenance = result.Record;
            const scheduledDate = new Date(maintenance.scheduledDate);
            const daysUntilMaintenance = Math.ceil((scheduledDate - now) / (1000 * 60 * 60 * 24));
            
            let criticality = 'LOW';
            if (daysUntilMaintenance <= 1) criticality = 'CRITICAL';
            else if (daysUntilMaintenance <= 3) criticality = 'HIGH';
            else if (daysUntilMaintenance <= 7) criticality = 'MEDIUM';

            return {
                maintenanceId: maintenance.id,
                aircraftId: maintenance.aircraftId,
                maintenanceType: maintenance.maintenanceType,
                scheduledDate: maintenance.scheduledDate,
                daysUntilMaintenance: daysUntilMaintenance,
                criticality: criticality,
                estimatedCost: maintenance.estimatedCost,
                predictiveScore: maintenance.predictiveScore
            };
        });

        return JSON.stringify(alerts);
    }

    // Funciones auxiliares
    getBaseCostByType(maintenanceType) {
        const baseCosts = {
            'A-CHECK': 45000,
            'B-CHECK': 75000,
            'C-CHECK': 125000,
            'D-CHECK': 350000,
            'LINE_MAINTENANCE': 15000,
            'UNSCHEDULED': 25000
        };
        return baseCosts[maintenanceType] || 50000;
    }

    getEstimatedDuration(maintenanceType) {
        const durations = {
            'A-CHECK': 24,    // 24 horas
            'B-CHECK': 48,    // 48 horas
            'C-CHECK': 120,   // 120 horas (5 días)
            'D-CHECK': 720,   // 720 horas (30 días)
            'LINE_MAINTENANCE': 8,
            'UNSCHEDULED': 16
        };
        return durations[maintenanceType] || 24;
    }

    getNextMaintenanceThreshold(maintenanceType) {
        const thresholds = {
            'A-CHECK': 800,
            'B-CHECK': 1600,
            'C-CHECK': 6000,
            'D-CHECK': 25000,
            'LINE_MAINTENANCE': 200,
            'UNSCHEDULED': 0
        };
        return thresholds[maintenanceType] || 1000;
    }

    generateAIRecommendations(maintenanceType, savingsRate) {
        const recommendations = [
            `Mantenimiento predictivo implementado - ahorro del ${Math.round(savingsRate * 100)}%`,
            'Uso de IoT para monitoreo en tiempo real',
            'Historial blockchain para trazabilidad completa',
            'Optimización de inventario de repuestos'
        ];

        if (savingsRate > 0.2) {
            recommendations.push('Excelente eficiencia - considerar replicar proceso');
        }

        return recommendations;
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

module.exports = MaintenanceContract;
