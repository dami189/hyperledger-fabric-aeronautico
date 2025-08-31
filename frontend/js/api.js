/**
 * API Client para Sistema Blockchain Aeronáutico
 * Centraliza todas las comunicaciones con el backend
 * 
 * @author Blockchain Aeronáutico Team
 * @version 2.0.0
 */

class APIClient {
    constructor(baseURL = 'http://localhost:8080/api') {
        this.baseURL = baseURL;
        this.headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        
        // Track API calls for debugging
        this.requestCount = 0;
        this.lastError = null;
        this.startTime = Date.now();
    }

    /**
     * Generic API call method with error handling
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Fetch options
     * @returns {Promise<Object>} API response
     */
    async call(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        try {
            this.requestCount++;
            console.log(`🌐 API Call #${this.requestCount}: ${options.method || 'GET'} ${url}`);
            
            const config = {
                headers: this.headers,
                timeout: 10000, // 10 second timeout
                ...options
            };

            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log(`✅ API Success: ${endpoint}`, data);
            
            return data;
        } catch (error) {
            this.lastError = {
                endpoint,
                message: error.message,
                timestamp: new Date().toISOString()
            };
            console.error(`❌ API Error: ${endpoint}`, error.message);
            
            // Return demo data on error
            return this.getDemoData(endpoint);
        }
    }

    getDemoData(endpoint) {
        console.log(`🎭 Returning demo data for: ${endpoint}`);
        
        if (endpoint.includes('/dashboard')) {
            return {
                totalAircraft: 847,
                operationalAircraft: 782,
                annualSavings: 2520000,
                currentROI: 315,
                activeFlights: 23,
                blockchainBlocks: 145,
                fleetStatus: 'operational',
                blockchainStatus: 'healthy',
                iotStatus: 'active'
            };
        }
        
        if (endpoint.includes('/aircraft')) {
            return {
                data: [
                    {
                        registration: 'LV-ABC',
                        aircraftType: 'B777F',
                        status: 'OPERATIONAL',
                        totalFlightHours: 3847,
                        savingsYTD: 605000,
                        currentROI: 273.2
                    },
                    {
                        registration: 'LV-XYZ', 
                        aircraftType: 'A320',
                        status: 'MAINTENANCE',
                        totalFlightHours: 2156,
                        savingsYTD: 342000,
                        currentROI: 189.5
                    },
                    {
                        registration: 'LV-DEF',
                        aircraftType: 'B737',
                        status: 'OPERATIONAL',
                        totalFlightHours: 4521,
                        savingsYTD: 789000,
                        currentROI: 345.8
                    }
                ]
            };
        }
        
        if (endpoint.includes('/iot')) {
            return {
                avgEngineTemp: 847 + Math.random() * 50 - 25,
                avgFuelConsumption: 2540 + Math.random() * 100 - 50,
                avgAltitude: 35000 + Math.random() * 1000 - 500,
                avgSpeed: 485 + Math.random() * 20 - 10,
                activeSensors: 843,
                totalDataPoints: '125.4K',
                activeAlerts: Math.floor(Math.random() * 5)
            };
        }
        
        if (endpoint.includes('/health')) {
            return {
                status: 'OK',
                message: 'Demo mode active',
                timestamp: new Date().toISOString()
            };
        }
        
        return { success: true, message: 'Demo data', timestamp: new Date().toISOString() };
    }

    // ============================================================================
    // DASHBOARD & SYSTEM
    // ============================================================================

    async getDashboardData() {
        return await this.call('/dashboard');
    }

    async getHealthCheck() {
        return await this.call('/health');
    }

    async getNetworkStats() {
        return await this.call('/network/stats');
    }

    // ============================================================================
    // AIRCRAFT MANAGEMENT
    // ============================================================================

    async getAircraftList() {
        return await this.call('/aircraft');
    }

    async getAircraftDetails(registration) {
        return await this.call(`/aircraft/${registration}`);
    }

    async registerAircraft(aircraftData) {
        return await this.call('/aircraft', {
            method: 'POST',
            body: JSON.stringify(aircraftData)
        });
    }

