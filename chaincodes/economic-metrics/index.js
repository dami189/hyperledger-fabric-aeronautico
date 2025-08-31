'use strict';

const { Contract } = require('fabric-contract-api');

class EconomicMetricsContract extends Contract {

    async initLedger(ctx) {
        console.info('============= START : Initialize Economic Metrics Ledger ===========');
        
        // Datos iniciales de métricas económicas
        const economicRecords = [
            {
                id: 'ECO-001',
                aircraftId: 'LV-ABC',
                recordType: 'SAVINGS_RECORD',
                period: {
                    start: '2024-01-01T00:00:00Z',
                    end: '2024-12-31T23:59:59Z',
                    type: 'ANNUAL'
                },
                initialInvestment: 960000, // USD
                savingsData: {
                    maintenanceSavings: 275000,
                    fuelSavings: 185000,
                    operationalSavings: 125000,
                    complianceSavings: 90000,
                    totalSavings: 675000
                },
                costData: {
                    maintenanceCosts: 385000,
                    fuelCosts: 820000,
                    operationalCosts: 240000,
                    complianceCosts: 45000,
                    totalCosts: 1490000
                },
                roi: {
                    currentROI: 287.5, // porcentaje
                    projectedROI5Year: 315.0,
                    paybackPeriod: 15.2, // meses
                    npv: 2450000, // Net Present Value
                    irr: 42.8 // Internal Rate of Return
                },
                efficiency: {
                    costPerFlightHour: 387.5,
                    savingsPerFlightHour: 175.8,
                    fuelEfficiencyImprovement: 12.3, // porcentaje
                    maintenanceEfficiencyGain: 30.2
                },
                benchmarks: {
                    industryAverageCost: 450.0,
                    competitorComparison: 'OUTPERFORMING',
                    marketPosition: 'TOP_QUARTILE'
                },
                projections: {
                    year1: { savings: 830000, costs: 1520000, roi: 315.0 },
                    year2: { savings: 865000, costs: 1480000, roi: 340.5 },
                    year3: { savings: 895000, costs: 1450000, roi: 365.2 },
                    year4: { savings: 920000, costs: 1420000, roi: 388.8 },
                    year5: { savings: 945000, costs: 1390000, roi: 412.1 }
                },
                createdDate: '2024-12-31T23:59:59Z',
                lastUpdate: '2025-01-07T15:30:00Z'
            },
            {
                id: 'ECO-002',
                aircraftId: 'LV-DEF',
                recordType: 'COST_ANALYSIS',
                period: {
                    start: '2024-01-01T00:00:00Z',
                    end: '2024-12-31T23:59:59Z',
                    type: 'ANNUAL'
                },
                initialInvestment: 960000,
                savingsData: {
                    maintenanceSavings: 320000,
                    fuelSavings: 210000,
                    operationalSavings: 145000,
                    complianceSavings: 70000,
                    totalSavings: 745000
                },
                costData: {
                    maintenanceCosts: 450000,
                    fuelCosts: 890000,
                    operationalCosts: 280000,
                    complianceCosts: 35000,
                    totalCosts: 1655000
                },
                roi: {
                    currentROI: 315.2,
                    projectedROI5Year: 342.8,
                    paybackPeriod: 14.1,
                    npv: 2750000,
                    irr: 45.2
                },
                efficiency: {
                    costPerFlightHour: 316.4,
                    savingsPerFlightHour: 142.3,
                    fuelEfficiencyImprovement: 15.7,
                    maintenanceEfficiencyGain: 35.8
                },
                benchmarks: {
                    industryAverageCost: 450.0,
                    competitorComparison: 'SIGNIFICANTLY_OUTPERFORMING',
                    marketPosition: 'LEADER'
                },
                projections: {
                    year1: { savings: 830000, costs: 1600000, roi: 342.8 },
                    year2: { savings: 872000, costs: 1565000, roi: 370.5 },
                    year3: { savings: 910000, costs: 1530000, roi: 396.8 },
                    year4: { savings: 945000, costs: 1495000, roi: 421.9 },
                    year5: { savings: 980000, costs: 1460000, roi: 446.3 }
                },
                createdDate: '2024-12-31T23:59:59Z',
                lastUpdate: '2025-01-07T15:30:00Z'
            },
            {
                id: 'ECO-003',
                aircraftId: 'LV-GHI',
                recordType: 'ROI_ANALYSIS',
                period: {
                    start: '2024-05-10T00:00:00Z',
                    end: '2024-12-31T23:59:59Z',
                    type: 'PARTIAL_YEAR'
                },
                initialInvestment: 960000,
                savingsData: {
                    maintenanceSavings: 180000,
                    fuelSavings: 125000,
                    operationalSavings: 85000,
                    complianceSavings: 45000,
                    totalSavings: 435000
                },
                costData: {
                    maintenanceCosts: 285000,
                    fuelCosts: 520000,
                    operationalCosts: 165000,
                    complianceCosts: 25000,
                    totalCosts: 995000
                },
                roi: {
                    currentROI: 245.8,
                    projectedROI5Year: 295.5,
                    paybackPeriod: 16.8,
                    npv: 1850000,
                    irr: 38.9
                },
                efficiency: {
                    costPerFlightHour: 462.1,
                    savingsPerFlightHour: 201.9,
                    fuelEfficiencyImprovement: 8.9,
                    maintenanceEfficiencyGain: 25.4
                },
                benchmarks: {
                    industryAverageCost: 450.0,
                    competitorComparison: 'COMPETITIVE',
                    marketPosition: 'ABOVE_AVERAGE'
                },
                projections: {
                    year1: { savings: 720000, costs: 1350000, roi: 295.5 },
                    year2: { savings: 760000, costs: 1320000, roi: 318.7 },
                    year3: { savings: 795000, costs: 1290000, roi: 340.8 },
                    year4: { savings: 825000, costs: 1260000, roi: 361.2 },
                    year5: { savings: 850000, costs: 1230000, roi: 380.1 }
                },
                createdDate: '2024-12-31T23:59:59Z',
                lastUpdate: '2025-01-07T15:30:00Z'
            }
        ];

        for (let i = 0; i < economicRecords.length; i++) {
            economicRecords[i].docType = 'economicMetrics';
            await ctx.stub.putState(economicRecords[i].id, Buffer.from(JSON.stringify(economicRecords[i])));
            console.info('Added economic record <--> ', economicRecords[i]);
        }

        console.info('============= END : Initialize Economic Metrics Ledger ===========');
    }

