const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger } = require('../utils/logger');
const { validateFlightData, validateAircraftId } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Flight:
 *       type: object
 *       required:
 *         - aircraftId
 *         - flightNumber
 *         - departureAirport
 *         - arrivalAirport
 *         - scheduledDeparture
 *       properties:
 *         aircraftId:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *           example: 'LV-ABC'
 *         flightNumber:
 *           type: string
 *           pattern: '^[A-Z0-9]{2,7}$'
 *           example: 'AR8901'
 *         departureAirport:
 *           type: string
 *           length: 3
 *           example: 'EZE'
 *         arrivalAirport:
 *           type: string
 *           length: 3
 *           example: 'MIA'
 *         scheduledDeparture:
 *           type: string
 *           format: date-time
 *         scheduledArrival:
 *           type: string
 *           format: date-time
 *         cargo:
 *           type: object
 *           properties:
 *             weight:
 *               type: number
 *               maximum: 200000
 *               example: 98500
 *             volume:
 *               type: number
 *               maximum: 1000
 *               example: 876
 *             manifest:
 *               type: array
 *               items:
 *                 type: string
 *               example: ['ELECTRONICS', 'AUTOMOTIVE_PARTS']
 */

/**
 * @swagger
 * /api/flights/active:
 *   get:
 *     summary: Get active flights
 *     tags: [Flights]
 *     responses:
 *       200:
 *         description: List of active flights
 */
router.get('/active', async (req, res, next) => {
    try {
        logger.info('Getting active flights');

        const result = await fabricService.evaluateTransaction(
            'flights-channel',
            'flight-tracker',
            'getActiveFlights'
        );

        logger.info(`Retrieved ${result ? result.length : 0} active flights`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting active flights:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/flights:
 *   post:
 *     summary: Initiate new flight
 *     tags: [Flights]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Flight'
 *     responses:
 *       201:
 *         description: Flight initiated successfully
 */
router.post('/', validateFlightData, async (req, res, next) => {
    try {
        const { aircraftId, flightNumber, departureAirport, arrivalAirport, scheduledDeparture, scheduledArrival, cargo } = req.body;

        logger.info(`Initiating flight: ${flightNumber}`, {
            aircraftId,
            route: `${departureAirport} -> ${arrivalAirport}`,
            departure: scheduledDeparture
        });

        const result = await fabricService.submitTransaction(
            'flights-channel',
            'flight-tracker',
            'initiateFlight',
            aircraftId,
            flightNumber,
            departureAirport,
            arrivalAirport,
            scheduledDeparture,
            scheduledArrival || '',
            JSON.stringify(cargo)
        );

        logger.info(`Flight initiated successfully: ${flightNumber}`);

        res.status(201).json({
            success: true,
            data: result,
            message: 'Flight initiated successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error initiating flight ${req.body.flightNumber}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/flights/{id}:
 *   put:
 *     summary: Update flight data
 *     tags: [Flights]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [SCHEDULED, BOARDING, DEPARTED, ENROUTE, ARRIVED, CANCELLED]
 *               currentLocation:
 *                 type: object
 *                 properties:
 *                   latitude:
 *                     type: number
 *                   longitude:
 *                     type: number
 *                   altitude:
 *                     type: number
 *               actualDeparture:
 *                 type: string
 *                 format: date-time
 *               actualArrival:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Flight updated successfully
 */
router.put('/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, currentLocation, actualDeparture, actualArrival } = req.body;

        logger.info(`Updating flight: ${id}`, { status, currentLocation });

        const result = await fabricService.submitTransaction(
            'flights-channel',
            'flight-tracker',
            'updateFlightData',
            id,
            status || '',
            JSON.stringify(currentLocation || {}),
            actualDeparture || '',
            actualArrival || ''
        );

        logger.info(`Flight updated successfully: ${id}`);

        res.json({
            success: true,
            data: result,
            message: 'Flight updated successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error updating flight ${req.params.id}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/flights/{id}/complete:
 *   put:
 *     summary: Complete flight
 *     tags: [Flights]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - actualArrival
 *               - fuelUsed
 *               - flightHours
 *             properties:
 *               actualArrival:
 *                 type: string
 *                 format: date-time
 *               fuelUsed:
 *                 type: number
 *                 minimum: 0
 *               flightHours:
 *                 type: number
 *                 minimum: 0
 *               notes:
 *                 type: string
 *                 maxLength: 500
 *     responses:
 *       200:
 *         description: Flight completed successfully
 */
router.put('/:id/complete', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { actualArrival, fuelUsed, flightHours, notes = '' } = req.body;

        if (!actualArrival || !fuelUsed || !flightHours) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: actualArrival, fuelUsed, flightHours',
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Completing flight: ${id}`, {
            actualArrival,
            fuelUsed,
            flightHours
        });

        const result = await fabricService.submitTransaction(
            'flights-channel',
            'flight-tracker',
            'completeFlight',
            id,
            actualArrival,
            fuelUsed.toString(),
            flightHours.toString(),
            notes
        );

        logger.info(`Flight completed successfully: ${id}`);

        res.json({
            success: true,
            data: result,
            message: 'Flight completed successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error completing flight ${req.params.id}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/flights/history/{aircraftId}:
 *   get:
 *     summary: Get flight history for aircraft
 *     tags: [Flights]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *     responses:
 *       200:
 *         description: Flight history
 */
router.get('/history/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const { limit = 50, offset = 0 } = req.query;

        logger.info(`Getting flight history for: ${aircraftId}`);

        const result = await fabricService.evaluateTransaction(
            'flights-channel',
            'flight-tracker',
            'getFlightHistory',
            aircraftId,
            limit.toString(),
            offset.toString()
        );

        logger.info(`Retrieved flight history for: ${aircraftId}`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            limit: parseInt(limit),
            offset: parseInt(offset),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting flight history ${req.params.aircraftId}:`, error);
        next(error);
    }
});

module.exports = router;
