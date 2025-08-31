const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger } = require('../utils/logger');

/**
 * @swagger
 * components:
 *   schemas:
 *     DashboardData:
 *       type: object
 *       properties:
 *         networkHealth:
 *           type: object
 *           properties:
 *             connected:
 *               type: boolean
 *             channels:
 *               type: integer
 *             chaincodes:
 *               type: array
 *               items:
 *                 type: string
 *         fleetMetrics:
 *           type: object
 *           properties:
 *             totalAircraft:
 *               type: integer
 *             operationalCount:
 *               type: integer
 *             maintenanceCount:
 *               type: integer
 *             inflightCount:
 *               type: integer
 *             groundedCount:
 *               type: integer
 *         economicMetrics:
 *           type: object
 *           properties:
 *             totalROI:
 *               type: number
 *             averageROI:
 *               type: number
 *             annualSavings:
 *               type: number
 *             paybackPeriod:
 *               type: number
 *         complianceMetrics:
 *           type: object
 *           properties:
 *             complianceRate:
 *               type: number
 *             criticalViolations:
 *               type: integer
 *             expiringCertificates:
 *               type: integer
 */

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Get complete dashboard data
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Complete dashboard metrics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/DashboardData'
 */
router.get('/', async (req, res, next) => {
    try {
        logger.info('Getting complete dashboard data');

        // Get data from multiple sources concurrently
        const [
            networkHealth,
            fleetData,
            economicData,
            complianceData,
            maintenanceData,
            flightData
        ] = await Promise.allSettled([
            fabricService.checkNetworkHealth(),
            getFleetMetrics(),
            getEconomicMetrics(),
            getComplianceMetrics(),
            getMaintenanceMetrics(),
            getFlightMetrics()
        ]);

        // Process results and handle any failures gracefully
        const dashboardData = {
            networkHealth: networkHealth.status === 'fulfilled' ? networkHealth.value : { connected: false },
            fleetMetrics: fleetData.status === 'fulfilled' ? fleetData.value : {},
            economicMetrics: economicData.status === 'fulfilled' ? economicData.value : {},
            complianceMetrics: complianceData.status === 'fulfilled' ? complianceData.value : {},
            maintenanceMetrics: maintenanceData.status === 'fulfilled' ? maintenanceData.value : {},
            flightMetrics: flightData.status === 'fulfilled' ? flightData.value : {},
            lastUpdated: new Date().toISOString()
        };

        // Log any failures for debugging
        const failures = [networkHealth, fleetData, economicData, complianceData, maintenanceData, flightData]
            .filter(result => result.status === 'rejected')
            .map(result => result.reason);

        if (failures.length > 0) {
            logger.warn('Some dashboard data failed to load:', failures);
        }

        logger.info('Dashboard data retrieved successfully');

        res.json({
            success: true,
            data: dashboardData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting dashboard data:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/dashboard/kpis:
 *   get:
 *     summary: Get key performance indicators
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Key performance indicators
 */
router.get('/kpis', async (req, res, next) => {
    try {
        logger.info('Getting dashboard KPIs');

        const kpis = await Promise.allSettled([
            getActiveChannels(),
            getConnectedPeers(),
            getOrdererCount(),
            getTxPerBlock(),
            getBlockTime(),
            getNetworkStatus()
        ]);

        const kpiData = {
            activeChannels: kpis[0].status === 'fulfilled' ? kpis[0].value : 0,
            connectedPeers: kpis[1].status === 'fulfilled' ? kpis[1].value : 0,
            orderers: kpis[2].status === 'fulfilled' ? kpis[2].value : 0,
            txPerBlock: kpis[3].status === 'fulfilled' ? kpis[3].value : 0,
            blockTime: kpis[4].status === 'fulfilled' ? kpis[4].value : 0,
            networkStatus: kpis[5].status === 'fulfilled' ? kpis[5].value : 'disconnected'
        };

        res.json({
            success: true,
            data: kpiData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting dashboard KPIs:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/dashboard/alerts:
 *   get:
 *     summary: Get dashboard alerts summary
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Alert summary
 */
router.get('/alerts', async (req, res, next) => {
    try {
        logger.info('Getting dashboard alerts');

        const alerts = await Promise.allSettled([
            getCriticalAlerts(),
            getMaintenanceAlerts(),
            getComplianceAlerts(),
            getIoTAlerts()
        ]);

        const alertData = {
            critical: alerts[0].status === 'fulfilled' ? alerts[0].value : [],
            maintenance: alerts[1].status === 'fulfilled' ? alerts[1].value : [],
            compliance: alerts[2].status === 'fulfilled' ? alerts[2].value : [],
            iot: alerts[3].status === 'fulfilled' ? alerts[3].value : [],
            total: 0
        };

        // Calculate total alerts
        alertData.total = [alertData.critical, alertData.maintenance, alertData.compliance, alertData.iot]
            .reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);

        res.json({
            success: true,
            data: alertData,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting dashboard alerts:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/dashboard/real-time:
 *   get:
 *     summary: Get real-time dashboard metrics
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Real-time metrics
 */
router.get('/real-time', async (req, res, next) => {
    try {
        logger.info('Getting real-time dashboard metrics');

        const realTimeData = await Promise.allSettled([
            getCurrentFlights(),
            getRecentTransactions(),
            getSystemLoad(),
            getLatestIoTData()
        ]);

        const data = {
            currentFlights: realTimeData[0].status === 'fulfilled' ? realTimeData[0].value : [],
            recentTransactions: realTimeData[1].status === 'fulfilled' ? realTimeData[1].value : [],
            systemLoad: realTimeData[2].status === 'fulfilled' ? realTimeData[2].value : {},
            latestIoT: realTimeData[3].status === 'fulfilled' ? realTimeData[3].value : {},
            timestamp: new Date().toISOString()
        };

        res.json({
            success: true,
            data,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting real-time dashboard metrics:', error);
        next(error);
    }
});

// Helper functions for getting specific metrics
async function getFleetMetrics() {
    try {
        const aircraft = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getRegisteredAircraft'
        );

        if (!aircraft || !Array.isArray(aircraft)) {
            return {
                totalAircraft: 0,
                operationalCount: 0,
                maintenanceCount: 0,
                inflightCount: 0,
                groundedCount: 0
            };
        }

        const operational = aircraft.filter(a => a.status === 'OPERATIONAL').length;
        const maintenance = aircraft.filter(a => a.status === 'MAINTENANCE').length;
        const inflight = aircraft.filter(a => a.status === 'INFLIGHT').length;
        const grounded = aircraft.filter(a => a.status === 'GROUNDED').length;

        return {
            totalAircraft: aircraft.length,
            operationalCount: operational,
            maintenanceCount: maintenance,
            inflightCount: inflight,
            groundedCount: grounded
        };
    } catch (error) {
        logger.error('Error getting fleet metrics:', error);
        return {};
    }
}

async function getEconomicMetrics() {
    try {
        const data = await fabricService.evaluateTransaction(
            'economic-channel',
            'economic-metrics',
            'getFleetEconomicSummary'
        );

        return data || {
            totalROI: 0,
            averageROI: 0,
            annualSavings: 0,
            paybackPeriod: 0
        };
    } catch (error) {
        logger.error('Error getting economic metrics:', error);
        return {};
    }
}

async function getComplianceMetrics() {
    try {
        const data = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'getFleetComplianceOverview'
        );

        return data || {
            complianceRate: 0,
            criticalViolations: 0,
            expiringCertificates: 0
        };
    } catch (error) {
        logger.error('Error getting compliance metrics:', error);
        return {};
    }
}

async function getMaintenanceMetrics() {
    try {
        const overdue = await fabricService.evaluateTransaction(
            'maintenance-channel',
            'maintenance',
            'getOverdueMaintenance'
        );

        const upcoming = await fabricService.evaluateTransaction(
            'maintenance-channel',
            'maintenance',
            'getUpcomingMaintenance'
        );

        return {
            overdueCount: overdue ? overdue.length : 0,
            upcomingCount: upcoming ? upcoming.length : 0
        };
    } catch (error) {
        logger.error('Error getting maintenance metrics:', error);
        return {};
    }
}

async function getFlightMetrics() {
    try {
        const activeFlights = await fabricService.evaluateTransaction(
            'flights-channel',
            'flight-tracker',
            'getActiveFlights'
        );

        return {
            activeFlights: activeFlights ? activeFlights.length : 0,
            flightsToday: 0 // Would need additional query
        };
    } catch (error) {
        logger.error('Error getting flight metrics:', error);
        return {};
    }
}

async function getActiveChannels() {
    try {
        const health = await fabricService.checkNetworkHealth();
        return health.channels || 0;
    } catch (error) {
        return 0;
    }
}

async function getConnectedPeers() {
    try {
        // Mock data - in real implementation, query network topology
        return 12;
    } catch (error) {
        return 0;
    }
}

async function getOrdererCount() {
    try {
        // Mock data - in real implementation, query orderer status
        return 3;
    } catch (error) {
        return 0;
    }
}

async function getTxPerBlock() {
    try {
        // Mock data - in real implementation, query recent blocks
        return Math.floor(Math.random() * 50) + 20;
    } catch (error) {
        return 0;
    }
}

async function getBlockTime() {
    try {
        // Mock data - in real implementation, calculate from recent blocks
        return 2.1;
    } catch (error) {
        return 0;
    }
}

async function getNetworkStatus() {
    try {
        const health = await fabricService.checkNetworkHealth();
        return health.connected ? 'connected' : 'disconnected';
    } catch (error) {
        return 'disconnected';
    }
}

async function getCriticalAlerts() {
    try {
        // Mock data - in real implementation, query from various sources
        return [];
    } catch (error) {
        return [];
    }
}

async function getMaintenanceAlerts() {
    try {
        const overdue = await fabricService.evaluateTransaction(
            'maintenance-channel',
            'maintenance',
            'getOverdueMaintenance'
        );
        return overdue || [];
    } catch (error) {
        return [];
    }
}

async function getComplianceAlerts() {
    try {
        const violations = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'getComplianceViolations',
            'CRITICAL'
        );
        return violations || [];
    } catch (error) {
        return [];
    }
}

async function getIoTAlerts() {
    try {
        // Mock data - in real implementation, query IoT alerts
        return [];
    } catch (error) {
        return [];
    }
}

async function getCurrentFlights() {
    try {
        const flights = await fabricService.evaluateTransaction(
            'flights-channel',
            'flight-tracker',
            'getActiveFlights'
        );
        return flights || [];
    } catch (error) {
        return [];
    }
}

async function getRecentTransactions() {
    try {
        // Mock data - in real implementation, query recent blockchain transactions
        return [];
    } catch (error) {
        return [];
    }
}

async function getSystemLoad() {
    try {
        // Mock data - in real implementation, get actual system metrics
        return {
            cpu: Math.floor(Math.random() * 30) + 20,
            memory: Math.floor(Math.random() * 40) + 30,
            disk: Math.floor(Math.random() * 20) + 10
        };
    } catch (error) {
        return {};
    }
}

async function getLatestIoTData() {
    try {
        // Mock data - in real implementation, get latest IoT metrics
        return {
            dataPointsLast5Min: Math.floor(Math.random() * 100) + 50,
            activeAircraft: Math.floor(Math.random() * 10) + 5,
            alertsGenerated: Math.floor(Math.random() * 5)
        };
    } catch (error) {
        return {};
    }
}

module.exports = router;