    // Calcular ROI para aeronave específica
    async calculateROI(ctx, aircraftId, investmentAmount, periodStart, periodEnd) {
        console.info('============= START : Calculate ROI ===========');

        if (!aircraftId || !investmentAmount || !periodStart || !periodEnd) {
            throw new Error('Faltan parámetros requeridos: aircraftId, investmentAmount, periodStart, periodEnd');
        }

        const investment = parseFloat(investmentAmount);
        if (investment <= 0) {
            throw new Error('El monto de inversión debe ser mayor a cero');
        }

        // Obtener datos de ahorros y costos para el período
        const savingsData = await this.getSavingsForPeriod(ctx, aircraftId, periodStart, periodEnd);
        const costData = await this.getCostsForPeriod(ctx, aircraftId, periodStart, periodEnd);

        // Calcular ROI básico
        const totalSavings = savingsData.totalSavings;
        const netBenefit = totalSavings * 5; // Proyección a 5 años
        const basicROI = ((netBenefit - investment) / investment) * 100;

        // Calcular métricas financieras avanzadas
        const npv = this.calculateNPV(investment, totalSavings, 5, 0.08); // 8% tasa de descuento
        const irr = this.calculateIRR(investment, totalSavings, 5);
        const paybackPeriod = this.calculatePaybackPeriod(investment, totalSavings);

        // Generar proyecciones a 5 años
        const projections = this.generateProjections(totalSavings, costData.totalCosts, investment);

        // Crear registro ROI
        const roiRecord = {
            docType: 'economicMetrics',
            id: 'ROI-' + Date.now(),
            aircraftId: aircraftId,
            recordType: 'ROI_CALCULATION',
            period: {
                start: periodStart,
                end: periodEnd,
                type: 'CUSTOM'
            },
            initialInvestment: investment,
            savingsData: savingsData,
            costData: costData,
            roi: {
                currentROI: Math.round(basicROI * 10) / 10,
                projectedROI5Year: Math.round(projections.year5ROI * 10) / 10,
                paybackPeriod: Math.round(paybackPeriod * 10) / 10,
                npv: Math.round(npv),
                irr: Math.round(irr * 10) / 10
            },
            projections: projections.details,
            efficiency: this.calculateEfficiencyMetrics(savingsData, costData),
            benchmarks: await this.getBenchmarkComparison(ctx, basicROI),
            calculationDate: new Date().toISOString(),
            lastUpdate: new Date().toISOString()
        };

        // Guardar en blockchain
        await ctx.stub.putState(roiRecord.id, Buffer.from(JSON.stringify(roiRecord)));

        // Emitir evento
        const eventPayload = {
            type: 'ROI_CALCULATED',
            aircraftId: aircraftId,
            roiRecordId: roiRecord.id,
            currentROI: roiRecord.roi.currentROI,
            projectedROI: roiRecord.roi.projectedROI5Year,
            paybackPeriod: roiRecord.roi.paybackPeriod,
            timestamp: roiRecord.calculationDate
        };
        await ctx.stub.setEvent('ROICalculated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Calculate ROI ===========');
        return JSON.stringify(roiRecord);
    }

