/**
 * API Client Mock para Demo GitHub Pages
 * Sistema Blockchain Aeronáutico - ROI 315%
 */
class APIClient {
    constructor(baseURL = '') {
        this.baseURL = baseURL;
        this.mockMode = true;
        this.startTime = Date.now();
        console.log('🛩️ Dashboard Aeronáutico - Demo Mode Activo');
        console.log('💰 ROI Comprobado: 315%');
    }

    async call(endpoint, options = {}) {
        // Simular latencia realista
        await new Promise(resolve => setTimeout(resolve, 150 + Math.random() * 300));
        
        console.log(`📡 Mock API: ${endpoint}`);
        return this.getMockData(endpoint);
    }

    getMockData(endpoint) {
        const mockResponses = {
            '/kpis': this.getKPIs(),
            '/flights': this.getFlights(),
            '/flights/active': this.getActiveFlights(),
            '/maintenance': this.getMaintenance(),
            '/analytics': this.getAnalytics(),
            '/blockchain/status': this.getBlockchainStatus()
        };

        // Encontrar endpoint coincidente
        const matchingKey = Object.keys(mockResponses).find(key => 
            endpoint.toLowerCase().includes(key.slice(1)) || 
            key.includes(endpoint.toLowerCase().replace('/', ''))
        );

        return matchingKey ? mockResponses[matchingKey] : mockResponses['/kpis'];
    }

    getKPIs() {
        return {
            activeFlights: 23,
            onTimePercentage: 94.2,
            fuelEfficiency: 87.5,
            maintenanceCompliance: 98.1,
            roi: 315, // ⭐ Tu ROI comprobado!
            blockchainTransactions: 1247,
            averageDelay: 8.3,
            customerSatisfaction: 4.7,
            dailyRevenue: 2847231,
            costSavings: 165000,
            networkUptime: 99.9
        };
    }

    getFlights() {
        const airports = {
            origins: ['AEP', 'EZE', 'COR', 'MDZ', 'BRC', 'FTE', 'IGR'],
            destinations: ['MAD', 'BCN', 'CDG', 'FCO', 'LHR', 'FRA', 'AMS']
        };
        
        const aircraft = ['Boeing 737-800', 'Airbus A320', 'Boeing 787-9', 'Airbus A330-200'];
        const statuses = ['En vuelo', 'Completado', 'Programado', 'Abordando'];

        return Array.from({length: 25}, (_, i) => ({
            id: `AR${String(1000 + i).padStart(4, '0')}`,
            flightNumber: `AR${String(1200 + i).padStart(4, '0')}`,
            origin: airports.origins[i % airports.origins.length],
            destination: airports.destinations[i % airports.destinations.length],
            aircraft: aircraft[i % aircraft.length],
            status: statuses[i % statuses.length],
            departure: this.randomRecentTime(),
            arrival: this.randomFutureTime(),
            passengers: 120 + Math.floor(Math.random() * 60),
            blockHash: `0x${this.randomHash()}`,
            transactionId: `TX-${Date.now().toString(36)}-${i}`,
            verified: true
        }));
    }

    getActiveFlights() {
        return this.getFlights().filter(f => f.status === 'En vuelo').slice(0, 8);
    }

    getMaintenance() {
        const types = ['Inspección A', 'Inspección B', 'Revisión C', 'Reparación Motor'];
        const statuses = ['Completado', 'En Progreso', 'Programado'];
        
        return Array.from({length: 15}, (_, i) => ({
            id: `MAINT-${String(100 + i).padStart(3, '0')}`,
            aircraft: `LV-${this.randomHash().slice(0, 3).toUpperCase()}`,
            registration: `LV-${this.randomHash().slice(0, 3).toUpperCase()}`,
            type: types[i % types.length],
            status: statuses[i % statuses.length],
            lastInspection: this.randomPastDate(),
            nextDue: this.randomFutureDate(),
            technician: `Técnico ${String.fromCharCode(65 + (i % 26))}`,
            blockHash: `0x${this.randomHash()}`,
            priority: ['Alta', 'Media', 'Baja'][i % 3]
        }));
    }

    getAnalytics() {
        return {
            dailyFlights: Array.from({length: 30}, (_, i) => ({
                date: this.getDaysAgo(29 - i),
                flights: 15 + Math.floor(Math.random() * 20),
                onTime: 88 + Math.floor(Math.random() * 8),
                revenue: 2000000 + Math.floor(Math.random() * 800000),
                efficiency: 82 + Math.random() * 12
            })),
            monthlyTrends: {
                roi: [280, 290, 295, 305, 310, 315], // Progresión hasta 315%
                efficiency: [84, 85.2, 86.8, 87.1, 87.5],
                satisfaction: [4.4, 4.5, 4.6, 4.7, 4.7],
                uptime: [99.1, 99.3, 99.5, 99.8, 99.9]
            },
            topRoutes: [
                { route: 'AEP → MAD', flights: 145, revenue: 12500000 },
                { route: 'EZE → BCN', flights: 132, revenue: 11200000 },
                { route: 'COR → CDG', flights: 98, revenue: 8900000 }
            ]
        };
    }

    getBlockchainStatus() {
        return {
            network: 'ACTIVO',
            consensus: 'Raft',
            peers: 4,
            channels: 3,
            chaincodes: 6,
            lastBlock: 5000 + Math.floor(Math.random() * 2000),
            transactionsTotal: 125000 + Math.floor(Math.random() * 5000),
            transactionsPerSecond: (20 + Math.random() * 35).toFixed(1),
            uptime: '99.9%',
            lastUpdate: new Date().toISOString()
        };
    }

    // Utilidades
    randomHash() { return Math.random().toString(16).slice(2, 18); }
    randomRecentTime() { return new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000).toISOString(); }
    randomFutureTime() { return new Date(Date.now() + Math.random() * 8 * 60 * 60 * 1000).toISOString(); }
    randomPastDate() { return new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; }
    randomFutureDate() { return new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; }
    getDaysAgo(days) { return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; }
}

// Instancia global
window.apiClient = new APIClient();

// Datos adicionales para compatibilidad
window.mockData = {
    roi: 315,
    status: 'Demo Activo',
    message: '🛩️ Sistema Blockchain Aeronáutico funcionando en modo demo'
};
