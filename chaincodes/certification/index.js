'use strict';

const { Contract } = require('fabric-contract-api');

class CertificationContract extends Contract {

    async initLedger(ctx) {
        console.info('============= START : Initialize Certification Ledger ===========');
        
        // Datos iniciales de certificaciones
        const certifications = [
            {
                id: 'CERT-001',
                aircraftId: 'LV-ABC',
                certificationType: 'AIRWORTHINESS_CERTIFICATE',
                certificateNumber: 'AWC-LV-ABC-2024-001',
                issuingAuthority: 'ANAC',
                issuedDate: '2024-01-15T09:00:00Z',
                expirationDate: '2025-01-15T09:00:00Z',
                status: 'ACTIVE',
                scope: 'COMMERCIAL_CARGO_OPERATIONS',
                conditions: [
                    'Valid for cargo operations only',
                    'Maximum takeoff weight: 347,815 kg',
                    'Regular maintenance program compliance required'
                ],
                prerequisites: [
                    'Valid registration certificate',
                    'Approved maintenance program',
                    'Insurance coverage verification'
                ],
                relatedDocuments: [
                    'REG-LV-ABC-2024.pdf',
                    'MAINT-PROG-ABC-2024.pdf',
                    'INSURANCE-ABC-2024.pdf'
                ],
                inspectionHistory: [
                    {
                        date: '2024-01-10T14:00:00Z',
                        inspector: 'INSP-001',
                        type: 'INITIAL_CERTIFICATION',
                        result: 'PASSED',
                        notes: 'All systems operational, documentation complete'
                    }
                ],
                renewalHistory: [],
                suspensions: [],
                modifications: [],
                issuedBy: 'CERT-AUTHORITY-ANAC-001',
                validatedBy: 'VAL-INSP-001',
                digitalSignature: 'SHA256:a1b2c3d4e5f6...',
                blockchainHash: 'HASH-CERT-001-2024',
                createdDate: '2024-01-15T09:00:00Z',
                lastUpdate: '2024-01-15T09:00:00Z'
            },
            {
                id: 'CERT-002',
                aircraftId: 'LV-ABC',
                certificationType: 'NOISE_COMPLIANCE_CERTIFICATE',
                certificateNumber: 'NCC-LV-ABC-2024-001',
                issuingAuthority: 'ICAO',
                issuedDate: '2024-02-20T11:30:00Z',
                expirationDate: '2027-02-20T11:30:00Z',
                status: 'ACTIVE',
                scope: 'INTERNATIONAL_OPERATIONS',
                conditions: [
                    'Noise levels comply with ICAO Annex 16 Chapter 4',
                    'Valid for all international routes',
                    'Periodic noise monitoring required'
                ],
                prerequisites: [
                    'Noise measurement certification',
                    'Engine configuration verification',
                    'Flight test validation'
                ],
                relatedDocuments: [
                    'NOISE-MEASUREMENT-ABC-2024.pdf',
                    'ENGINE-CONFIG-ABC.pdf',
                    'FLIGHT-TEST-NOISE-ABC.pdf'
                ],
                inspectionHistory: [
                    {
                        date: '2024-02-15T10:00:00Z',
                        inspector: 'INSP-NOISE-001',
                        type: 'NOISE_COMPLIANCE_CHECK',
                        result: 'PASSED',
                        notes: 'Noise levels well within limits'
                    }
                ],
                renewalHistory: [],
                suspensions: [],
                modifications: [],
                issuedBy: 'CERT-AUTHORITY-ICAO-001',
                validatedBy: 'VAL-NOISE-001',
                digitalSignature: 'SHA256:b2c3d4e5f6g7...',
                blockchainHash: 'HASH-CERT-002-2024',
                createdDate: '2024-02-20T11:30:00Z',
                lastUpdate: '2024-02-20T11:30:00Z'
            },
            {
                id: 'CERT-003',
                aircraftId: 'LV-DEF',
                certificationType: 'CARGO_HANDLING_CERTIFICATE',
                certificateNumber: 'CHC-LV-DEF-2024-001',
                issuingAuthority: 'FAA',
                issuedDate: '2024-03-10T14:15:00Z',
                expirationDate: '2025-03-10T14:15:00Z',
                status: 'ACTIVE',
                scope: 'HAZMAT_CARGO_OPERATIONS',
                conditions: [
                    'Authorized for dangerous goods transport',
                    'Crew must be HAZMAT certified',
                    'Specialized cargo handling equipment required'
                ],
                prerequisites: [
                    'Cargo compartment fire suppression system',
                    'HAZMAT handling procedures',
                    'Crew training certificates'
                ],
                relatedDocuments: [
                    'FIRE-SUPPRESSION-DEF.pdf',
                    'HAZMAT-PROCEDURES-DEF.pdf',
                    'CREW-TRAINING-DEF-2024.pdf'
                ],
                inspectionHistory: [
                    {
                        date: '2024-03-05T09:30:00Z',
                        inspector: 'INSP-CARGO-001',
                        type: 'CARGO_SYSTEMS_INSPECTION',
                        result: 'PASSED',
                        notes: 'All cargo handling systems certified'
                    }
                ],
                renewalHistory: [],
                suspensions: [],
                modifications: [],
                issuedBy: 'CERT-AUTHORITY-FAA-001',
                validatedBy: 'VAL-CARGO-001',
                digitalSignature: 'SHA256:c3d4e5f6g7h8...',
                blockchainHash: 'HASH-CERT-003-2024',
                createdDate: '2024-03-10T14:15:00Z',
                lastUpdate: '2024-03-10T14:15:00Z'
            },
            {
                id: 'CERT-004',
                aircraftId: 'LV-GHI',
                certificationType: 'EXPORT_CERTIFICATE',
                certificateNumber: 'EXP-LV-GHI-2024-001',
                issuingAuthority: 'ANAC',
                issuedDate: '2024-05-15T16:45:00Z',
                expirationDate: '2025-05-15T16:45:00Z',
                status: 'PENDING_RENEWAL',
                scope: 'INTERNATIONAL_EXPORT_OPERATIONS',
                conditions: [
                    'Valid for export to approved countries',
                    'Customs documentation required',
                    'Export license compliance mandatory'
                ],
                prerequisites: [
                    'Airworthiness certificate',
                    'Registration certificate',
                    'Export approval documentation'
                ],
                relatedDocuments: [
                    'AWC-GHI-2024.pdf',
                    'REG-GHI-2024.pdf',
                    'EXPORT-APPROVAL-GHI.pdf'
                ],
                inspectionHistory: [
                    {
                        date: '2024-05-10T13:20:00Z',
                        inspector: 'INSP-EXPORT-001',
                        type: 'EXPORT_COMPLIANCE_CHECK',
                        result: 'PASSED',
                        notes: 'Export documentation complete and valid'
                    }
                ],
                renewalHistory: [],
                suspensions: [],
                modifications: [
                    {
                        date: '2024-12-01T10:00:00Z',
                        type: 'SCOPE_MODIFICATION',
                        description: 'Added South American routes',
                        approvedBy: 'MOD-AUTHORITY-001'
                    }
                ],
                issuedBy: 'CERT-AUTHORITY-ANAC-002',
                validatedBy: 'VAL-EXPORT-001',
                digitalSignature: 'SHA256:d4e5f6g7h8i9...',
                blockchainHash: 'HASH-CERT-004-2024',
                createdDate: '2024-05-15T16:45:00Z',
                lastUpdate: '2024-12-01T10:30:00Z'
            }
        ];

        for (let i = 0; i < certifications.length; i++) {
            certifications[i].docType = 'certification';
            await ctx.stub.putState(certifications[i].id, Buffer.from(JSON.stringify(certifications[i])));
            console.info('Added certification <--> ', certifications[i]);
        }

        console.info('============= END : Initialize Certification Ledger ===========');
    }

