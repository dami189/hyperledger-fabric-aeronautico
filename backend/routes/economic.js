const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger } = require('../utils/logger');
const { validateAircraftId } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     ROICalculation:
 *       type: object
 *       properties:
 *         aircraftId:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         roi:
 *           type: number
 *           description: Return on Investment percentage
 *         paybackMonths:
 *           type: number
 *           description: Payback period in months
 *         totalInvestment:
 *           type: number
 *         annualSavings:
 *           type: number
 *         savingsBreakdown:
 *           type: object
 *           properties:
 *             predictiveMaintenance:
 *               type: number
 *             fuelOptimization:
 *               type: number
 *             complianceAutomation:
 *               type: number
 *             operationalEfficiency:
 *               type: number
 */

/**
 * @swagger
 * /api/economic/roi/{aircraftId}:
 *   get:
 *     summary: Calculate ROI for specific aircraft
 *     tags: [Economic]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *         description: Aircraft registration number
 *       - in: query
 *         name: period
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 10
 *           default: 5
 *         description: ROI calculation period in years
 *     responses:
 *       200:
 *         description: ROI calculation results
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/ROICalculation'
 */
router.get('/roi/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const { period = 5 } = req.query;

        logger.info(`Calculating ROI for aircraft: ${aircraftId}, period: ${period} years`);

        const result = await fabricService.evaluateTransaction(
            'economic-channel',
            'economic-metrics',
            'calculateROI',
            aircraftId,
            period.toString()
        );

        logger.info(`ROI calculation completed for: ${aircraftId}`);

        res.json({
            success: true,
            data: result,
            period: parseInt(period),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error calculating ROI for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/economic/costs:
 *   post:
 *     summary: Record operational costs
 *     tags: [Economic]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - aircraftId
 *               - costType
 *               - amount
 *               - date
 *             properties:
 *               aircraftId:
 *                 type: string
 *                 pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *               costType:
 *                 type: string
 *                 enum: [MAINTENANCE, FUEL, INSURANCE, CREW, AIRPORT_FEES, OTHER]
 *               amount:
 *                 type: number
 *                 minimum: 0
 *               date:
 *                 type: string
 *                 format: date
 *               description:
 *                 type: string
 *                 maxLength: 200
 *               category:
 *                 type: string
 *                 maxLength: 50
 *     responses:
 *       201:
 *         description: Cost recorded successfully
 */
router.post('/costs', async (req, res, next) => {
    try {
        const { aircraftId, costType, amount, date, description = '', category = '' } = req.body;

        // Validate required fields
        if (!aircraftId || !costType || !amount || !date) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                required: ['aircraftId', 'costType', 'amount', 'date'],
                timestamp: new Date().toISOString()
            });
        }

        // Validate cost type
        const validCostTypes = ['MAINTENANCE', 'FUEL', 'INSURANCE', 'CREW', 'AIRPORT_FEES', 'OTHER'];
        if (!validCostTypes.includes(costType)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid cost type',
                validTypes: validCostTypes,
                received: costType,
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Recording cost for aircraft: ${aircraftId}`, {
            type: costType,
            amount,
            date
        });

        const result = await fabricService.submitTransaction(
            'economic-channel',
            'economic-metrics',
            'recordCost',
            aircraftId,
            costType,
            amount.toString(),
            date,
            description,
            category
        );

        logger.info(`Cost recorded successfully for: ${aircraftId}`);

        res.status(201).json({
            success: true,
            data: result,
            message: 'Cost recorded successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error recording cost for ${req.body.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/economic/savings:
 *   post:
 *     summary: Record cost savings
 *     tags: [Economic]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - aircraftId
 *               - savingsType
 *               - amount
 *               - date
 *             properties:
 *               aircraftId:
 *                 type: string
 *                 pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *               savingsType:
 *                 type: string
 *                 enum: [PREDICTIVE_MAINTENANCE, FUEL_OPTIMIZATION, COMPLIANCE_AUTOMATION, OPERATIONAL_EFFICIENCY]
 *               amount:
 *                 type: number
 *                 minimum: 0
 *               date:
 *                 type: string
 *                 format: date
 *               description:
 *                 type: string
 *                 maxLength: 200
 *               verifiedBy:
 *                 type: string
 *                 maxLength: 100
 *     responses:
 *       201:
 *         description: Savings recorded successfully
 */
router.post('/savings', async (req, res, next) => {
    try {
        const { aircraftId, savingsType, amount, date, description = '', verifiedBy = '' } = req.body;

        // Validate required fields
        if (!aircraftId || !savingsType || !amount || !date) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                required: ['aircraftId', 'savingsType', 'amount', 'date'],
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Recording savings for aircraft: ${aircraftId}`, {
            type: savingsType,
            amount,
            date
        });

        const result = await fabricService.submitTransaction(
            'economic-channel',
            'economic-metrics',
            'recordSavings',
            aircraftId,
            savingsType,
            amount.toString(),
            date,
            description,
            verifiedBy
        );

        logger.info(`Savings recorded successfully for: ${aircraftId}`);

        res.status(201).json({
            success: true,
            data: result,
            message: 'Savings recorded successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error recording savings for ${req.body.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/economic/projections/{aircraftId}:
 *   get:
 *     summary: Get financial projections for aircraft
 *     tags: [Economic]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *       - in: query
 *         name: years
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 10
 *           default: 5
 *         description: Projection period in years
 *     responses:
 *       200:
 *         description: Financial projections
 */
router.get('/projections/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const { years = 5 } = req.query;

        logger.info(`Getting financial projections for: ${aircraftId}, years: ${years}`);

        const result = await fabricService.evaluateTransaction(
            'economic-channel',
            'economic-metrics',
            'getFinancialProjections',
            aircraftId,
            years.toString()
        );

        logger.info(`Financial projections retrieved for: ${aircraftId}`);

        res.json({
            success: true,
            data: result,
            projectionYears: parseInt(years),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting projections for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/economic/report:
 *   get:
 *     summary: Generate economic performance report
 *     tags: [Economic]
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [monthly, quarterly, yearly]
 *           default: quarterly
 *         description: Report period
 *       - in: query
 *         name: includeProjections
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Include future projections
 *     responses:
 *       200:
 *         description: Economic performance report
 */
router.get('/report', async (req, res, next) => {
    try {
        const { period = 'quarterly', includeProjections = 'true' } = req.query;

        logger.info('Generating economic performance report', { period, includeProjections });

        const result = await fabricService.evaluateTransaction(
            'economic-channel',
            'economic-metrics',
            'generateEconomicReport',
            period,
            includeProjections
        );

        logger.info(`Economic report generated for period: ${period}`);

        res.json({
            success: true,
            data: result,
            period,
            includeProjections: includeProjections === 'true',
            generatedAt: new Date().toISOString(),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error generating economic report:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/economic/fleet-summary:
 *   get:
 *     summary: Get fleet economic summary
 *     tags: [Economic]
 *     responses:
 *       200:
 *         description: Fleet economic performance summary
 */
router.get('/fleet-summary', async (req, res, next) => {
    try {
        logger.info('Getting fleet economic summary');

        const result = await fabricService.evaluateTransaction(
            'economic-channel',
            'economic-metrics',
            'getFleetEconomicSummary'
        );

        logger.info('Fleet economic summary retrieved');

        res.json({
            success: true,
            data: result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting fleet economic summary:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/economic/benchmarks:
 *   get:
 *     summary: Get industry benchmarks comparison
 *     tags: [Economic]
 *     parameters:
 *       - in: query
 *         name: aircraftType
 *         schema:
 *           type: string
 *         description: Filter by aircraft type
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *           enum: [LATAM, NORTH_AMERICA, EUROPE, ASIA_PACIFIC]
 *         description: Regional benchmarks
 *     responses:
 *       200:
 *         description: Industry benchmarks data
 */
router.get('/benchmarks', async (req, res, next) => {
    try {
        const { aircraftType, region } = req.query;

        logger.info('Getting industry benchmarks', { aircraftType, region });

        const result = await fabricService.evaluateTransaction(
            'economic-channel',
            'economic-metrics',
            'getIndustryBenchmarks',
            aircraftType || '',
            region || ''
        );

        logger.info('Industry benchmarks retrieved');

        res.json({
            success: true,
            data: result,
            filters: { aircraftType, region },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting industry benchmarks:', error);
        next(error);
    }
});

module.exports = router;
