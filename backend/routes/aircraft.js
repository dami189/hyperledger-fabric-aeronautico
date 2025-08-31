const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger } = require('../utils/logger');
const { validateAircraftData, validateAircraftId } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Aircraft:
 *       type: object
 *       required:
 *         - registration
 *         - aircraftType
 *         - manufacturer
 *         - serialNumber
 *         - owner
 *         - operator
 *       properties:
 *         registration:
 *           type: string
 *           description: Aircraft registration number
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *           example: 'LV-ABC'
 *         aircraftType:
 *           type: string
 *           description: Type of aircraft
 *           example: 'B777F'
 *         manufacturer:
 *           type: string
 *           description: Aircraft manufacturer
 *           example: 'Boeing'
 *         serialNumber:
 *           type: string
 *           description: Manufacturing serial number
 *           example: 'B777F-003-2024'
 *         owner:
 *           type: string
 *           description: Aircraft owner
 *           example: 'Aerolíneas Argentinas Cargo'
 *         operator:
 *           type: string
 *           description: Aircraft operator
 *           example: 'AAC'
 */

/**
 * @swagger
 * /api/aircraft:
 *   get:
 *     summary: Get all registered aircraft
 *     tags: [Aircraft]
 *     responses:
 *       200:
 *         description: List of all registered aircraft
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Aircraft'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */
router.get('/', async (req, res, next) => {
    try {
        logger.info('Getting all registered aircraft');
        
        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getRegisteredAircraft'
        );

        logger.info(`Retrieved ${result ? result.length : 0} aircraft`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting aircraft list:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/aircraft/{registration}:
 *   get:
 *     summary: Get aircraft by registration
 *     tags: [Aircraft]
 *     parameters:
 *       - in: path
 *         name: registration
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *         description: Aircraft registration number
 *         example: 'LV-ABC'
 *     responses:
 *       200:
 *         description: Aircraft details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Aircraft'
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Aircraft not found
 */
router.get('/:registration', validateAircraftId, async (req, res, next) => {
    try {
        const { registration } = req.params;
        logger.info(`Getting aircraft details for: ${registration}`);
        
        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getAircraft',
            registration
        );

        if (!result) {
            logger.warn(`Aircraft not found: ${registration}`);
            return res.status(404).json({
                success: false,
                error: 'Aircraft not found',
                registration,
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Retrieved aircraft details for: ${registration}`);

        res.json({
            success: true,
            data: result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting aircraft ${req.params.registration}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/aircraft:
 *   post:
 *     summary: Register new aircraft
 *     tags: [Aircraft]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Aircraft'
 *     responses:
 *       201:
 *         description: Aircraft registered successfully
 *       400:
 *         description: Invalid input data
 *       409:
 *         description: Aircraft already exists
 */
router.post('/', validateAircraftData, async (req, res, next) => {
    try {
        const { registration, aircraftType, manufacturer, serialNumber, owner, operator } = req.body;
        
        logger.info(`Registering new aircraft: ${registration}`);

        const result = await fabricService.submitTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'registerAircraft',
            registration,
            aircraftType,
            manufacturer,
            serialNumber,
            owner,
            operator
        );

        logger.info(`Aircraft registered successfully: ${registration}`);

        res.status(201).json({
            success: true,
            data: result,
            message: 'Aircraft registered successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        if (error.message.includes('already exists')) {
            logger.warn(`Attempted to register existing aircraft: ${req.body.registration}`);
            return res.status(409).json({
                success: false,
                error: 'Aircraft already exists',
                registration: req.body.registration,
                timestamp: new Date().toISOString()
            });
        }
        logger.error(`Error registering aircraft ${req.body.registration}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/aircraft/{registration}/status:
 *   put:
 *     summary: Update aircraft status
 *     tags: [Aircraft]
 *     parameters:
 *       - in: path
 *         name: registration
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *         description: Aircraft registration number
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [OPERATIONAL, MAINTENANCE, GROUNDED, INFLIGHT]
 *               reason:
 *                 type: string
 *                 maxLength: 200
 *               location:
 *                 type: string
 *                 maxLength: 50
 *     responses:
 *       200:
 *         description: Status updated successfully
 */
router.put('/:registration/status', validateAircraftId, async (req, res, next) => {
    try {
        const { registration } = req.params;
        const { status, reason = '', location = '' } = req.body;

        // Validate status
        const validStatuses = ['OPERATIONAL', 'MAINTENANCE', 'GROUNDED', 'INFLIGHT'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status',
                validStatuses,
                received: status,
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Updating aircraft status: ${registration} -> ${status}`);

        const result = await fabricService.submitTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'updateAircraftStatus',
            registration,
            status,
            reason,
            location
        );

        logger.info(`Aircraft status updated successfully: ${registration} -> ${status}`);

        res.json({
            success: true,
            data: result,
            message: 'Aircraft status updated successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error updating aircraft status ${req.params.registration}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/aircraft/{registration}/history:
 *   get:
 *     summary: Get aircraft history
 *     tags: [Aircraft]
 *     parameters:
 *       - in: path
 *         name: registration
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *         description: Aircraft registration number
 *     responses:
 *       200:
 *         description: Aircraft history
 */
router.get('/:registration/history', validateAircraftId, async (req, res, next) => {
    try {
        const { registration } = req.params;
        logger.info(`Getting aircraft history for: ${registration}`);

        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getAircraftHistory',
            registration
        );

        logger.info(`Retrieved history for aircraft: ${registration}`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting aircraft history ${req.params.registration}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/aircraft/status/{status}:
 *   get:
 *     summary: Get aircraft by status
 *     tags: [Aircraft]
 *     parameters:
 *       - in: path
 *         name: status
 *         schema:
 *           type: string
 *           enum: [OPERATIONAL, MAINTENANCE, GROUNDED, INFLIGHT]
 *         required: true
 *         description: Aircraft status
 *     responses:
 *       200:
 *         description: Aircraft list filtered by status
 */
router.get('/status/:status', async (req, res, next) => {
    try {
        const { status } = req.params;
        
        // Validate status
        const validStatuses = ['OPERATIONAL', 'MAINTENANCE', 'GROUNDED', 'INFLIGHT'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status',
                validStatuses,
                received: status,
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Getting aircraft by status: ${status}`);

        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getAircraftByStatus',
            status
        );

        logger.info(`Retrieved ${result ? result.length : 0} aircraft with status: ${status}`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            status: status,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting aircraft by status ${req.params.status}:`, error);
        next(error);
    }
});

module.exports = router;
