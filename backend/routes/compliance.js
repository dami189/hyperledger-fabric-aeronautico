const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger } = require('../utils/logger');
const { validateAircraftId } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     ComplianceCheck:
 *       type: object
 *       properties:
 *         aircraftId:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         status:
 *           type: string
 *           enum: [COMPLIANT, NON_COMPLIANT, PENDING_REVIEW]
 *         regulations:
 *           type: object
 *           properties:
 *             ANAC:
 *               type: object
 *             FAA:
 *               type: object
 *             ICAO:
 *               type: object
 *             EASA:
 *               type: object
 *         lastChecked:
 *           type: string
 *           format: date-time
 *         nextReview:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/compliance/fleet:
 *   get:
 *     summary: Get fleet compliance overview
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Fleet compliance statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalAircraft:
 *                       type: integer
 *                     compliantAircraft:
 *                       type: integer
 *                     nonCompliantAircraft:
 *                       type: integer
 *                     pendingReview:
 *                       type: integer
 *                     complianceRate:
 *                       type: number
 *                     criticalIssues:
 *                       type: integer
 */
router.get('/fleet', async (req, res, next) => {
    try {
        logger.info('Getting fleet compliance overview');

        const result = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'getFleetComplianceOverview'
        );

        logger.info('Retrieved fleet compliance overview');

        res.json({
            success: true,
            data: result || {
                totalAircraft: 0,
                compliantAircraft: 0,
                nonCompliantAircraft: 0,
                pendingReview: 0,
                complianceRate: 0,
                criticalIssues: 0
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting fleet compliance:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/compliance/check/{aircraftId}:
 *   get:
 *     summary: Check individual aircraft compliance
 *     tags: [Compliance]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *         description: Aircraft registration number
 *     responses:
 *       200:
 *         description: Aircraft compliance status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/ComplianceCheck'
 */
router.get('/check/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        logger.info(`Checking compliance for aircraft: ${aircraftId}`);

        const result = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'checkAircraftCompliance',
            aircraftId
        );

        if (!result) {
            return res.status(404).json({
                success: false,
                error: 'Aircraft compliance data not found',
                aircraftId,
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Compliance check completed for: ${aircraftId}`);

        res.json({
            success: true,
            data: result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error checking compliance for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/compliance/violations:
 *   get:
 *     summary: Get compliance violations
 *     tags: [Compliance]
 *     parameters:
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *           enum: [CRITICAL, HIGH, MEDIUM, LOW]
 *         description: Filter by violation severity
 *       - in: query
 *         name: regulation
 *         schema:
 *           type: string
 *           enum: [ANAC, FAA, ICAO, EASA]
 *         description: Filter by regulation authority
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [OPEN, RESOLVED, IN_PROGRESS]
 *         description: Filter by violation status
 *     responses:
 *       200:
 *         description: List of compliance violations
 */
router.get('/violations', async (req, res, next) => {
    try {
        const { severity, regulation, status } = req.query;
        
        logger.info('Getting compliance violations', { severity, regulation, status });

        const result = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'getComplianceViolations',
            severity || '',
            regulation || '',
            status || ''
        );

        logger.info(`Retrieved ${result ? result.length : 0} compliance violations`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            filters: { severity, regulation, status },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting compliance violations:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/compliance/violations:
 *   post:
 *     summary: Report compliance violation
 *     tags: [Compliance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - aircraftId
 *               - regulationAuthority
 *               - violationType
 *               - severity
 *               - description
 *             properties:
 *               aircraftId:
 *                 type: string
 *                 pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *               regulationAuthority:
 *                 type: string
 *                 enum: [ANAC, FAA, ICAO, EASA]
 *               violationType:
 *                 type: string
 *                 maxLength: 100
 *               severity:
 *                 type: string
 *                 enum: [CRITICAL, HIGH, MEDIUM, LOW]
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *               reportedBy:
 *                 type: string
 *                 maxLength: 100
 *     responses:
 *       201:
 *         description: Violation reported successfully
 */
router.post('/violations', async (req, res, next) => {
    try {
        const { aircraftId, regulationAuthority, violationType, severity, description, reportedBy } = req.body;

        // Validate required fields
        if (!aircraftId || !regulationAuthority || !violationType || !severity || !description) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                required: ['aircraftId', 'regulationAuthority', 'violationType', 'severity', 'description'],
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Reporting compliance violation for: ${aircraftId}`, {
            authority: regulationAuthority,
            type: violationType,
            severity
        });

        const result = await fabricService.submitTransaction(
            'compliance-channel',
            'compliance-check',
            'reportViolation',
            aircraftId,
            regulationAuthority,
            violationType,
            severity,
            description,
            reportedBy || 'System'
        );

        logger.info(`Compliance violation reported for: ${aircraftId}`);

        res.status(201).json({
            success: true,
            data: result,
            message: 'Compliance violation reported successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error reporting violation for ${req.body.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/compliance/report:
 *   get:
 *     summary: Generate compliance report
 *     tags: [Compliance]
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [weekly, monthly, quarterly, yearly]
 *           default: monthly
 *         description: Report period
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [json, summary]
 *           default: json
 *         description: Report format
 *     responses:
 *       200:
 *         description: Compliance report
 */
router.get('/report', async (req, res, next) => {
    try {
        const { period = 'monthly', format = 'json' } = req.query;

        logger.info(`Generating compliance report`, { period, format });

        const result = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'generateComplianceReport',
            period,
            format
        );

        logger.info(`Compliance report generated for period: ${period}`);

        res.json({
            success: true,
            data: result,
            period,
            format,
            generatedAt: new Date().toISOString(),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error generating compliance report:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/compliance/audit-trail/{aircraftId}:
 *   get:
 *     summary: Get compliance audit trail for aircraft
 *     tags: [Compliance]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for audit trail
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for audit trail
 *     responses:
 *       200:
 *         description: Compliance audit trail
 */
router.get('/audit-trail/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const { startDate, endDate } = req.query;

        logger.info(`Getting compliance audit trail for: ${aircraftId}`, { startDate, endDate });

        const result = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'getComplianceAuditTrail',
            aircraftId,
            startDate || '',
            endDate || ''
        );

        logger.info(`Retrieved audit trail for: ${aircraftId}`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            aircraftId,
            period: { startDate, endDate },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting audit trail for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/compliance/upcoming-reviews:
 *   get:
 *     summary: Get upcoming compliance reviews
 *     tags: [Compliance]
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 365
 *           default: 30
 *         description: Number of days to look ahead
 *     responses:
 *       200:
 *         description: Upcoming compliance reviews
 */
router.get('/upcoming-reviews', async (req, res, next) => {
    try {
        const { days = 30 } = req.query;

        logger.info(`Getting upcoming compliance reviews for next ${days} days`);

        const result = await fabricService.evaluateTransaction(
            'compliance-channel',
            'compliance-check',
            'getUpcomingComplianceReviews',
            days.toString()
        );

        logger.info(`Retrieved ${result ? result.length : 0} upcoming reviews`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            lookAheadDays: parseInt(days),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting upcoming compliance reviews:', error);
        next(error);
    }
});

module.exports = router;
