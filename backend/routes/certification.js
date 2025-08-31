const express = require('express');
const router = express.Router();
const fabricService = require('../services/fabricService');
const { logger } = require('../utils/logger');
const { validateAircraftId } = require('../middleware/validation');

/**
 * @swagger
 * components:
 *   schemas:
 *     Certificate:
 *       type: object
 *       required:
 *         - aircraftId
 *         - certificateType
 *         - issuingAuthority
 *       properties:
 *         aircraftId:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *           example: 'LV-ABC'
 *         certificateType:
 *           type: string
 *           enum: [AIRWORTHINESS, REGISTRATION, INSURANCE, NOISE, RADIO, EXPORT, IMPORT]
 *           example: 'AIRWORTHINESS'
 *         issuingAuthority:
 *           type: string
 *           enum: [ANAC, FAA, ICAO, EASA]
 *           example: 'ANAC'
 *         issueDate:
 *           type: string
 *           format: date
 *         expiryDate:
 *           type: string
 *           format: date
 *         status:
 *           type: string
 *           enum: [VALID, EXPIRED, SUSPENDED, REVOKED, PENDING]
 *         conditions:
 *           type: array
 *           items:
 *             type: string
 *         relatedDocuments:
 *           type: array
 *           items:
 *             type: string
 */

/**
 * @swagger
 * /api/certificates/{aircraftId}:
 *   get:
 *     summary: Get all certificates for an aircraft
 *     tags: [Certificates]
 *     parameters:
 *       - in: path
 *         name: aircraftId
 *         schema:
 *           type: string
 *           pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *         required: true
 *         description: Aircraft registration number
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [VALID, EXPIRED, SUSPENDED, REVOKED, PENDING]
 *         description: Filter by certificate status
 *     responses:
 *       200:
 *         description: List of aircraft certificates
 */
