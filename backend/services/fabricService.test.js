const { logger } = require('../utils/logger');

class MockFabricService {
    constructor() {
        this.gateway = null;
        this.wallet = null;
        this.connectionProfile = null;
        this.contracts = new Map();
        this.isInitialized = false;
        
        // Mock data store
        this.mockData = {
            aircraft: [
                {
                    registration: 'LV-ABC',
                    aircraftType: 'B777F',
                    manufacturer: 'Boeing',
                    serialNumber: 'B777F-001',
                    owner: 'Aerolíneas Argentinas Cargo',
                    operator: 'AAC',
                    status: 'OPERATIONAL',
                    totalFlightHours: 3847,
                    economicMetrics: {
                        savingsYTD: 605000,
                        currentROI: 273.2,
                        projectedAnnualSavings: 830000
                    },
                    compliance: 'COMPLIANT',
                    lastUpdate: new Date().toISOString()
                },
                {
                    registration: 'LV-DEF',
                    aircraftType: 'B747-8F',
                    manufacturer: 'Boeing',
                    serialNumber: 'B747-002',
                    owner: 'LATAM Cargo',
                    operator: 'LAC',
                    status: 'MAINTENANCE',
                    totalFlightHours: 5234,
                    economicMetrics: {
                        savingsYTD: 450000,
                        currentROI: 198.5,
                        projectedAnnualSavings: 680000
                    },
                    compliance: 'COMPLIANT',
                    lastUpdate: new Date().toISOString()
                }
            ],
            flights: [
                {
                    id: 'FL001',
                    flightNumber: 'AR8901',
                    aircraftId: 'LV-ABC',
                    status: 'ENROUTE',
                    departureAirport: 'EZE',
                    arrivalAirport: 'MIA',
                    scheduledDeparture: new Date().toISOString(),
                    cargo: { weight: 75000, volume: 500 }
                }
            ],
            maintenance: [
                {
                    id: 'MAINT001',
                    aircraftId: 'LV-ABC',
                    maintenanceType: 'C-CHECK',
                    status: 'SCHEDULED',
                    scheduledDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                    estimatedCost: 595000
                }
            ],
            certificates: [
                {
                    id: 'CERT001',
                    aircraftId: 'LV-ABC',
                    certificateType: 'AIRWORTHINESS',
                    issuingAuthority: 'ANAC',
                    status: 'VALID',
                    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
                }
            ]
        };

        // Initialize contracts map
        this.initializeContractsMap();
    }

    initializeContractsMap() {
        const contractsConfig = [
            { name: 'aircraft-registry', channel: 'aeronaves-channel' },
            { name: 'maintenance', channel: 'maintenance-channel' },
            { name: 'flight-tracker', channel: 'flights-channel' },
            { name: 'compliance-check', channel: 'compliance-channel' },
            { name: 'economic-metrics', channel: 'economic-channel' },
            { name: 'certification', channel: 'certification-channel' }
        ];

        contractsConfig.forEach(config => {
            this.contracts.set(`${config.channel}:${config.name}`, {
                mockContract: true,
                channel: config.channel,
                name: config.name
            });
        });
    }

    async initialize() {
        logger.info('Initializing Mock Fabric Service for testing...');
        await new Promise(resolve => setTimeout(resolve, 500));
        this.isInitialized = true;
        logger.info('Mock Fabric Service initialized successfully');
    }

    getContract(channel, contractName) {
        const key = `${channel}:${contractName}`;
        const contract = this.contracts.get(key);
        if (!contract) {
            throw new Error(`Contract ${contractName} not found in channel ${channel}`);
        }
        return contract;
    }

    async submitTransaction(channel, contractName, functionName, ...args) {
        logger.info(`Mock submitTransaction: ${contractName}.${functionName}(${args.join(', ')})`);
        
        if (!this.isInitialized) {
            throw new Error('Service not initialized');
        }

        // Verify contract exists
        this.getContract(channel, contractName);

        // Simulate blockchain transaction delay
        await new Promise(resolve => setTimeout(resolve, 100));

        // Mock responses based on contract and function
        return this.handleTransaction(contractName, functionName, args);
    }

    async evaluateTransaction(channel, contractName, functionName, ...args) {
        logger.info(`Mock evaluateTransaction: ${contractName}.${functionName}(${args.join(', ')})`);
        
        if (!this.isInitialized) {
            throw new Error('Service not initialized');
        }

        // Verify contract exists
        this.getContract(channel, contractName);

        // Simulate query delay
        await new Promise(resolve => setTimeout(resolve, 50));

        // Mock responses based on contract and function
        return this.handleQuery(contractName, functionName, args);
    }

    handleTransaction(contractName, functionName, args) {
        switch (contractName) {
            case 'aircraft-registry':
                return this.handleAircraftTransaction(functionName, args);
            case 'maintenance':
                return this.handleMaintenanceTransaction(functionName, args);
            case 'flight-tracker':
                return this.handleFlightTransaction(functionName, args);
            case 'compliance-check':
                return this.handleComplianceTransaction(functionName, args);
            case 'economic-metrics':
                return this.handleEconomicTransaction(functionName, args);
            case 'certification':
                return this.handleCertificationTransaction(functionName, args);
            default:
                return { success: true, message: `Mock ${functionName} completed` };
        }
    }