    // Emitir nuevo certificado
    async issueCertificate(ctx, aircraftId, certificationType, issuingAuthority, scope, conditions, prerequisites, relatedDocuments) {
        console.info('============= START : Issue Certificate ===========');

        // Validar parámetros
        if (!aircraftId || !certificationType || !issuingAuthority || !scope) {
            throw new Error('Faltan parámetros requeridos: aircraftId, certificationType, issuingAuthority, scope');
        }

        // Validar tipos de certificación válidos
        const validTypes = [
            'AIRWORTHINESS_CERTIFICATE',
            'NOISE_COMPLIANCE_CERTIFICATE',
            'CARGO_HANDLING_CERTIFICATE',
            'EXPORT_CERTIFICATE',
            'IMPORT_CERTIFICATE',
            'OPERATIONAL_APPROVAL',
            'MAINTENANCE_ORGANIZATION_APPROVAL',
            'PILOT_TRAINING_CERTIFICATE',
            'SECURITY_PROGRAM_APPROVAL',
            'ENVIRONMENTAL_COMPLIANCE'
        ];

        if (!validTypes.includes(certificationType)) {
            throw new Error(`Tipo de certificación inválido. Válidos: ${validTypes.join(', ')}`);
        }

        // Validar autoridades emisoras válidas
        const validAuthorities = ['ANAC', 'FAA', 'ICAO', 'EASA', 'TRANSPORT_CANADA', 'CASA', 'DGAC'];
        if (!validAuthorities.includes(issuingAuthority)) {
            throw new Error(`Autoridad emisora inválida. Válidas: ${validAuthorities.join(', ')}`);
        }

        // Verificar prerequisitos
        await this.verifyPrerequisites(ctx, aircraftId, JSON.parse(prerequisites || '[]'));

        // Generar ID y número de certificado únicos
        const certificationId = 'CERT-' + Date.now();
        const certificateNumber = this.generateCertificateNumber(certificationType, aircraftId, issuingAuthority);

        // Calcular fecha de expiración basada en tipo
        const expirationDate = this.calculateExpirationDate(certificationType);

        // Crear registro de certificación
        const certification = {
            docType: 'certification',
            id: certificationId,
            aircraftId: aircraftId,
            certificationType: certificationType,
            certificateNumber: certificateNumber,
            issuingAuthority: issuingAuthority,
            issuedDate: new Date().toISOString(),
            expirationDate: expirationDate,
            status: 'ACTIVE',
            scope: scope,
            conditions: JSON.parse(conditions || '[]'),
            prerequisites: JSON.parse(prerequisites || '[]'),
            relatedDocuments: JSON.parse(relatedDocuments || '[]'),
            inspectionHistory: [],
            renewalHistory: [],
            suspensions: [],
            modifications: [],
            issuedBy: ctx.clientIdentity.getID(),
            validatedBy: null,
            digitalSignature: this.generateDigitalSignature(certificationId, aircraftId),
            blockchainHash: this.generateBlockchainHash(certificationId),
            qrCode: this.generateQRCode(certificationId, certificateNumber),
            verificationUrl: `https://blockchain-verify.com/cert/${certificationId}`,
            createdDate: new Date().toISOString(),
            lastUpdate: new Date().toISOString()
        };

        // Guardar en blockchain
        await ctx.stub.putState(certificationId, Buffer.from(JSON.stringify(certification)));

        // Emitir evento
        const eventPayload = {
            type: 'CERTIFICATE_ISSUED',
            certificationId: certificationId,
            aircraftId: aircraftId,
            certificationType: certificationType,
            certificateNumber: certificateNumber,
            issuingAuthority: issuingAuthority,
            expirationDate: expirationDate,
            timestamp: certification.issuedDate
        };
        await ctx.stub.setEvent('CertificateIssued', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Issue Certificate ===========');
        return JSON.stringify(certification);
    }

    // Renovar certificado
    async renewCertificate(ctx, certificationId, newConditions, additionalDocuments, inspectionNotes) {
        console.info('============= START : Renew Certificate ===========');

        const certificationAsBytes = await ctx.stub.getState(certificationId);
        if (!certificationAsBytes || certificationAsBytes.length === 0) {
            throw new Error(`Certificación ${certificationId} no existe`);
        }

        const certification = JSON.parse(certificationAsBytes.toString());

        // Verificar que el certificado esté próximo a vencer o ya vencido
        const now = new Date();
        const expirationDate = new Date(certification.expirationDate);
        const daysUntilExpiration = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiration > 90) {
            throw new Error('El certificado no puede renovarse hasta 90 días antes del vencimiento');
        }

        // Verificar prerequisitos nuevamente
        await this.verifyPrerequisites(ctx, certification.aircraftId, certification.prerequisites);

        // Crear registro de renovación
        const renewalRecord = {
            id: 'REN-' + Date.now(),
            previousCertificateNumber: certification.certificateNumber,
            renewalDate: new Date().toISOString(),
            renewedBy: ctx.clientIdentity.getID(),
            inspectionNotes: inspectionNotes || '',
            additionalConditions: JSON.parse(newConditions || '[]'),
            additionalDocuments: JSON.parse(additionalDocuments || '[]')
        };

        // Actualizar certificación
        const oldExpirationDate = certification.expirationDate;
        certification.expirationDate = this.calculateExpirationDate(certification.certificationType);
        certification.status = 'ACTIVE';
        certification.renewalHistory.push(renewalRecord);
        
        // Agregar nuevas condiciones si las hay
        if (newConditions) {
            certification.conditions = certification.conditions.concat(JSON.parse(newConditions));
        }
        
        // Agregar documentos adicionales
        if (additionalDocuments) {
            certification.relatedDocuments = certification.relatedDocuments.concat(JSON.parse(additionalDocuments));
        }

        // Actualizar firma digital y hash
        certification.digitalSignature = this.generateDigitalSignature(certificationId, certification.aircraftId);
        certification.blockchainHash = this.generateBlockchainHash(certificationId);
        certification.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(certificationId, Buffer.from(JSON.stringify(certification)));

        // Emitir evento
        const eventPayload = {
            type: 'CERTIFICATE_RENEWED',
            certificationId: certificationId,
            aircraftId: certification.aircraftId,
            certificationType: certification.certificationType,
            previousExpiration: oldExpirationDate,
            newExpiration: certification.expirationDate,
            renewalId: renewalRecord.id,
            timestamp: renewalRecord.renewalDate
        };
        await ctx.stub.setEvent('CertificateRenewed', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Renew Certificate ===========');
        return JSON.stringify(certification);
    }

    // Suspender certificado
    async suspendCertificate(ctx, certificationId, reason, suspensionPeriod, suspendedBy) {
        console.info('============= START : Suspend Certificate ===========');

        const certificationAsBytes = await ctx.stub.getState(certificationId);
        if (!certificationAsBytes || certificationAsBytes.length === 0) {
            throw new Error(`Certificación ${certificationId} no existe`);
        }

        const certification = JSON.parse(certificationAsBytes.toString());

        if (certification.status === 'SUSPENDED') {
            throw new Error('El certificado ya está suspendido');
        }

        // Crear registro de suspensión
        const suspensionRecord = {
            id: 'SUSP-' + Date.now(),
            reason: reason,
            suspensionDate: new Date().toISOString(),
            suspensionPeriod: suspensionPeriod, // en días
            suspendedBy: suspendedBy || ctx.clientIdentity.getID(),
            reinstateDate: null,
            reinstatedBy: null,
            active: true
        };

        // Actualizar estado
        certification.status = 'SUSPENDED';
        certification.suspensions.push(suspensionRecord);
        certification.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(certificationId, Buffer.from(JSON.stringify(certification)));

        // Emitir evento crítico
        const eventPayload = {
            type: 'CERTIFICATE_SUSPENDED',
            certificationId: certificationId,
            aircraftId: certification.aircraftId,
            certificationType: certification.certificationType,
            reason: reason,
            suspensionId: suspensionRecord.id,
            timestamp: suspensionRecord.suspensionDate
        };
        await ctx.stub.setEvent('CertificateSuspended', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Suspend Certificate ===========');
        return JSON.stringify(suspensionRecord);
    }

    // Reinstaurar certificado suspendido
    async reinstateCertificate(ctx, certificationId, suspensionId, reinstatementNotes, verificationDocuments) {
        console.info('============= START : Reinstate Certificate ===========');

        const certificationAsBytes = await ctx.stub.getState(certificationId);
        if (!certificationAsBytes || certificationAsBytes.length === 0) {
            throw new Error(`Certificación ${certificationId} no existe`);
        }

        const certification = JSON.parse(certificationAsBytes.toString());

        if (certification.status !== 'SUSPENDED') {
            throw new Error('El certificado no está suspendido');
        }

        // Encontrar la suspensión activa
        const suspensionIndex = certification.suspensions.findIndex(s => s.id === suspensionId && s.active);
        if (suspensionIndex === -1) {
            throw new Error('Suspensión no encontrada o ya resuelta');
        }

        // Verificar que las condiciones de reinstauración se cumplan
        await this.verifyReinstatementConditions(ctx, certification);

        // Actualizar registro de suspensión
        certification.suspensions[suspensionIndex].reinstateDate = new Date().toISOString();
        certification.suspensions[suspensionIndex].reinstatedBy = ctx.clientIdentity.getID();
        certification.suspensions[suspensionIndex].reinstatementNotes = reinstatementNotes || '';
        certification.suspensions[suspensionIndex].verificationDocuments = JSON.parse(verificationDocuments || '[]');
        certification.suspensions[suspensionIndex].active = false;

        // Restaurar estado activo
        certification.status = 'ACTIVE';
        certification.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(certificationId, Buffer.from(JSON.stringify(certification)));

        // Emitir evento
        const eventPayload = {
            type: 'CERTIFICATE_REINSTATED',
            certificationId: certificationId,
            aircraftId: certification.aircraftId,
            certificationType: certification.certificationType,
            suspensionId: suspensionId,
            timestamp: certification.suspensions[suspensionIndex].reinstateDate
        };
        await ctx.stub.setEvent('CertificateReinstated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Reinstate Certificate ===========');
        return JSON.stringify(certification);
    }

    // Validar certificado
    async validateCertificate(ctx, certificationId) {
        console.info('============= START : Validate Certificate ===========');

        const certificationAsBytes = await ctx.stub.getState(certificationId);
        if (!certificationAsBytes || certificationAsBytes.length === 0) {
            throw new Error(`Certificación ${certificationId} no existe`);
        }

        const certification = JSON.parse(certificationAsBytes.toString());
        const now = new Date();
        const expirationDate = new Date(certification.expirationDate);

        // Verificar estado del certificado
        let validationResult = {
            certificationId: certificationId,
            aircraftId: certification.aircraftId,
            certificationType: certification.certificationType,
            certificateNumber: certification.certificateNumber,
            issuingAuthority: certification.issuingAuthority,
            isValid: true,
            validationDate: now.toISOString(),
            validationIssues: [],
            validationWarnings: [],
            expirationStatus: 'VALID',
            daysUntilExpiration: Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24)),
            blockchainVerified: true,
            digitalSignatureValid: this.verifyDigitalSignature(certification.digitalSignature, certificationId)
        };

        // Verificar expiración
        if (expirationDate <= now) {
            validationResult.isValid = false;
            validationResult.expirationStatus = 'EXPIRED';
            validationResult.validationIssues.push('Certificado expirado');
        } else if (validationResult.daysUntilExpiration <= 30) {
            validationResult.expirationStatus = 'EXPIRING_SOON';
            validationResult.validationWarnings.push(`Expira en ${validationResult.daysUntilExpiration} días`);
        }

        // Verificar estado de suspensión
        const activeSuspensions = certification.suspensions.filter(s => s.active);
        if (activeSuspensions.length > 0) {
            validationResult.isValid = false;
            validationResult.validationIssues.push('Certificado suspendido');
            validationResult.suspensionDetails = activeSuspensions[0];
        }

        // Verificar estado general
        if (certification.status !== 'ACTIVE') {
            validationResult.isValid = false;
            validationResult.validationIssues.push(`Estado del certificado: ${certification.status}`);
        }

        // Verificar integridad del hash blockchain
        const expectedHash = this.generateBlockchainHash(certificationId);
        if (certification.blockchainHash !== expectedHash) {
            validationResult.blockchainVerified = false;
            validationResult.validationIssues.push('Hash blockchain no coincide - posible alteración');
        }

        // Crear registro de validación
        const validationRecord = {
            docType: 'certificateValidation',
            id: 'VAL-' + Date.now(),
            certificationId: certificationId,
            validationResult: validationResult,
            validatedBy: ctx.clientIdentity.getID(),
            validationTimestamp: now.toISOString()
        };

        // Guardar registro de validación
        await ctx.stub.putState(validationRecord.id, Buffer.from(JSON.stringify(validationRecord)));

        // Emitir evento
        const eventPayload = {
            type: 'CERTIFICATE_VALIDATED',
            certificationId: certificationId,
            validationId: validationRecord.id,
            isValid: validationResult.isValid,
            issues: validationResult.validationIssues.length,
            warnings: validationResult.validationWarnings.length,
            timestamp: validationRecord.validationTimestamp
        };
        await ctx.stub.setEvent('CertificateValidated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Validate Certificate ===========');
        return JSON.stringify(validationResult);
    }

