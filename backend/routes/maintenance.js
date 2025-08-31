const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger } = require('../utils/logger');
const { validateMaintenanceData, validateAircraftId } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Maintenance:
 *       type: object
 *       required:
 *         - aircraftId
 *         - maintenanceType
 *         - scheduledDate
 *         - estimatedCost
 *       properties:
 *         aircraftId:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *           example: 'LV-ABC'
 *         maintenanceType:
 *           type: string
 *           enum: [A-CHECK, B-CHECK, C-CHECK, D-CHECK, LINE, UNSCHEDULED]
 *           example: 'C-CHECK'
 *         scheduledDate:
 *           type: string
 *           format: date-time
 *         estimatedCost:
 *           type: number
 *           minimum: 1
 *           maximum: 10000000
 *           example: 595000
 *         estimatedDuration:
 *           type: number
 *           description: Duration in hours
 *           example: 48
 *         description:
 *           type: string
 *           maxLength: 500
 *         priority:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH, CRITICAL]
 *           default: MEDIUM
 */

/**
 * @swagger
 * /api/maintenance/schedule:
 *   get:
 *     summary: Get maintenance schedule
 *     tags: [Maintenance]
 *     parameters:
 *       - in: query
 *         name: aircraftId
 *         schema:
 *           type: string
 *         description: Filter by aircraft ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED]
 *         description: Filter by status
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Limit number of results
 *     responses:
 *       200:
 *         description: Maintenance schedule list
 */
