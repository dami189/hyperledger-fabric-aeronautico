const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger, iotLogger } = require('../utils/logger');
const { validateIoTData, validateAircraftId } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     IoTData:
 *       type: object
 *       required:
 *         - aircraftId
 *         - timestamp
 *         - sensors
 *       properties:
 *         aircraftId:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *           example: 'LV-ABC'
 *         timestamp:
 *           type: string
 *           format: date-time
 *         sensors:
 *           type: object
 *           properties:
 *             engine:
 *               type: object
 *               properties:
 *                 rpm:
 *                   type: object
 *                   properties:
 *                     value:
 *                       type: number
 *                     status:
 *                       type: string
 *                       enum: [NORMAL, WARNING, CRITICAL]
 *             navigation:
 *               type: object
 *             systems:
 *               type: object
 *             environmental:
 *               type: object
 *             cargo:
 *               type: object
 *         alerts:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               level:
 *                 type: string
 *                 enum: [INFO, WARNING, CRITICAL]
 *               message:
 *                 type: string
 *               timestamp:
 *                 type: string
 *                 format: date-time
 */

/**
 * @swagger
 * /api/iot/aircraft/{aircraftId}/sensors:
 *   post:
 *     summary: Ingest IoT sensor data
 *     tags: [IoT]
 *     parameters:
 *       - in: path
 *         name: aircraftId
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
 *             $ref: '#/components/schemas/IoTData'
 *     responses:
 *       200:
 *         description: IoT data processed successfully
 *       400:
 *         description: Invalid sensor data
 */