    // Agregar inspección a certificado
    async addInspection(ctx, certificationId, inspectorId, inspectionType, result, notes, findings) {
        console.info('============= START : Add Inspection ===========');

        const certificationAsBytes = await ctx.stub.getState(certificationId);
        if (!certificationAsBytes || certificationAsBytes.length === 0) {
            throw new Error(`Certificación ${certificationId} no existe`);
        }

        const certification = JSON.parse(certificationAsBytes.toString());

        // Validar resultado de inspección
        const validResults = ['PASSED', 'FAILED', 'CONDITIONAL', 'PENDING'];
        if (!validResults.includes(result)) {
            throw new Error(`Resultado de inspección inválido. Válidos: ${validResults.join(', ')}`);
        }

        // Crear registro de inspección
        const inspection = {
            id: 'INSP-' + Date.now(),
            date: new Date().toISOString(),
            inspector: inspectorId,
            type: inspectionType,
            result: result,
            notes: notes || '',
            findings: JSON.parse(findings || '[]'),
            followUpRequired: result === 'CONDITIONAL' || result === 'FAILED',
            followUpDate: result === 'CONDITIONAL' ? this.calculateFollowUpDate() : null
        };

        // Agregar inspección al historial
        certification.inspectionHistory.push(inspection);

        // Actualizar estado del certificado si es necesario
        if (result === 'FAILED') {
            certification.status = 'UNDER_REVIEW';
        } else if (result === 'CONDITIONAL') {
            certification.status = 'CONDITIONAL_APPROVAL';
        }

        certification.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(certificationId, Buffer.from(JSON.stringify(certification)));

        // Emitir evento
        const eventPayload = {
            type: 'INSPECTION_ADDED',
            certificationId: certificationId,
            inspectionId: inspection.id,
            aircraftId: certification.aircraftId,
            inspectionType: inspectionType,
            result: result,
            followUpRequired: inspection.followUpRequired,
            timestamp: inspection.date
        };
        await ctx.stub.setEvent('InspectionAdded', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Add Inspection ===========');
        return JSON.stringify(inspection);
    }

    // Obtener certificados por aeronave
    async getCertificatesByAircraft(ctx, aircraftId) {
        const query = {
            selector: {
                docType: 'certification',
                aircraftId: aircraftId
            },
            sort: [
                { lastUpdate: 'desc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return JSON.stringify(results);
    }

    // Obtener certificados que expiran pronto
    async getExpiringCertificates(ctx, daysAhead) {
        const days = parseInt(daysAhead) || 30;
        const now = new Date();
        const futureDate = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));

        const query = {
            selector: {
                docType: 'certification',
                status: 'ACTIVE',
                expirationDate: {
                    $gte: now.toISOString(),
                    $lte: futureDate.toISOString()
                }
            },
            sort: [
                { expirationDate: 'asc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        // Agregar información de urgencia
        const expiringCertificates = results.map(result => {
            const cert = result.Record;
            const expirationDate = new Date(cert.expirationDate);
            const daysUntilExpiration = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));
            
            let urgency = 'LOW';
            if (daysUntilExpiration <= 7) urgency = 'CRITICAL';
            else if (daysUntilExpiration <= 15) urgency = 'HIGH';
            else if (daysUntilExpiration <= 30) urgency = 'MEDIUM';

            return {
                ...cert,
                daysUntilExpiration: daysUntilExpiration,
                urgency: urgency
            };
        });

        return JSON.stringify(expiringCertificates);
    }

    // Obtener certificado específico
    async getCertificate(ctx, certificationId) {
        const certificationAsBytes = await ctx.stub.getState(certificationId);
        if (!certificationAsBytes || certificationAsBytes.length === 0) {
            throw new Error(`Certificación ${certificationId} no existe`);
        }
        return certificationAsBytes.toString();
    }

    // Obtener resumen de certificaciones de flota
    async getFleetCertificationSummary(ctx) {
        const query = {
            selector: {
                docType: 'certification'
            }
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        // Agrupar por aeronave
        const fleetSummary = {};
        let totalCertificates = 0;
        let activeCertificates = 0;
        let suspendedCertificates = 0;
        let expiredCertificates = 0;
        let expiringInNext30Days = 0;

        const now = new Date();
        const next30Days = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));

        results.forEach(result => {
            const cert = result.Record;
            const aircraftId = cert.aircraftId;
            const expirationDate = new Date(cert.expirationDate);

            if (!fleetSummary[aircraftId]) {
                fleetSummary[aircraftId] = {
                    aircraftId: aircraftId,
                    totalCertificates: 0,
                    activeCertificates: 0,
                    suspendedCertificates: 0,
                    expiredCertificates: 0,
                    expiringIn30Days: 0,
                    complianceStatus: 'COMPLIANT'
                };
            }

            fleetSummary[aircraftId].totalCertificates++;
            totalCertificates++;

            if (cert.status === 'ACTIVE') {
                fleetSummary[aircraftId].activeCertificates++;
                activeCertificates++;
            } else if (cert.status === 'SUSPENDED') {
                fleetSummary[aircraftId].suspendedCertificates++;
                suspendedCertificates++;
                fleetSummary[aircraftId].complianceStatus = 'NON_COMPLIANT';
            }

            if (expirationDate <= now) {
                fleetSummary[aircraftId].expiredCertificates++;
                expiredCertificates++;
                fleetSummary[aircraftId].complianceStatus = 'NON_COMPLIANT';
            } else if (expirationDate <= next30Days) {
                fleetSummary[aircraftId].expiringIn30Days++;
                expiringInNext30Days++;
                if (fleetSummary[aircraftId].complianceStatus === 'COMPLIANT') {
                    fleetSummary[aircraftId].complianceStatus = 'WARNING';
                }
            }
        });

        const summary = {
            fleetOverview: {
                totalAircraft: Object.keys(fleetSummary).length,
                totalCertificates: totalCertificates,
                activeCertificates: activeCertificates,
                suspendedCertificates: suspendedCertificates,
                expiredCertificates: expiredCertificates,
                expiringInNext30Days: expiringInNext30Days
            },
            complianceRate: totalCertificates > 0 ? Math.round((activeCertificates / totalCertificates) * 100) : 100,
            aircraftDetails: Object.values(fleetSummary),
            alertsRequired: suspendedCertificates + expiredCertificates + expiringInNext30Days,
            lastUpdated: new Date().toISOString()
        };

        return JSON.stringify(summary);
    }

    // Funciones auxiliares
    async verifyPrerequisites(ctx, aircraftId, prerequisites) {
        // Verificar que se cumplan todos los prerequisitos
        for (const prerequisite of prerequisites) {
            // En implementación real, verificaría cada prerequisito
            console.info(`Verifying prerequisite: ${prerequisite} for aircraft ${aircraftId}`);
        }
        return true;
    }

    generateCertificateNumber(certificationType, aircraftId, authority) {
        const typePrefix = {
            'AIRWORTHINESS_CERTIFICATE': 'AWC',
            'NOISE_COMPLIANCE_CERTIFICATE': 'NCC',
            'CARGO_HANDLING_CERTIFICATE': 'CHC',
            'EXPORT_CERTIFICATE': 'EXP',
            'IMPORT_CERTIFICATE': 'IMP',
            'OPERATIONAL_APPROVAL': 'OPA',
            'MAINTENANCE_ORGANIZATION_APPROVAL': 'MOA',
            'PILOT_TRAINING_CERTIFICATE': 'PTC',
            'SECURITY_PROGRAM_APPROVAL': 'SPA',
            'ENVIRONMENTAL_COMPLIANCE': 'ENV'
        };

        const prefix = typePrefix[certificationType] || 'CRT';
        const year = new Date().getFullYear();
        const sequence = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        
        return `${prefix}-${aircraftId}-${year}-${sequence}`;
    }

    calculateExpirationDate(certificationType) {
        const now = new Date();
        const expirationPeriods = {
            'AIRWORTHINESS_CERTIFICATE': 365, // 1 año
            'NOISE_COMPLIANCE_CERTIFICATE': 1095, // 3 años
            'CARGO_HANDLING_CERTIFICATE': 365, // 1 año
            'EXPORT_CERTIFICATE': 365, // 1 año
            'IMPORT_CERTIFICATE': 180, // 6 meses
            'OPERATIONAL_APPROVAL': 730, // 2 años
            'MAINTENANCE_ORGANIZATION_APPROVAL': 1095, // 3 años
            'PILOT_TRAINING_CERTIFICATE': 730, // 2 años
            'SECURITY_PROGRAM_APPROVAL': 365, // 1 año
            'ENVIRONMENTAL_COMPLIANCE': 1095 // 3 años
        };

        const days = expirationPeriods[certificationType] || 365;
        const expirationDate = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));
        
        return expirationDate.toISOString();
    }