router.get('/schedule', async (req, res, next) => {
    try {
        const { aircraftId, status, limit = 50 } = req.query;
        
        logger.info('Getting maintenance schedule', { aircraftId, status, limit });

        let result;
        if (aircraftId) {
            result = await fabricService.evaluateTransaction(
                'maintenance-channel',
                'maintenance',
                'getMaintenanceSchedule',
                aircraftId
            );
        } else {
            result = await fabricService.evaluateTransaction(
                'maintenance-channel',
                'maintenance',
                'getAllMaintenanceSchedule'
            );
        }

        // Filter by status if provided
        if (status && result) {
            result = result.filter(item => item.status === status);
        }

        // Apply limit
        if (result && result.length > limit) {
            result = result.slice(0, parseInt(limit));
        }

        logger.info(`Retrieved ${result ? result.length : 0} maintenance records`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            filters: { aircraftId, status },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting maintenance schedule:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/maintenance/schedule:
 *   post:
 *     summary: Schedule new maintenance
 *     tags: [Maintenance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Maintenance'
 *     responses:
 *       201:
 *         description: Maintenance scheduled successfully
 *       400:
 *         description: Invalid input data
 */
router.post('/schedule', validateMaintenanceData, async (req, res, next) => {
    try {
        const { aircraftId, maintenanceType, scheduledDate, estimatedCost, estimatedDuration, description, priority } = req.body;
        
        logger.info(`Scheduling maintenance for aircraft: ${aircraftId}`, {
            type: maintenanceType,
            date: scheduledDate,
            cost: estimatedCost
        });

        const result = await fabricService.submitTransaction(
            'maintenance-channel',
            'maintenance',
            'scheduleMaintenance',
            aircraftId,
            maintenanceType,
            scheduledDate,
            estimatedCost.toString(),
            estimatedDuration ? estimatedDuration.toString() : '24',
            description || '',
            priority || 'MEDIUM'
        );

        logger.info(`Maintenance scheduled successfully for: ${aircraftId}`);

        res.status(201).json({
            success: true,
            data: result,
            message: 'Maintenance scheduled successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error scheduling maintenance for ${req.body.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/maintenance/{id}/complete:
 *   put:
 *     summary: Complete maintenance task
 *     tags: [Maintenance]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Maintenance task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - actualCost
 *               - actualDuration
 *               - completedBy
 *             properties:
 *               actualCost:
 *                 type: number
 *                 minimum: 0
 *               actualDuration:
 *                 type: number
 *                 minimum: 0
 *               completedBy:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *               partsReplaced:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Maintenance completed successfully
 */
router.put('/:id/complete', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { actualCost, actualDuration, completedBy, notes = '', partsReplaced = [] } = req.body;

        // Validate required fields
        if (!actualCost || !actualDuration || !completedBy) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: actualCost, actualDuration, completedBy',
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Completing maintenance task: ${id}`, {
            actualCost,
            actualDuration,
            completedBy
        });

        const result = await fabricService.submitTransaction(
            'maintenance-channel',
            'maintenance',
            'completeMaintenance',
            id,
            actualCost.toString(),
            actualDuration.toString(),
            completedBy,
            notes,
            JSON.stringify(partsReplaced)
        );

        logger.info(`Maintenance completed successfully: ${id}`);

        res.json({
            success: true,
            data: result,
            message: 'Maintenance completed successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error completing maintenance ${req.params.id}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/maintenance/cost/{aircraftId}/{type}:
 *   get:
 *     summary: Calculate maintenance cost prediction
 *     tags: [Maintenance]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *       - in: path
 *         name: type
 *         schema:
 *           type: string
 *           enum: [A-CHECK, B-CHECK, C-CHECK, D-CHECK, LINE, UNSCHEDULED]
 *         required: true
 *     responses:
 *       200:
 *         description: Cost prediction with savings analysis
 */
router.get('/cost/:aircraftId/:type', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId, type } = req.params;
        
        // Validate maintenance type
        const validTypes = ['A-CHECK', 'B-CHECK', 'C-CHECK', 'D-CHECK', 'LINE', 'UNSCHEDULED'];
        if (!validTypes.includes(type)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid maintenance type',
                validTypes,
                received: type,
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Calculating maintenance cost for: ${aircraftId} - ${type}`);

        const result = await fabricService.evaluateTransaction(
            'maintenance-channel',
            'maintenance',
            'calculateMaintenanceCost',
            aircraftId,
            type
        );

        logger.info(`Cost calculation completed for: ${aircraftId} - ${type}`);

        res.json({
            success: true,
            data: result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error calculating maintenance cost ${req.params.aircraftId}/${req.params.type}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/maintenance/savings/{aircraftId}:
 *   get:
 *     summary: Get maintenance savings tracking
 *     tags: [Maintenance]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [monthly, quarterly, yearly]
 *           default: yearly
 *     responses:
 *       200:
 *         description: Savings tracking data
 */
router.get('/savings/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const { period = 'yearly' } = req.query;

        logger.info(`Getting maintenance savings for: ${aircraftId} - period: ${period}`);

        const result = await fabricService.evaluateTransaction(
            'maintenance-channel',
            'maintenance',
            'getMaintenanceSavings',
            aircraftId,
            period
        );

        logger.info(`Retrieved savings data for: ${aircraftId}`);

        res.json({
            success: true,
            data: result,
            period,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting maintenance savings ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/maintenance/predictions/{aircraftId}:
 *   get:
 *     summary: Get predictive maintenance recommendations
 *     tags: [Maintenance]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *     responses:
 *       200:
 *         description: Predictive maintenance recommendations
 */
router.get('/predictions/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;

        logger.info(`Getting predictive maintenance for: ${aircraftId}`);

        const result = await fabricService.evaluateTransaction(
            'maintenance-channel',
            'maintenance',
            'getPredictiveMaintenanceRecommendations',
            aircraftId
        );

        logger.info(`Retrieved predictive recommendations for: ${aircraftId}`);

        res.json({
            success: true,
            data: result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting predictive maintenance ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/maintenance/overdue:
 *   get:
 *     summary: Get overdue maintenance tasks
 *     tags: [Maintenance]
 *     responses:
 *       200:
 *         description: List of overdue maintenance tasks
 */
router.get('/overdue', async (req, res, next) => {
    try {
        logger.info('Getting overdue maintenance tasks');

        const result = await fabricService.evaluateTransaction(
            'maintenance-channel',
            'maintenance',
            'getOverdueMaintenance'
        );

        logger.info(`Retrieved ${result ? result.length : 0} overdue maintenance tasks`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting overdue maintenance:', error);
        next(error);
    }
});

module.exports = router;