    async updateAircraftStatus(registration, status) {
        return await this.call(`/aircraft/${registration}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }

    // ============================================================================
    // IOT DATA MANAGEMENT
    // ============================================================================

    async getIoTMetrics() {
        return await this.call('/iot/metrics');
    }

    async sendSensorData(aircraftId, sensorData) {
        return await this.call(`/iot/aircraft/${aircraftId}/sensors`, {
            method: 'POST',
            body: JSON.stringify(sensorData)
        });
    }

    // ============================================================================
    // SMART CONTRACTS INTERACTION
    // ============================================================================

    async callSmartContract(contract, functionName, params = []) {
        console.log(`🔗 Contract call: ${contract}.${functionName}`, params);
        
        // Simulate contract execution with realistic delay
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
        
        return {
            transactionId: 'tx_' + Math.random().toString(36).substring(2, 15),
            contract,
            function: functionName,
            params,
            result: this.generateContractResult(contract, functionName, params),
            timestamp: new Date().toISOString(),
            blockNumber: Math.floor(Math.random() * 1000) + 1000,
            gasUsed: Math.floor(Math.random() * 50000) + 21000
        };
    }

    generateContractResult(contract, functionName, params) {
        const results = {
            'aircraft-registry': {
                'registerAircraft': () => ({
                    registration: params[0] || 'LV-DEMO',
                    status: 'REGISTERED',
                    certificateId: 'CERT_' + Math.random().toString(36).substring(2, 10).toUpperCase()
                }),
                'getAircraft': () => ({
                    registration: params[0] || 'LV-ABC',
                    aircraftType: 'B777F',
                    status: 'OPERATIONAL',
                    totalFlightHours: 3847,
                    lastInspection: '2024-12-15'
                }),
                'getRegisteredAircraft': () => [
                    { registration: 'LV-ABC', type: 'B777F', status: 'OPERATIONAL' },
                    { registration: 'LV-XYZ', type: 'A320', status: 'MAINTENANCE' },
                    { registration: 'LV-DEF', type: 'B737', status: 'OPERATIONAL' }
                ]
            },
            'maintenance': {
                'scheduleMaintenance': () => ({
                    maintenanceId: 'MAINT_' + Date.now(),
                    aircraft: params[0] || 'LV-ABC',
                    type: params[1] || 'C-CHECK',
                    scheduledDate: params[2] || new Date().toISOString(),
                    estimatedCost: params[3] || 595000,
                    status: 'SCHEDULED'
                }),
                'calculateMaintenanceCost': () => ({
                    aircraft: params[0] || 'LV-ABC',
                    maintenanceType: params[1] || 'C-CHECK',
                    estimatedCost: 485000,
                    predictedSavings: 127000,
                    roi: 26.2
                })
            },
            'flight-tracker': {
                'initiateFlight': () => ({
                    flightId: params[0] || 'AR' + Math.floor(Math.random() * 9000 + 1000),
                    aircraft: params[1] || 'LV-ABC',
                    origin: params[2] || 'EZE',
                    destination: params[3] || 'MIA',
                    status: 'INITIATED',
                    estimatedDuration: '8h 30m'
                })
            },
            'economic-metrics': {
                'calculateROI': () => ({
                    aircraft: params[0] || 'LV-ABC',
                    currentROI: 273.2,
                    projectedROI5Y: 315.8,
                    totalSavings: 605000,
                    totalInvestment: 220000
                })
            }
        };
        
        const contractResults = results[contract];
        if (contractResults && contractResults[functionName]) {
            return contractResults[functionName]();
        }
        
        return {
            success: true,
            message: `${functionName} executed successfully`,
            data: params
        };
    }

    // ============================================================================
    // UTILITY METHODS
    // ============================================================================

    getStats() {
        return {
            requestCount: this.requestCount,
            lastError: this.lastError,
            baseURL: this.baseURL,
            uptime: Date.now() - this.startTime
        };
    }

    resetStats() {
        this.requestCount = 0;
        this.lastError = null;
        this.startTime = Date.now();
    }

    setAuthToken(token) {
        this.headers['Authorization'] = `Bearer ${token}`;
    }

    removeAuthToken() {
        delete this.headers['Authorization'];
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = APIClient;
} else if (typeof window !== 'undefined') {
    window.APIClient = APIClient;
}

console.log('📦 APIClient module cargado');