    handleQuery(contractName, functionName, args) {
        switch (contractName) {
            case 'aircraft-registry':
                return this.handleAircraftQuery(functionName, args);
            case 'maintenance':
                return this.handleMaintenanceQuery(functionName, args);
            case 'flight-tracker':
                return this.handleFlightQuery(functionName, args);
            case 'compliance-check':
                return this.handleComplianceQuery(functionName, args);
            case 'economic-metrics':
                return this.handleEconomicQuery(functionName, args);
            case 'certification':
                return this.handleCertificationQuery(functionName, args);
            default:
                return { success: true, message: `Mock ${functionName} query completed` };
        }
    }

    // Aircraft Registry handlers
    handleAircraftTransaction(functionName, args) {
        switch (functionName) {
            case 'registerAircraft':
                const [registration, aircraftType, manufacturer, serialNumber, owner, operator] = args;
                
                // Check if already exists
                if (this.mockData.aircraft.find(a => a.registration === registration)) {
                    throw new Error(`Aircraft ${registration} already exists`);
                }
                
                const newAircraft = {
                    registration,
                    aircraftType,
                    manufacturer,
                    serialNumber,
                    owner,
                    operator,
                    status: 'REGISTERED',
                    totalFlightHours: 0,
                    compliance: 'PENDING',
                    lastUpdate: new Date().toISOString()
                };
                
                this.mockData.aircraft.push(newAircraft);
                return newAircraft;

            case 'updateAircraftStatus':
                const [regId, status, reason, location] = args;
                const aircraft = this.mockData.aircraft.find(a => a.registration === regId);
                if (!aircraft) {
                    throw new Error('Aircraft not found');
                }
                aircraft.status = status;
                aircraft.lastUpdate = new Date().toISOString();
                return aircraft;

            case 'updateIoTData':
                return { success: true, message: 'IoT data updated' };

            default:
                return { success: true, message: `Aircraft ${functionName} completed` };
        }
    }

    handleAircraftQuery(functionName, args) {
        switch (functionName) {
            case 'getRegisteredAircraft':
                return this.mockData.aircraft;

            case 'getAircraft':
                const [registration] = args;
                return this.mockData.aircraft.find(a => a.registration === registration) || null;

            case 'getAircraftByStatus':
                const [status] = args;
                return this.mockData.aircraft.filter(a => a.status === status);

            case 'getAircraftHistory':
                return [
                    {
                        timestamp: new Date().toISOString(),
                        action: 'STATUS_CHANGE',
                        description: 'Aircraft status updated to OPERATIONAL'
                    }
                ];

            case 'getLatestIoTData':
            case 'getIoTDataHistory':
            case 'getIoTAlerts':
            case 'getIoTSystemHealth':
                return this.getMockIoTData();

            default:
                return [];
        }
    }

    // Maintenance handlers
    handleMaintenanceQuery(functionName, args) {
        switch (functionName) {
            case 'getAllMaintenanceSchedule':
            case 'getMaintenanceSchedule':
                return this.mockData.maintenance;

            case 'getOverdueMaintenance':
                return [];

            case 'getUpcomingMaintenance':
                return this.mockData.maintenance.filter(m => m.status === 'SCHEDULED');

            case 'calculateMaintenanceCost':
                return {
                    baseCost: 500000,
                    predictiveSavings: 75000,
                    finalCost: 425000,
                    savingsPercentage: 15
                };

            case 'getMaintenanceSavings':
                return {
                    totalSavings: 125000,
                    period: args[1] || 'yearly',
                    breakdown: {
                        predictive: 75000,
                        efficiency: 50000
                    }
                };

            default:
                return [];
        }
    }

    handleMaintenanceTransaction(functionName, args) {
        switch (functionName) {
            case 'scheduleMaintenance':
                const [aircraftId, type, date, cost, duration, description, priority] = args;
                const newMaintenance = {
                    id: 'MAINT' + Date.now(),
                    aircraftId,
                    maintenanceType: type,
                    scheduledDate: date,
                    estimatedCost: parseInt(cost),
                    estimatedDuration: parseInt(duration),
                    description,
                    priority,
                    status: 'SCHEDULED',
                    createdAt: new Date().toISOString()
                };
                this.mockData.maintenance.push(newMaintenance);
                return newMaintenance;

            case 'completeMaintenance':
                return { success: true, message: 'Maintenance completed' };

            default:
                return { success: true, message: `Maintenance ${functionName} completed` };
        }
    }

    // Flight handlers
    handleFlightQuery(functionName, args) {
        switch (functionName) {
            case 'getActiveFlights':
                return this.mockData.flights;

            case 'getFlightHistory':
                return [
                    {
                        id: 'FL_HIST001',
                        flightNumber: 'AR8900',
                        aircraftId: args[0],
                        status: 'COMPLETED',
                        departureAirport: 'EZE',
                        arrivalAirport: 'SCL',
                        completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
                    }
                ];

            default:
                return [];
        }
    }