router.get('/:aircraftId', validateAircraftId, async (req, res, next) => {
    try {
        const { aircraftId } = req.params;
        const { status } = req.query;

        logger.info(`Getting certificates for aircraft: ${aircraftId}`, { status });

        const result = await fabricService.evaluateTransaction(
            'certification-channel',
            'certification',
            'getAircraftCertificates',
            aircraftId,
            status || ''
        );

        logger.info(`Retrieved ${result ? result.length : 0} certificates for: ${aircraftId}`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            aircraftId,
            filter: { status },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting certificates for ${req.params.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/certificates:
 *   post:
 *     summary: Issue new certificate
 *     tags: [Certificates]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - aircraftId
 *               - certificateType
 *               - issuingAuthority
 *               - issueDate
 *               - expiryDate
 *             properties:
 *               aircraftId:
 *                 type: string
 *                 pattern: '^[A-Z]{2}-[A-Z0-9]{3}$'
 *               certificateType:
 *                 type: string
 *                 enum: [AIRWORTHINESS, REGISTRATION, INSURANCE, NOISE, RADIO, EXPORT, IMPORT]
 *               issuingAuthority:
 *                 type: string
 *                 enum: [ANAC, FAA, ICAO, EASA]
 *               issueDate:
 *                 type: string
 *                 format: date
 *               expiryDate:
 *                 type: string
 *                 format: date
 *               conditions:
 *                 type: array
 *                 items:
 *                   type: string
 *               relatedDocuments:
 *                 type: array
 *                 items:
 *                   type: string
 *               issuedBy:
 *                 type: string
 *                 maxLength: 100
 *     responses:
 *       201:
 *         description: Certificate issued successfully
 */
router.post('/', async (req, res, next) => {
    try {
        const { 
            aircraftId, 
            certificateType, 
            issuingAuthority, 
            issueDate, 
            expiryDate, 
            conditions = [], 
            relatedDocuments = [],
            issuedBy = 'System'
        } = req.body;

        // Validate required fields
        if (!aircraftId || !certificateType || !issuingAuthority || !issueDate || !expiryDate) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields',
                required: ['aircraftId', 'certificateType', 'issuingAuthority', 'issueDate', 'expiryDate'],
                timestamp: new Date().toISOString()
            });
        }

        // Validate certificate type
        const validTypes = ['AIRWORTHINESS', 'REGISTRATION', 'INSURANCE', 'NOISE', 'RADIO', 'EXPORT', 'IMPORT'];
        if (!validTypes.includes(certificateType)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid certificate type',
                validTypes,
                received: certificateType,
                timestamp: new Date().toISOString()
            });
        }

        // Validate issuing authority
        const validAuthorities = ['ANAC', 'FAA', 'ICAO', 'EASA'];
        if (!validAuthorities.includes(issuingAuthority)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid issuing authority',
                validAuthorities,
                received: issuingAuthority,
                timestamp: new Date().toISOString()
            });
        }

        // Validate dates
        const issueDateTime = new Date(issueDate);
        const expiryDateTime = new Date(expiryDate);
        
        if (expiryDateTime <= issueDateTime) {
            return res.status(400).json({
                success: false,
                error: 'Expiry date must be after issue date',
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Issuing certificate for aircraft: ${aircraftId}`, {
            type: certificateType,
            authority: issuingAuthority,
            issueDate,
            expiryDate
        });

        const result = await fabricService.submitTransaction(
            'certification-channel',
            'certification',
            'issueCertificate',
            aircraftId,
            certificateType,
            issuingAuthority,
            issueDate,
            expiryDate,
            JSON.stringify(conditions),
            JSON.stringify(relatedDocuments),
            issuedBy
        );

        logger.info(`Certificate issued successfully for: ${aircraftId}`);

        res.status(201).json({
            success: true,
            data: result,
            message: 'Certificate issued successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error issuing certificate for ${req.body.aircraftId}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/certificates/{id}/renew:
 *   put:
 *     summary: Renew certificate
 *     tags: [Certificates]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Certificate ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newExpiryDate
 *             properties:
 *               newExpiryDate:
 *                 type: string
 *                 format: date
 *               renewedBy:
 *                 type: string
 *                 maxLength: 100
 *               conditions:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Certificate renewed successfully
 */
router.put('/:id/renew', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { newExpiryDate, renewedBy = 'System', conditions = [] } = req.body;

        if (!newExpiryDate) {
            return res.status(400).json({
                success: false,
                error: 'Missing required field: newExpiryDate',
                timestamp: new Date().toISOString()
            });
        }

        // Validate that new expiry date is in the future
        const newExpiryDateTime = new Date(newExpiryDate);
        if (newExpiryDateTime <= new Date()) {
            return res.status(400).json({
                success: false,
                error: 'New expiry date must be in the future',
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Renewing certificate: ${id}`, { newExpiryDate, renewedBy });

        const result = await fabricService.submitTransaction(
            'certification-channel',
            'certification',
            'renewCertificate',
            id,
            newExpiryDate,
            renewedBy,
            JSON.stringify(conditions)
        );

        logger.info(`Certificate renewed successfully: ${id}`);

        res.json({
            success: true,
            data: result,
            message: 'Certificate renewed successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error renewing certificate ${req.params.id}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/certificates/{id}/validate:
 *   get:
 *     summary: Validate certificate
 *     tags: [Certificates]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Certificate ID
 *     responses:
 *       200:
 *         description: Certificate validation result
 */
router.get('/:id/validate', async (req, res, next) => {
    try {
        const { id } = req.params;

        logger.info(`Validating certificate: ${id}`);

        const result = await fabricService.evaluateTransaction(
            'certification-channel',
            'certification',
            'validateCertificate',
            id
        );

        logger.info(`Certificate validation completed: ${id}`);

        res.json({
            success: true,
            data: result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error validating certificate ${req.params.id}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/certificates/expiring:
 *   get:
 *     summary: Get expiring certificates
 *     tags: [Certificates]
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 365
 *           default: 30
 *         description: Number of days to look ahead
 *       - in: query
 *         name: certificateType
 *         schema:
 *           type: string
 *           enum: [AIRWORTHINESS, REGISTRATION, INSURANCE, NOISE, RADIO, EXPORT, IMPORT]
 *         description: Filter by certificate type
 *     responses:
 *       200:
 *         description: List of expiring certificates
 */
router.get('/expiring', async (req, res, next) => {
    try {
        const { days = 30, certificateType } = req.query;

        logger.info(`Getting expiring certificates`, { days, certificateType });

        const result = await fabricService.evaluateTransaction(
            'certification-channel',
            'certification',
            'getExpiringCertificates',
            days.toString(),
            certificateType || ''
        );

        logger.info(`Retrieved ${result ? result.length : 0} expiring certificates`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            lookAheadDays: parseInt(days),
            filter: { certificateType },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error('Error getting expiring certificates:', error);
        next(error);
    }
});

/**
 * @swagger
 * /api/certificates/{id}/revoke:
 *   put:
 *     summary: Revoke certificate
 *     tags: [Certificates]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Certificate ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *               revokedBy:
 *                 type: string
 *                 maxLength: 100
 *     responses:
 *       200:
 *         description: Certificate revoked successfully
 */
router.put('/:id/revoke', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { reason, revokedBy = 'System' } = req.body;

        if (!reason) {
            return res.status(400).json({
                success: false,
                error: 'Missing required field: reason',
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Revoking certificate: ${id}`, { reason, revokedBy });

        const result = await fabricService.submitTransaction(
            'certification-channel',
            'certification',
            'revokeCertificate',
            id,
            reason,
            revokedBy
        );

        logger.info(`Certificate revoked successfully: ${id}`);

        res.json({
            success: true,
            data: result,
            message: 'Certificate revoked successfully',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error revoking certificate ${req.params.id}:`, error);
        next(error);
    }
});

/**
 * @swagger
 * /api/certificates/authority/{authority}:
 *   get:
 *     summary: Get certificates by issuing authority
 *     tags: [Certificates]
 *     parameters:
 *       - in: path
 *         name: authority
 *         schema:
 *           type: string
 *           enum: [ANAC, FAA, ICAO, EASA]
 *         required: true
 *         description: Issuing authority
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [VALID, EXPIRED, SUSPENDED, REVOKED, PENDING]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: Certificates by authority
 */
router.get('/authority/:authority', async (req, res, next) => {
    try {
        const { authority } = req.params;
        const { status } = req.query;

        // Validate authority
        const validAuthorities = ['ANAC', 'FAA', 'ICAO', 'EASA'];
        if (!validAuthorities.includes(authority)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid authority',
                validAuthorities,
                received: authority,
                timestamp: new Date().toISOString()
            });
        }

        logger.info(`Getting certificates by authority: ${authority}`, { status });

        const result = await fabricService.evaluateTransaction(
            'certification-channel',
            'certification',
            'getCertificatesByAuthority',
            authority,
            status || ''
        );

        logger.info(`Retrieved ${result ? result.length : 0} certificates for authority: ${authority}`);

        res.json({
            success: true,
            data: result || [],
            count: result ? result.length : 0,
            authority,
            filter: { status },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error getting certificates for authority ${req.params.authority}:`, error);
        next(error);
    }
});

module.exports = router;