    generateDigitalSignature(certificationId, aircraftId) {
        // Generar firma digital simulada
        const data = `${certificationId}-${aircraftId}-${Date.now()}`;
        return `SHA256:${Buffer.from(data).toString('base64').substring(0, 32)}...`;
    }

    generateBlockchainHash(certificationId) {
        // Generar hash blockchain simulado
        const data = `BLOCKCHAIN-${certificationId}-${Date.now()}`;
        return `HASH-${Buffer.from(data).toString('base64').substring(0, 20)}`;
    }

    generateQRCode(certificationId, certificateNumber) {
        // Generar código QR simulado
        return `QR-${certificationId}-${certificateNumber}`;
    }

    verifyDigitalSignature(signature, certificationId) {
        // Verificar firma digital (simulado)
        return signature && signature.includes('SHA256:');
    }

    async verifyReinstatementConditions(ctx, certification) {
        // Verificar condiciones para reinstauración
        // En implementación real, verificaría condiciones específicas
        return true;
    }

    calculateFollowUpDate() {
        const now = new Date();
        const followUpDate = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 días
        return followUpDate.toISOString();
    }

    async getAllResults(iterator, isHistory) {
        let allResults = [];
        let res = await iterator.next();
        while (!res.done) {
            if (res.value && res.value.value.toString()) {
                let jsonRes = {};
                if (isHistory && isHistory === true) {
                    jsonRes.TxId = res.value.tx_id;
                    jsonRes.Timestamp = res.value.timestamp;
                    try {
                        jsonRes.Value = JSON.parse(res.value.value.toString('utf8'));
                    } catch (err) {
                        console.log(err);
                        jsonRes.Value = res.value.value.toString('utf8');
                    }
                } else {
                    jsonRes.Key = res.value.key;
                    try {
                        jsonRes.Record = JSON.parse(res.value.value.toString('utf8'));
                    } catch (err) {
                        console.log(err);
                        jsonRes.Record = res.value.value.toString('utf8');
                    }
                }
                allResults.push(jsonRes);
            }
            res = await iterator.next();
        }
        iterator.close();
        return allResults;
    }
}

module.exports = CertificationContract;