    // Registrar ahorros realizados
    async recordSavings(ctx, aircraftId, savingsType, amount, description, source) {
        console.info('============= START : Record Savings ===========');

        if (!aircraftId || !savingsType || !amount) {
            throw new Error('Faltan parámetros requeridos: aircraftId, savingsType, amount');
        }

        const savingsAmount = parseFloat(amount);
        if (savingsAmount <= 0) {
            throw new Error('El monto de ahorros debe ser mayor a cero');
        }

        // Validar tipos de ahorros válidos
        const validTypes = [
            'MAINTENANCE_PREDICTIVE',
            'FUEL_EFFICIENCY',
            'OPERATIONAL_OPTIMIZATION',
            'COMPLIANCE_AUTOMATION',
            'INVENTORY_OPTIMIZATION',
            'CREW_EFFICIENCY',
            'ROUTE_OPTIMIZATION',
            'TECHNOLOGY_IMPLEMENTATION'
        ];

        if (!validTypes.includes(savingsType)) {
            throw new Error(`Tipo de ahorros inválido. Válidos: ${validTypes.join(', ')}`);
        }

        // Crear registro de ahorros
        const savingsRecord = {
            docType: 'savingsRecord',
            id: 'SAV-' + Date.now(),
            aircraftId: aircraftId,
            savingsType: savingsType,
            amount: savingsAmount,
            description: description || '',
            source: source || 'BLOCKCHAIN_SYSTEM',
            recordDate: new Date().toISOString(),
            period: this.getCurrentPeriod(),
            verified: false,
            verificationDate: null,
            verifiedBy: null,
            impact: this.calculateSavingsImpact(savingsAmount, savingsType),
            createdBy: ctx.clientIdentity.getID(),
            lastUpdate: new Date().toISOString()
        };

        // Guardar en blockchain
        await ctx.stub.putState(savingsRecord.id, Buffer.from(JSON.stringify(savingsRecord)));

        // Actualizar métricas acumuladas de la aeronave
        await this.updateAccumulatedMetrics(ctx, aircraftId, savingsAmount, 'SAVINGS');

        // Emitir evento
        const eventPayload = {
            type: 'SAVINGS_RECORDED',
            aircraftId: aircraftId,
            savingsId: savingsRecord.id,
            savingsType: savingsType,
            amount: savingsAmount,
            impact: savingsRecord.impact,
            timestamp: savingsRecord.recordDate
        };
        await ctx.stub.setEvent('SavingsRecorded', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Record Savings ===========');
        return JSON.stringify(savingsRecord);
    }

    // Registrar costos
    async recordCosts(ctx, aircraftId, costType, amount, description, category) {
        console.info('============= START : Record Costs ===========');

        if (!aircraftId || !costType || !amount) {
            throw new Error('Faltan parámetros requeridos: aircraftId, costType, amount');
        }

        const costAmount = parseFloat(amount);
        if (costAmount <= 0) {
            throw new Error('El monto de costos debe ser mayor a cero');
        }

        // Validar tipos de costos válidos
        const validTypes = [
            'MAINTENANCE_SCHEDULED',
            'MAINTENANCE_UNSCHEDULED',
            'FUEL_CONSUMPTION',
            'CREW_COSTS',
            'AIRPORT_FEES',
            'INSURANCE',
            'COMPLIANCE_COSTS',
            'TECHNOLOGY_INVESTMENT',
            'TRAINING_COSTS',
            'OPERATIONAL_OVERHEAD'
        ];

        if (!validTypes.includes(costType)) {
            throw new Error(`Tipo de costo inválido. Válidos: ${validTypes.join(', ')}`);
        }

        // Crear registro de costos
        const costRecord = {
            docType: 'costRecord',
            id: 'COST-' + Date.now(),
            aircraftId: aircraftId,
            costType: costType,
            amount: costAmount,
            description: description || '',
            category: category || 'OPERATIONAL',
            recordDate: new Date().toISOString(),
            period: this.getCurrentPeriod(),
            budgetVariance: await this.calculateBudgetVariance(ctx, aircraftId, costType, costAmount),
            approved: false,
            approvalDate: null,
            approvedBy: null,
            createdBy: ctx.clientIdentity.getID(),
            lastUpdate: new Date().toISOString()
        };

        // Guardar en blockchain
        await ctx.stub.putState(costRecord.id, Buffer.from(JSON.stringify(costRecord)));

        // Actualizar métricas acumuladas de la aeronave
        await this.updateAccumulatedMetrics(ctx, aircraftId, costAmount, 'COSTS');

        // Emitir evento
        const eventPayload = {
            type: 'COSTS_RECORDED',
            aircraftId: aircraftId,
            costId: costRecord.id,
            costType: costType,
            amount: costAmount,
            category: category,
            timestamp: costRecord.recordDate
        };
        await ctx.stub.setEvent('CostsRecorded', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Record Costs ===========');
        return JSON.stringify(costRecord);
    }

    // Generar reporte económico completo
    async generateEconomicReport(ctx, aircraftId, reportType, periodStart, periodEnd) {
        console.info('============= START : Generate Economic Report ===========');

        const validReportTypes = ['ROI_ANALYSIS', 'COST_BREAKDOWN', 'SAVINGS_SUMMARY', 'FINANCIAL_PROJECTIONS', 'BENCHMARK_COMPARISON'];
        if (!validReportTypes.includes(reportType)) {
            throw new Error(`Tipo de reporte inválido. Válidos: ${validReportTypes.join(', ')}`);
        }

        let reportData = {};
        const reportId = 'ECON-REP-' + Date.now();

        switch (reportType) {
            case 'ROI_ANALYSIS':
                reportData = await this.generateROIAnalysisReport(ctx, aircraftId, periodStart, periodEnd);
                break;
            case 'COST_BREAKDOWN':
                reportData = await this.generateCostBreakdownReport(ctx, aircraftId, periodStart, periodEnd);
                break;
            case 'SAVINGS_SUMMARY':
                reportData = await this.generateSavingsSummaryReport(ctx, aircraftId, periodStart, periodEnd);
                break;
            case 'FINANCIAL_PROJECTIONS':
                reportData = await this.generateFinancialProjectionsReport(ctx, aircraftId);
                break;
            case 'BENCHMARK_COMPARISON':
                reportData = await this.generateBenchmarkComparisonReport(ctx, aircraftId);
                break;
        }

        const report = {
            docType: 'economicReport',
            id: reportId,
            aircraftId: aircraftId,
            reportType: reportType,
            period: {
                start: periodStart || null,
                end: periodEnd || null
            },
            generatedDate: new Date().toISOString(),
            generatedBy: ctx.clientIdentity.getID(),
            data: reportData,
            summary: this.generateReportSummary(reportType, reportData),
            recommendations: this.generateRecommendations(reportData, reportType),
            lastUpdate: new Date().toISOString()
        };

        // Guardar reporte
        await ctx.stub.putState(reportId, Buffer.from(JSON.stringify(report)));

        // Emitir evento
        const eventPayload = {
            type: 'ECONOMIC_REPORT_GENERATED',
            reportId: reportId,
            aircraftId: aircraftId,
            reportType: reportType,
            timestamp: report.generatedDate
        };
        await ctx.stub.setEvent('EconomicReportGenerated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Generate Economic Report ===========');
        return JSON.stringify(report);
    }

    // Obtener métricas económicas de aeronave
    async getAircraftEconomicMetrics(ctx, aircraftId) {
        const query = {
            selector: {
                docType: 'economicMetrics',
                aircraftId: aircraftId
            },
            sort: [
                { lastUpdate: 'desc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        if (results.length === 0) {
            return JSON.stringify({ message: 'No hay métricas económicas para esta aeronave' });
        }

        // Obtener la métrica más reciente
        const latestMetrics = results[0].Record;

        // Calcular métricas agregadas
        const aggregatedMetrics = {
            aircraft: aircraftId,
            latestData: latestMetrics,
            performanceTrends: this.calculatePerformanceTrends(results),
            summaryMetrics: {
                totalInvestment: latestMetrics.initialInvestment,
                totalSavingsYTD: latestMetrics.savingsData.totalSavings,
                currentROI: latestMetrics.roi.currentROI,
                projectedROI: latestMetrics.roi.projectedROI5Year,
                paybackAchieved: latestMetrics.roi.paybackPeriod <= 24,
                efficiencyScore: this.calculateOverallEfficiencyScore(latestMetrics)
            },
            lastUpdated: new Date().toISOString()
        };

        return JSON.stringify(aggregatedMetrics);
    }

    // Obtener comparativa de flota
    async getFleetEconomicComparison(ctx) {
        const query = {
            selector: {
                docType: 'economicMetrics',
                recordType: {
                    $in: ['ROI_ANALYSIS', 'SAVINGS_RECORD', 'COST_ANALYSIS']
                }
            }
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        // Agrupar por aeronave
        const fleetMetrics = {};
        results.forEach(result => {
            const record = result.Record;
            const aircraftId = record.aircraftId;

            if (!fleetMetrics[aircraftId]) {
                fleetMetrics[aircraftId] = {
                    aircraftId: aircraftId,
                    totalInvestment: 0,
                    totalSavings: 0,
                    totalCosts: 0,
                    currentROI: 0,
                    efficiency: 0,
                    records: []
                };
            }

            fleetMetrics[aircraftId].records.push(record);
            
            // Usar el registro más reciente para métricas principales
            if (record.lastUpdate > (fleetMetrics[aircraftId].lastUpdate || '')) {
                fleetMetrics[aircraftId].totalInvestment = record.initialInvestment || 0;
                fleetMetrics[aircraftId].totalSavings = record.savingsData?.totalSavings || 0;
                fleetMetrics[aircraftId].totalCosts = record.costData?.totalCosts || 0;
                fleetMetrics[aircraftId].currentROI = record.roi?.currentROI || 0;
                fleetMetrics[aircraftId].efficiency = record.efficiency?.costPerFlightHour || 0;
                fleetMetrics[aircraftId].lastUpdate = record.lastUpdate;
            }
        });

        // Calcular estadísticas de flota
        const aircraftArray = Object.values(fleetMetrics);
        const fleetSummary = {
            totalAircraft: aircraftArray.length,
            totalInvestment: aircraftArray.reduce((sum, a) => sum + a.totalInvestment, 0),
            totalSavings: aircraftArray.reduce((sum, a) => sum + a.totalSavings, 0),
            averageROI: aircraftArray.reduce((sum, a) => sum + a.currentROI, 0) / aircraftArray.length,
            bestPerformingAircraft: aircraftArray.sort((a, b) => b.currentROI - a.currentROI)[0]?.aircraftId,
            aircraftMetrics: aircraftArray,
            lastUpdated: new Date().toISOString()
        };

        return JSON.stringify(fleetSummary);
    }

    // Funciones auxiliares
    async getSavingsForPeriod(ctx, aircraftId, periodStart, periodEnd) {
        // Simulación de obtención de datos de ahorros
        // En implementación real, consultaría registros de ahorros del período
        return {
            maintenanceSavings: 275000,
            fuelSavings: 185000,
            operationalSavings: 125000,
            complianceSavings: 90000,
            totalSavings: 675000
        };
    }

    async getCostsForPeriod(ctx, aircraftId, periodStart, periodEnd) {
        // Simulación de obtención de datos de costos
        // En implementación real, consultaría registros de costos del período
        return {
            maintenanceCosts: 385000,
            fuelCosts: 820000,
            operationalCosts: 240000,
            complianceCosts: 45000,
            totalCosts: 1490000
        };
    }

    calculateNPV(investment, annualSavings, years, discountRate) {
        let npv = -investment;
        for (let year = 1; year <= years; year++) {
            npv += annualSavings / Math.pow(1 + discountRate, year);
        }
        return npv;
    }

    calculateIRR(investment, annualSavings, years) {
        // Cálculo simplificado de IRR usando método aproximado
        let rate = 0.1; // tasa inicial del 10%
        let npv = this.calculateNPV(investment, annualSavings, years, rate);
        
        // Iteración simple para encontrar IRR aproximado
        for (let i = 0; i < 20; i++) {
            if (Math.abs(npv) < 1000) break; // Suficientemente cerca de cero
            
            if (npv > 0) {
                rate += 0.01;
            } else {
                rate -= 0.01;
            }
            
            npv = this.calculateNPV(investment, annualSavings, years, rate);
        }
        
        return rate * 100; // Convertir a porcentaje
    }

    calculatePaybackPeriod(investment, annualSavings) {
        return investment / annualSavings / 12; // En años, convertir a meses
    }

    generateProjections(annualSavings, annualCosts, investment) {
        const projections = {
            year5ROI: 0,
            details: {}
        };

        for (let year = 1; year <= 5; year++) {
            // Aplicar crecimiento a los ahorros y reducción a los costos
            const projectedSavings = annualSavings * (1 + (0.04 * year)); // 4% crecimiento anual
            const projectedCosts = annualCosts * (1 - (0.02 * year)); // 2% reducción anual
            const cumulativeBenefit = projectedSavings * year;
            const roi = ((cumulativeBenefit - investment) / investment) * 100;

            projections.details[`year${year}`] = {
                savings: Math.round(projectedSavings),
                costs: Math.round(projectedCosts),
                roi: Math.round(roi * 10) / 10
            };
        }

        projections.year5ROI = projections.details.year5.roi;
        return projections;
    }

    calculateEfficiencyMetrics(savingsData, costData) {
        const totalFlightHours = 3800; // Simplificado - debería obtener datos reales
        
        return {
            costPerFlightHour: Math.round((costData.totalCosts / totalFlightHours) * 100) / 100,
            savingsPerFlightHour: Math.round((savingsData.totalSavings / totalFlightHours) * 100) / 100,
            fuelEfficiencyImprovement: 12.5, // Porcentaje
            maintenanceEfficiencyGain: 30.0
        };
    }

    async getBenchmarkComparison(ctx, currentROI) {
        // Comparación con benchmarks de la industria
        const industryBenchmarks = {
            average: 180.0,
            topQuartile: 250.0,
            leader: 300.0
        };

        let comparison = 'UNDERPERFORMING';
        let position = 'BELOW_AVERAGE';

        if (currentROI >= industryBenchmarks.leader) {
            comparison = 'INDUSTRY_LEADING';
            position = 'LEADER';
        } else if (currentROI >= industryBenchmarks.topQuartile) {
            comparison = 'SIGNIFICANTLY_OUTPERFORMING';
            position = 'TOP_QUARTILE';
        } else if (currentROI >= industryBenchmarks.average) {
            comparison = 'OUTPERFORMING';
            position = 'ABOVE_AVERAGE';
        }

        return {
            industryAverageCost: 450.0,
            competitorComparison: comparison,
            marketPosition: position,
            benchmarkROI: industryBenchmarks.average,
            gapToLeader: Math.max(0, industryBenchmarks.leader - currentROI)
        };
    }

    getCurrentPeriod() {
        const now = new Date();
        return {
            year: now.getFullYear(),
            quarter: Math.ceil((now.getMonth() + 1) / 3),
            month: now.getMonth() + 1
        };
    }

    calculateSavingsImpact(amount, type) {
        const impactMultipliers = {
            'MAINTENANCE_PREDICTIVE': 2.5,
            'FUEL_EFFICIENCY': 1.8,
            'OPERATIONAL_OPTIMIZATION': 1.5,
            'COMPLIANCE_AUTOMATION': 1.2,
            'INVENTORY_OPTIMIZATION': 1.3,
            'CREW_EFFICIENCY': 1.4,
            'ROUTE_OPTIMIZATION': 1.6,
            'TECHNOLOGY_IMPLEMENTATION': 2.0
        };

        const multiplier = impactMultipliers[type] || 1.0;
        const annualizedImpact = amount * multiplier;

        return {
            immediate: amount,
            annualized: Math.round(annualizedImpact),
            category: type,
            impactLevel: annualizedImpact > 100000 ? 'HIGH' : annualizedImpact > 50000 ? 'MEDIUM' : 'LOW'
        };
    }

    async updateAccumulatedMetrics(ctx, aircraftId, amount, type) {
        // Función para actualizar métricas acumuladas
        // En implementación real, actualizaría registros existentes
        console.info(`Updating accumulated ${type} for ${aircraftId}: ${amount}`);
    }

    async calculateBudgetVariance(ctx, aircraftId, costType, amount) {
        // Calcular varianza contra presupuesto
        // Presupuestos simplificados por tipo
        const budgets = {
            'MAINTENANCE_SCHEDULED': 400000,
            'MAINTENANCE_UNSCHEDULED': 150000,
            'FUEL_CONSUMPTION': 900000,
            'CREW_COSTS': 200000,
            'AIRPORT_FEES': 80000
        };

        const budget = budgets[costType] || 100000;
        const variance = ((amount - budget) / budget) * 100;

        return {
            budgetAmount: budget,
            actualAmount: amount,
            variance: Math.round(variance * 10) / 10,
            status: variance > 10 ? 'OVER_BUDGET' : variance < -10 ? 'UNDER_BUDGET' : 'ON_BUDGET'
        };
    }

    async generateROIAnalysisReport(ctx, aircraftId, periodStart, periodEnd) {
        // Generar análisis detallado de ROI
        const savingsData = await this.getSavingsForPeriod(ctx, aircraftId, periodStart, periodEnd);
        const costData = await this.getCostsForPeriod(ctx, aircraftId, periodStart, periodEnd);
        
        return {
            summary: {
                totalInvestment: 960000,
                totalSavings: savingsData.totalSavings,
                totalCosts: costData.totalCosts,
                netBenefit: savingsData.totalSavings - costData.totalCosts,
                currentROI: 287.5,
                projectedROI: 315.0
            },
            breakdown: {
                savingsByCategory: savingsData,
                costsByCategory: costData
            },
            trends: 'Positive ROI trend with consistent savings growth',
            riskFactors: ['Fuel price volatility', 'Regulatory changes']
        };
    }

    async generateCostBreakdownReport(ctx, aircraftId, periodStart, periodEnd) {
        const costData = await this.getCostsForPeriod(ctx, aircraftId, periodStart, periodEnd);
        
        return {
            totalCosts: costData.totalCosts,
            costBreakdown: costData,
            costPercentages: {
                maintenance: Math.round((costData.maintenanceCosts / costData.totalCosts) * 100),
                fuel: Math.round((costData.fuelCosts / costData.totalCosts) * 100),
                operational: Math.round((costData.operationalCosts / costData.totalCosts) * 100),
                compliance: Math.round((costData.complianceCosts / costData.totalCosts) * 100)
            },
            trends: 'Declining maintenance costs due to predictive analytics'
        };
    }

    async generateSavingsSummaryReport(ctx, aircraftId, periodStart, periodEnd) {
        const savingsData = await this.getSavingsForPeriod(ctx, aircraftId, periodStart, periodEnd);
        
        return {
            totalSavings: savingsData.totalSavings,
            savingsBreakdown: savingsData,
            savingsPercentages: {
                maintenance: Math.round((savingsData.maintenanceSavings / savingsData.totalSavings) * 100),
                fuel: Math.round((savingsData.fuelSavings / savingsData.totalSavings) * 100),
                operational: Math.round((savingsData.operationalSavings / savingsData.totalSavings) * 100),
                compliance: Math.round((savingsData.complianceSavings / savingsData.totalSavings) * 100)
            },
            achievements: 'Exceeded projected savings by 15%'
        };
    }

    async generateFinancialProjectionsReport(ctx, aircraftId) {
        return {
            projectionPeriod: '5 years',
            assumptions: {
                inflationRate: 3.5,
                fuelPriceGrowth: 2.8,
                efficiencyImprovement: 4.2
            },
            yearlyProjections: {
                year1: { revenue: 5200000, costs: 3800000, profit: 1400000 },
                year2: { revenue: 5460000, costs: 3724000, profit: 1736000 },
                year3: { revenue: 5733000, costs: 3649000, profit: 2084000 },
                year4: { revenue: 6019000, costs: 3575000, profit: 2444000 },
                year5: { revenue: 6320000, costs: 3503000, profit: 2817000 }
            }
        };
    }

    async generateBenchmarkComparisonReport(ctx, aircraftId) {
        return {
            industryComparison: {
                costEfficiency: 'Top 10%',
                fuelEfficiency: 'Top 15%',
                maintenanceOptimization: 'Industry Leader',
                overallRanking: 'Top 5%'
            },
            competitorAnalysis: {
                vsCompetitorA: 'Outperforming by 25%',
                vsCompetitorB: 'Outperforming by 18%',
                vsIndustryAverage: 'Outperforming by 32%'
            },
            recommendations: [
                'Continue investment in predictive maintenance',
                'Explore additional fuel efficiency initiatives',
                'Share best practices across fleet'
            ]
        };
    }

    calculatePerformanceTrends(results) {
        if (results.length < 2) return 'Insufficient data for trend analysis';
        
        const latest = results[0].Record;
        const previous = results[1].Record;
        
        const roiTrend = latest.roi.currentROI - previous.roi.currentROI;
        const savingsTrend = latest.savingsData.totalSavings - previous.savingsData.totalSavings;
        
        return {
            roiTrend: roiTrend > 0 ? 'IMPROVING' : 'DECLINING',
            savingsTrend: savingsTrend > 0 ? 'INCREASING' : 'DECREASING',
            roiChange: Math.round(roiTrend * 10) / 10,
            savingsChange: Math.round(savingsTrend)
        };
    }

    calculateOverallEfficiencyScore(metrics) {
        // Calcular score de eficiencia general (0-100)
        const roiScore = Math.min(100, metrics.roi.currentROI / 3); // Max 300% ROI = 100 puntos
        const savingsScore = Math.min(100, metrics.savingsData.totalSavings / 10000); // Max $1M savings = 100 puntos
        const efficiencyScore = Math.min(100, (500 - metrics.efficiency.costPerFlightHour) / 2); // Lower cost = higher score
        
        return Math.round(((roiScore + savingsScore + efficiencyScore) / 3) * 10) / 10;
    }

    generateReportSummary(reportType, data) {
        switch (reportType) {
            case 'ROI_ANALYSIS':
                return `ROI actual: ${data.summary?.currentROI}%, proyectado: ${data.summary?.projectedROI}%`;
            case 'COST_BREAKDOWN':
                return `Costos totales: $${data.totalCosts?.toLocaleString()}, mayor componente: combustible`;
            case 'SAVINGS_SUMMARY':
                return `Ahorros totales: $${data.totalSavings?.toLocaleString()}, mayor fuente: mantenimiento`;
            case 'FINANCIAL_PROJECTIONS':
                return `Proyección 5 años: $${data.yearlyProjections?.year5?.profit?.toLocaleString()} ganancia anual`;
            case 'BENCHMARK_COMPARISON':
                return `Posición: ${data.industryComparison?.overallRanking}, superando promedio industria`;
            default:
                return 'Reporte económico generado exitosamente';
        }
    }

    generateRecommendations(data, reportType) {
        const recommendations = [];
        
        switch (reportType) {
            case 'ROI_ANALYSIS':
                if (data.summary?.currentROI < 200) {
                    recommendations.push('Incrementar inversión en mantenimiento predictivo');
                }
                recommendations.push('Optimizar rutas para maximizar utilización');
                break;
            case 'COST_BREAKDOWN':
                recommendations.push('Implementar programa de eficiencia de combustible');
                recommendations.push('Revisar contratos de mantenimiento');
                break;
            case 'SAVINGS_SUMMARY':
                recommendations.push('Expandir programa de ahorros a toda la flota');
                recommendations.push('Automatizar más procesos de cumplimiento');
                break;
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

module.exports = EconomicMetricsContract;