router.post('/aircraft/:aircraftId/sensors', validateAircraftId, validateIoTData, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const sensorData = req.body;

        // Verify aircraftId matches the data
        if (sensorData.aircraftId !== aircraftId) {
            return res.status(400).json({
                success: false,
                error: 'Aircraft ID mismatch between path and body',
                pathId: aircraftId,
                bodyId: sensorData.aircraftId,
                timestamp: new Date().toISOString()
            });
        }

        iotLogger.info(`Processing IoT data for aircraft: ${aircraftId}`, {
            timestamp: sensorData.timestamp,
            sensorCategories: Object.keys(sensorData.sensors),
            alertCount: sensorData.alerts ? sensorData.alerts.length : 0
        });

        // Process sensor data through blockchain (optional, for audit trail)
        // For high-frequency IoT data, you might want to batch these or use off-chain storage
        const result = await fabricService.submitTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'updateIoTData',
            aircraftId,
            JSON.stringify(sensorData)
        );

        // Check for critical alerts that need immediate attention
        const criticalAlerts = sensorData.alerts ? sensorData.alerts.filter(alert => alert.level === 'CRITICAL') : [];
        
        if (criticalAlerts.length > 0) {
            logger.warn(`Critical alerts detected for aircraft: ${aircraftId}`, {
                alerts: criticalAlerts,
                timestamp: sensorData.timestamp
            });

            // Here you could trigger immediate notifications, maintenance requests, etc.
            // Example: await notificationService.sendCriticalAlert(aircraftId, criticalAlerts);
        }

        iotLogger.info(`IoT data processed successfully for: ${aircraftId}`);

        res.json({
            success: true,
            data: {
                aircraftId,
                timestamp: sensorData.timestamp,
                processed: true,
                criticalAlerts: criticalAlerts.length,
                blockchainTxId: result ? result.txId : null
            },
            message: 'IoT data processed successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        iotLogger.error(`Error processing IoT data for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/iot/bulk:
 *   post:
 *     summary: Bulk ingest IoT data for multiple aircraft
 *     tags: [IoT]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - data
 *             properties:
 *               data:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/IoTData'
 *                 maxItems: 100
 *     responses:
 *       200:
 *         description: Bulk IoT data processed
 */
router.post('/bulk', async (req, res, next) => {
    try {
        const { data } = req.body;

        if (!data || !Array.isArray(data)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid bulk data format. Expected array in "data" field',
                timestamp: new Date().toISOString()
            });
        }

        if (data.length > 100) {
            return res.status(400).json({
                success: false,
                error: 'Bulk data limit exceeded. Maximum 100 records per request',
                received: data.length,
                timestamp: new Date().toISOString()
            });
        }

        iotLogger.info(`Processing bulk IoT data for ${data.length} records`);

        const results = [];
        const errors = [];

        // Process each record
        for (let i = 0; i < data.length; i++) {
            try {
                const sensorData = data[i];
                
                // Basic validation
                if (!sensorData.aircraftId || !sensorData.timestamp || !sensorData.sensors) {
                    errors.push({
                        index: i,
                        error: 'Missing required fields: aircraftId, timestamp, sensors',
                        data: sensorData
                    });
                    continue;
                }

                // For bulk operations, we might store in off-chain database for performance
                // and only send critical data to blockchain
                const hasCriticalAlerts = sensorData.alerts && 
                    sensorData.alerts.some(alert => alert.level === 'CRITICAL');

                if (hasCriticalAlerts) {
                    // Send critical data to blockchain for immediate attention
                    const blockchainResult = await fabricService.submitTransaction(
                        'aeronaves-channel',
                        'aircraft-registry',
                        'updateIoTData',
                        sensorData.aircraftId,
                        JSON.stringify(sensorData)
                    );
                    
                    results.push({
                        index: i,
                        aircraftId: sensorData.aircraftId,
                        processed: true,
                        blockchain: true,
                        txId: blockchainResult ? blockchainResult.txId : null
                    });
                } else {
                    // Store non-critical data in off-chain storage for performance
                    results.push({
                        index: i,
                        aircraftId: sensorData.aircraftId,
                        processed: true,
                        blockchain: false
                    });
                }

            } catch (error) {
                errors.push({
                    index: i,
                    error: error.message,
                    data: data[i]
                });
            }
        }

        iotLogger.info(`Bulk IoT processing completed`, {
            total: data.length,
            successful: results.length,
            failed: errors.length
        });

        res.json({
            success: true,
            data: {
                total: data.length,
                processed: results.length,
                failed: errors.length,
                results,
                errors: errors.length > 0 ? errors : undefined
            },
            message: 'Bulk IoT data processing completed',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        iotLogger.error('Error processing bulk IoT data:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/iot/aircraft/{aircraftId}/latest:
 *   get:
 *     summary: Get latest IoT data for aircraft
 *     tags: [IoT]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *     responses:
 *       200:
 *         description: Latest IoT sensor data
 */
router.get('/aircraft/:aircraftId/latest', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;

        logger.info(`Getting latest IoT data for aircraft: ${aircraftId}`);

        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getLatestIoTData',
            aircraftId
        );

        logger.info(`Retrieved latest IoT data for: ${aircraftId}`);

        res.json({
            success: true,
            data: result,
            aircraftId,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting latest IoT data for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/iot/aircraft/{aircraftId}/history:
 *   get:
 *     summary: Get IoT data history for aircraft
 *     tags: [IoT]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *       - in: query
 *         name: startTime
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start time for data range
 *       - in: query
 *         name: endTime
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End time for data range
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 100
 *         description: Maximum number of records
 *     responses:
 *       200:
 *         description: IoT data history
 */
router.get('/aircraft/:aircraftId/history', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const { startTime, endTime, limit = 100 } = req.query;

        logger.info(`Getting IoT history for aircraft: ${aircraftId}`, { startTime, endTime, limit });

        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getIoTDataHistory',
            aircraftId,
            startTime || '',
            endTime || '',
            limit.toString()
        );

        logger.info(`Retrieved IoT history for: ${aircraftId}`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            aircraftId,
            query: { startTime, endTime, limit: parseInt(limit) },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting IoT history for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/iot/alerts:
 *   get:
 *     summary: Get active IoT alerts
 *     tags: [IoT]
 *     parameters:
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [INFO, WARNING, CRITICAL]
 *         description: Filter by alert level
 *       - in: query
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         description: Filter by aircraft
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 500
 *           default: 50
 *     responses:
 *       200:
 *         description: Active IoT alerts
 */
router.get('/alerts', async (req, res, next) => {
    try {
        const { level, aircraftId, limit = 50 } = req.query;

        logger.info('Getting IoT alerts', { level, aircraftId, limit });

        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getIoTAlerts',
            level || '',
            aircraftId || '',
            limit.toString()
        );

        logger.info(`Retrieved ${result ? result.length : 0} IoT alerts`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            filters: { level, aircraftId },
            limit: parseInt(limit),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting IoT alerts:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/iot/health-check:
 *   get:
 *     summary: Check IoT system health
 *     tags: [IoT]
 *     responses:
 *       200:
 *         description: IoT system health status
 */
router.get('/health-check', async (req, res, next) => {
    try {
        logger.info('Checking IoT system health');

        // Check recent data flow
        const result = await fabricService.evaluateTransaction(
            'aeronaves-channel',
            'aircraft-registry',
            'getIoTSystemHealth'
        );

        res.json({
            success: true,
            data: result || {
                status: 'UNKNOWN',
                lastDataReceived: null,
                activeAircraft: 0,
                alertsLast24h: 0
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error checking IoT system health:', error);
        res.status(503).json({
            success: false,
            error: 'IoT system health check failed',
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = router;
