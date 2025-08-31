const Joi = require('joi');
const { logger } = require('../utils/logger');

// Aircraft validation schema
const aircraftSchema = Joi.object({
    registration: Joi.string().pattern(/^[A-Z]{2}-[A-Z0-9]{3}$/).required()
        .messages({
            'string.pattern.base': 'Registration must follow format: LV-ABC'
        }),
    aircraftType: Joi.string().min(2).max(20).required(),
    manufacturer: Joi.string().min(3).max(50).required(),
    serialNumber: Joi.string().min(3).max(50).required(),
    owner: Joi.string().min(3).max(100).required(),
    operator: Joi.string().min(2).max(10).required()
});

// Maintenance validation schema
const maintenanceSchema = Joi.object({
    aircraftId: Joi.string().pattern(/^[A-Z]{2}-[A-Z0-9]{3}$/).required(),
    maintenanceType: Joi.string().valid('A-CHECK', 'B-CHECK', 'C-CHECK', 'D-CHECK', 'LINE', 'UNSCHEDULED').required(),
    scheduledDate: Joi.date().iso().min('now').required(),
    estimatedCost: Joi.number().positive().max(10000000).required(),
    estimatedDuration: Joi.number().positive().max(8760).required(), // Max 1 year in hours
    description: Joi.string().max(500).optional(),
    priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').default('MEDIUM')
});

// Flight validation schema
const flightSchema = Joi.object({
    aircraftId: Joi.string().pattern(/^[A-Z]{2}-[A-Z0-9]{3}$/).required(),
    flightNumber: Joi.string().pattern(/^[A-Z0-9]{2,7}$/).required(),
    departureAirport: Joi.string().length(3).uppercase().required(),
    arrivalAirport: Joi.string().length(3).uppercase().required(),
    scheduledDeparture: Joi.date().iso().required(),
    scheduledArrival: Joi.date().iso().greater(Joi.ref('scheduledDeparture')).required(),
    cargo: Joi.object({
        weight: Joi.number().positive().max(200000).required(), // Max 200 tons
        volume: Joi.number().positive().max(1000).required(), // Max 1000 cubic meters
        manifest: Joi.array().items(Joi.string()).max(100).required()
    }).required()
});

// IoT data validation schema
const iotDataSchema = Joi.object({
    aircraftId: Joi.string().pattern(/^[A-Z]{2}-[A-Z0-9]{3}$/).required(),
    timestamp: Joi.date().iso().required(),
    sensors: Joi.object({
        engine: Joi.object().optional(),
        navigation: Joi.object().optional(),
        systems: Joi.object().optional(),
        environmental: Joi.object().optional(),
        cargo: Joi.object().optional()
    }).required(),
    alerts: Joi.array().items(Joi.object()).optional()
});

// Generic validation middleware
const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, { abortEarly: false });
        
        if (error) {
            const validationErrors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));
            
            logger.warn('Validation failed:', {
                url: req.url,
                method: req.method,
                errors: validationErrors
            });
            
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                details: validationErrors,
                timestamp: new Date().toISOString()
            });
        }
        
        next();
    };
};

// Specific validation middlewares
const validateAircraftData = validate(aircraftSchema);
const validateMaintenanceData = validate(maintenanceSchema);
const validateFlightData = validate(flightSchema);
const validateIoTData = validate(iotDataSchema);

// Parameter validation
const validateAircraftId = (req, res, next) => {
    const { registration } = req.params;
    const { error } = Joi.string().pattern(/^[A-Z]{2}-[A-Z0-9]{3}$/).validate(registration);
    
    if (error) {
        return res.status(400).json({
            success: false,
            error: 'Invalid aircraft registration format',
            expected: 'Format: LV-ABC',
            received: registration,
            timestamp: new Date().toISOString()
        });
    }
    
    next();
};

module.exports = {
    validate,
    validateAircraftData,
    validateMaintenanceData,
    validateFlightData,
    validateIoTData,
    validateAircraftId,
    aircraftSchema,
    maintenanceSchema,
    flightSchema,
    iotDataSchema
};