    handleFlightTransaction(functionName, args) {
        switch (functionName) {
            case 'initiateFlight':
                const [aircraftId, flightNumber, departure, arrival, schedDep, schedArr, cargo] = args;
                const newFlight = {
                    id: 'FL' + Date.now(),
                    aircraftId,
                    flightNumber,
                    departureAirport: departure,
                    arrivalAirport: arrival,
                    scheduledDeparture: schedDep,
                    scheduledArrival: schedArr,
                    cargo: JSON.parse(cargo),
                    status: 'SCHEDULED',
                    createdAt: new Date().toISOString()
                };
                this.mockData.flights.push(newFlight);
                return newFlight;

            default:
                return { success: true, message: `Flight ${functionName} completed` };
        }
    }

    // Compliance handlers
    handleComplianceQuery(functionName, args) {
        switch (functionName) {
            case 'getFleetComplianceOverview':
                const total = this.mockData.aircraft.length;
                return {
                    totalAircraft: total,
                    compliantAircraft: Math.floor(total * 0.95),
                    nonCompliantAircraft: Math.ceil(total * 0.05),
                    pendingReview: 0,
                    complianceRate: 95.0,
                    criticalIssues: 0
                };

            case 'checkAircraftCompliance':
                return {
                    aircraftId: args[0],
                    status: 'COMPLIANT',
                    lastChecked: new Date().toISOString(),
                    regulations: {
                        ANAC: { status: 'COMPLIANT' },
                        FAA: { status: 'COMPLIANT' },
                        ICAO: { status: 'COMPLIANT' }
                    }
                };

            case 'getComplianceViolations':
                return [];

            case 'generateComplianceReport':
                return {
                    period: args[0],
                    totalChecks: 150,
                    passedChecks: 143,
                    failedChecks: 7,
                    complianceRate: 95.3
                };

            default:
                return [];
        }
    }

    handleComplianceTransaction(functionName, args) {
        return { success: true, message: `Compliance ${functionName} completed` };
    }

    // Economic handlers
    handleEconomicQuery(functionName, args) {
        switch (functionName) {
            case 'calculateROI':
                return {
                    aircraftId: args[0],
                    roi: 315.2,
                    paybackMonths: 15.2,
                    totalInvestment: 960000,
                    annualSavings: 830000,
                    period: parseInt(args[1]) || 5
                };

            case 'getFleetEconomicSummary':
                return {
                    totalROI: 315.2,
                    averageROI: 285.7,
                    annualSavings: 2520000,
                    paybackPeriod: 15.2,
                    totalInvestment: 4800000
                };

            case 'getFinancialProjections':
                return {
                    projectedSavings: [830000, 830000, 830000, 830000, 830000],
                    projectedROI: [63, 126, 189, 252, 315],
                    breakEvenMonth: 15
                };

            default:
                return {};
        }
    }

    handleEconomicTransaction(functionName, args) {
        return { success: true, message: `Economic ${functionName} completed` };
    }

    // Certification handlers
    handleCertificationQuery(functionName, args) {
        switch (functionName) {
            case 'getAircraftCertificates':
                return this.mockData.certificates.filter(c => c.aircraftId === args[0]);

            case 'getExpiringCertificates':
                const days = parseInt(args[0]) || 30;
                return this.mockData.certificates.filter(c => {
                    const expiryDate = new Date(c.expiryDate);
                    const checkDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
                    return expiryDate <= checkDate;
                });

            case 'validateCertificate':
                return {
                    id: args[0],
                    isValid: true,
                    status: 'VALID',
                    checkedAt: new Date().toISOString()
                };

            default:
                return [];
        }
    }

    handleCertificationTransaction(functionName, args) {
        switch (functionName) {
            case 'issueCertificate':
                const [aircraftId, certType, authority, issueDate, expiryDate] = args;
                const newCert = {
                    id: 'CERT' + Date.now(),
                    aircraftId,
                    certificateType: certType,
                    issuingAuthority: authority,
                    issueDate,
                    expiryDate,
                    status: 'VALID',
                    issuedAt: new Date().toISOString()
                };
                this.mockData.certificates.push(newCert);
                return newCert;

            default:
                return { success: true, message: `Certification ${functionName} completed` };
        }
    }

    getMockIoTData() {
        return {
            aircraftId: 'LV-ABC',
            timestamp: new Date().toISOString(),
            sensors: {
                engine: {
                    rpm: { value: 3400, status: 'NORMAL' },
                    temperature: { value: 850, status: 'NORMAL' }
                },
                navigation: {
                    altitude: { value: 37000, status: 'NORMAL' },
                    speed: { value: 485, status: 'NORMAL' }
                }
            },
            alerts: []
        };
    }

    async checkNetworkHealth() {
        return {
            connected: this.isInitialized,
            channels: 6,
            chaincodes: Array.from(this.contracts.keys()),
            timestamp: new Date().toISOString()
        };
    }

    async disconnect() {
        logger.info('Disconnecting Mock Fabric Service');
        this.isInitialized = false;
    }
}

module.exports = new MockFabricService();
