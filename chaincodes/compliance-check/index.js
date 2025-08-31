'use strict';

const { Contract } = require('fabric-contract-api');

class ComplianceCheckContract extends Contract {

    async initLedger(ctx) {
        console.info('============= START : Initialize Compliance Ledger ===========');
        
        // Datos iniciales de cumplimiento
        const complianceRecords = [
            {
                id: 'COMP-001',
                aircraftId: 'LV-ABC',
                complianceType: 'AIRWORTHINESS_CERTIFICATE',
                regulatoryAuthority: 'ANAC',
                status: 'COMPLIANT',
                certificateNumber: 'ANAC-AWC-2024-001',
                issueDate: '2024-01-15T09:00:00Z',
                expirationDate: '2025-01-15T09:00:00Z',
                lastInspectionDate: '2024-12-01T10:00:00Z',
                nextInspectionDue: '2025-03-01T10:00:00Z',
                requirements: [
                    'Annual airworthiness inspection completed',
                    'All mandatory service bulletins complied',
                    'Maintenance records current and complete'
                ],
                violations: [],
                documents: ['AWC-001.pdf', 'INSPECTION-2024-001.pdf'],
                responsibleInspector: 'INSP-001',
                complianceScore: 98.5,
                lastUpdate: '2024-12-01T11:00:00Z'
            },
            {
                id: 'COMP-002',
                aircraftId: 'LV-ABC',
                complianceType: 'NOISE_CERTIFICATE',
                regulatoryAuthority: 'ICAO',
                status: 'COMPLIANT',
                certificateNumber: 'ICAO-NOISE-2024-ABC',
                issueDate: '2024-02-10T14:00:00Z',
                expirationDate: '2027-02-10T14:00:00Z',
                lastInspectionDate: '2024-02-08T09:00:00Z',
                nextInspectionDue: '2027-01-10T09:00:00Z',
                requirements: [
                    'Aircraft noise levels within Chapter 4 limits',
                    'Noise measurement certification valid',
                    'Engine configuration compliant'
                ],
                violations: [],
                documents: ['NOISE-CERT-ABC.pdf'],
                responsibleInspector: 'INSP-002',
                complianceScore: 100.0,
                lastUpdate: '2024-02-10T15:00:00Z'
            },
            {
                id: 'COMP-003',
                aircraftId: 'LV-DEF',
                complianceType: 'MAINTENANCE_PROGRAM',
                regulatoryAuthority: 'ANAC',
                status: 'WARNING',
                certificateNumber: 'ANAC-MP-2024-002',
                issueDate: '2024-03-01T08:00:00Z',
                expirationDate: '2025-03-01T08:00:00Z',
                lastInspectionDate: '2024-11-15T13:00:00Z',
                nextInspectionDue: '2025-01-15T13:00:00Z',
                requirements: [
                    'MSG-3 maintenance program approved',
                    'All scheduled maintenance current',
                    'Component life limits monitored'
                ],
                violations: [
                    {
                        type: 'OVERDUE_MAINTENANCE',
                        description: 'C-Check overdue by 3 days',
                        detectedDate: '2025-01-05T08:00:00Z',
                        severity: 'MEDIUM',
                        correctionDeadline: '2025-01-20T08:00:00Z'
                    }
                ],
                documents: ['MP-2024-002.pdf', 'VIOLATION-001.pdf'],
                responsibleInspector: 'INSP-003',
                complianceScore: 82.3,
                lastUpdate: '2025-01-07T15:30:00Z'
            },
            {
                id: 'COMP-004',
                aircraftId: 'LV-GHI',
                complianceType: 'CARGO_CERTIFICATION',
                regulatoryAuthority: 'FAA',
                status: 'COMPLIANT',
                certificateNumber: 'FAA-CARGO-2024-GHI',
                issueDate: '2024-05-12T11:30:00Z',
                expirationDate: '2025-05-12T11:30:00Z',
                lastInspectionDate: '2024-05-10T10:00:00Z',
                nextInspectionDue: '2025-02-10T10:00:00Z',
                requirements: [
                    'Cargo compartment fire suppression system operational',
                    'Cargo loading system certified',
                    'Hazmat handling procedures approved'
                ],
                violations: [],
                documents: ['FAA-CARGO-GHI.pdf', 'HAZMAT-PROC.pdf'],
                responsibleInspector: 'INSP-004',
                complianceScore: 95.7,
                lastUpdate: '2024-05-12T12:00:00Z'
            }
        ];

        for (let i = 0; i < complianceRecords.length; i++) {
            complianceRecords[i].docType = 'compliance';
            await ctx.stub.putState(complianceRecords[i].id, Buffer.from(JSON.stringify(complianceRecords[i])));
            console.info('Added compliance record <--> ', complianceRecords[i]);
        }

        console.info('============= END : Initialize Compliance Ledger ===========');
    }

    // Verificar cumplimiento de aeronave
    async checkCompliance(ctx, aircraftId) {
        console.info('============= START : Check Compliance ===========');

        // Obtener todos los registros de cumplimiento para la aeronave
        const complianceRecords = await this.getComplianceByAircraft(ctx, aircraftId);
        
        if (complianceRecords.length === 0) {
            throw new Error(`No hay registros de cumplimiento para la aeronave ${aircraftId}`);
        }

        const now = new Date();
        let overallStatus = 'COMPLIANT';
        let overallScore = 0;
        let totalViolations = 0;
        let expiredCertificates = 0;
        let nearExpirationCertificates = 0;
        const issues = [];
        const alerts = [];

        // Analizar cada registro de cumplimiento
        for (const record of complianceRecords) {
            const compliance = record.Record;
            
            // Verificar expiración de certificados
            const expirationDate = new Date(compliance.expirationDate);
            const daysUntilExpiration = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));
            
            if (daysUntilExpiration <= 0) {
                overallStatus = 'NON_COMPLIANT';
                expiredCertificates++;
                issues.push(`${compliance.complianceType} expirado (${compliance.regulatoryAuthority})`);
            } else if (daysUntilExpiration <= 30) {
                if (overallStatus === 'COMPLIANT') overallStatus = 'WARNING';
                nearExpirationCertificates++;
                alerts.push(`${compliance.complianceType} expira en ${daysUntilExpiration} días`);
            }

            // Verificar inspecciones vencidas
            if (compliance.nextInspectionDue) {
                const inspectionDue = new Date(compliance.nextInspectionDue);
                const daysUntilInspection = Math.ceil((inspectionDue - now) / (1000 * 60 * 60 * 24));
                
                if (daysUntilInspection <= 0) {
                    overallStatus = 'NON_COMPLIANT';
                    issues.push(`Inspección ${compliance.complianceType} vencida`);
                } else if (daysUntilInspection <= 7) {
                    if (overallStatus === 'COMPLIANT') overallStatus = 'WARNING';
                    alerts.push(`Inspección ${compliance.complianceType} vence en ${daysUntilInspection} días`);
                }
            }

            // Contar violaciones activas
            const activeViolations = compliance.violations.filter(v => !v.resolved);
            totalViolations += activeViolations.length;
            
            if (activeViolations.length > 0) {
                overallStatus = 'NON_COMPLIANT';
                activeViolations.forEach(violation => {
                    issues.push(`${violation.type}: ${violation.description}`);
                });
            }

            // Acumular score
            overallScore += compliance.complianceScore;
        }

        // Calcular score promedio
        overallScore = Math.round((overallScore / complianceRecords.length) * 10) / 10;

        // Crear registro de verificación
        const complianceCheck = {
            docType: 'complianceCheck',
            id: 'CHECK-' + Date.now(),
            aircraftId: aircraftId,
            checkDate: now.toISOString(),
            overallStatus: overallStatus,
            overallScore: overallScore,
            totalCertificates: complianceRecords.length,
            expiredCertificates: expiredCertificates,
            nearExpirationCertificates: nearExpirationCertificates,
            totalViolations: totalViolations,
            issues: issues,
            alerts: alerts,
            regulatoryAuthorities: [...new Set(complianceRecords.map(r => r.Record.regulatoryAuthority))],
            nextActionRequired: this.getNextActionRequired(complianceRecords),
            complianceRate: Math.round(((complianceRecords.length - expiredCertificates) / complianceRecords.length) * 100),
            performedBy: ctx.clientIdentity.getID()
        };

        // Guardar verificación
        await ctx.stub.putState(complianceCheck.id, Buffer.from(JSON.stringify(complianceCheck)));

        // Emitir evento
        const eventPayload = {
            type: 'COMPLIANCE_CHECKED',
            aircraftId: aircraftId,
            overallStatus: overallStatus,
            overallScore: overallScore,
            issues: issues.length,
            alerts: alerts.length,
            timestamp: complianceCheck.checkDate
        };
        await ctx.stub.setEvent('ComplianceChecked', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Check Compliance ===========');
        return JSON.stringify(complianceCheck);
    }

    // Crear nuevo registro de cumplimiento
    async createComplianceRecord(ctx, aircraftId, complianceType, regulatoryAuthority, certificateNumber, issueDate, expirationDate, requirements) {
        console.info('============= START : Create Compliance Record ===========');

        // Validar parámetros
        if (!aircraftId || !complianceType || !regulatoryAuthority || !certificateNumber) {
            throw new Error('Faltan parámetros requeridos para crear registro de cumplimiento');
        }

        // Validar autoridades regulatorias válidas
        const validAuthorities = ['ANAC', 'FAA', 'ICAO', 'EASA', 'TRANSPORT_CANADA', 'CASA'];
        if (!validAuthorities.includes(regulatoryAuthority)) {
            throw new Error(`Autoridad regulatoria inválida. Válidas: ${validAuthorities.join(', ')}`);
        }

        // Validar tipos de cumplimiento válidos
        const validTypes = [
            'AIRWORTHINESS_CERTIFICATE',
            'NOISE_CERTIFICATE',
            'MAINTENANCE_PROGRAM',
            'CARGO_CERTIFICATION',
            'OPERATIONAL_APPROVAL',
            'SAFETY_MANAGEMENT_SYSTEM',
            'SECURITY_PROGRAM',
            'ENVIRONMENTAL_COMPLIANCE'
        ];
        if (!validTypes.includes(complianceType)) {
            throw new Error(`Tipo de cumplimiento inválido. Válidos: ${validTypes.join(', ')}`);
        }

        // Generar ID único
        const complianceId = 'COMP-' + Date.now();

        // Calcular score inicial basado en tipo y autoridad
        const initialScore = this.calculateInitialComplianceScore(complianceType, regulatoryAuthority);

        // Crear registro
        const complianceRecord = {
            docType: 'compliance',
            id: complianceId,
            aircraftId: aircraftId,
            complianceType: complianceType,
            regulatoryAuthority: regulatoryAuthority,
            status: 'COMPLIANT',
            certificateNumber: certificateNumber,
            issueDate: issueDate,
            expirationDate: expirationDate,
            lastInspectionDate: issueDate,
            nextInspectionDue: this.calculateNextInspectionDate(complianceType, issueDate),
            requirements: JSON.parse(requirements || '[]'),
            violations: [],
            documents: [],
            responsibleInspector: ctx.clientIdentity.getID(),
            complianceScore: initialScore,
            createdDate: new Date().toISOString(),
            lastUpdate: new Date().toISOString()
        };

        // Guardar en blockchain
        await ctx.stub.putState(complianceId, Buffer.from(JSON.stringify(complianceRecord)));

        // Emitir evento
        const eventPayload = {
            type: 'COMPLIANCE_RECORD_CREATED',
            complianceId: complianceId,
            aircraftId: aircraftId,
            complianceType: complianceType,
            regulatoryAuthority: regulatoryAuthority,
            certificateNumber: certificateNumber,
            timestamp: complianceRecord.createdDate
        };
        await ctx.stub.setEvent('ComplianceRecordCreated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Create Compliance Record ===========');
        return JSON.stringify(complianceRecord);
    }

    // Reportar violación de cumplimiento
    async reportViolation(ctx, complianceId, violationType, description, severity, correctionDeadline) {
        console.info('============= START : Report Violation ===========');

        const complianceAsBytes = await ctx.stub.getState(complianceId);
        if (!complianceAsBytes || complianceAsBytes.length === 0) {
            throw new Error(`Registro de cumplimiento ${complianceId} no existe`);
        }

        const compliance = JSON.parse(complianceAsBytes.toString());

        // Validar severidad
        const validSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
        if (!validSeverities.includes(severity)) {
            throw new Error(`Severidad inválida. Válidas: ${validSeverities.join(', ')}`);
        }

        // Crear violación
        const violation = {
            id: 'VIO-' + Date.now(),
            type: violationType,
            description: description,
            severity: severity,
            detectedDate: new Date().toISOString(),
            correctionDeadline: correctionDeadline,
            reportedBy: ctx.clientIdentity.getID(),
            resolved: false,
            resolutionDate: null,
            resolutionNotes: null
        };

        // Agregar violación al registro
        compliance.violations.push(violation);

        // Actualizar estado basado en severidad
        if (severity === 'CRITICAL' || severity === 'HIGH') {
            compliance.status = 'NON_COMPLIANT';
        } else {
            compliance.status = 'WARNING';
        }

        // Reducir score de cumplimiento
        const scoreReduction = this.getScoreReduction(severity);
        compliance.complianceScore = Math.max(0, compliance.complianceScore - scoreReduction);

        compliance.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(complianceId, Buffer.from(JSON.stringify(compliance)));

        // Emitir evento crítico si es necesario
        const eventPayload = {
            type: 'COMPLIANCE_VIOLATION_REPORTED',
            complianceId: complianceId,
            aircraftId: compliance.aircraftId,
            violation: violation,
            newStatus: compliance.status,
            timestamp: violation.detectedDate
        };
        await ctx.stub.setEvent('ComplianceViolationReported', Buffer.from(JSON.stringify(eventPayload)));

        // Si es crítica, enviar alerta inmediata
        if (severity === 'CRITICAL') {
            const criticalAlert = {
                type: 'CRITICAL_COMPLIANCE_VIOLATION',
                aircraftId: compliance.aircraftId,
                complianceType: compliance.complianceType,
                authority: compliance.regulatoryAuthority,
                violation: violation,
                timestamp: violation.detectedDate
            };
            await ctx.stub.setEvent('CriticalComplianceAlert', Buffer.from(JSON.stringify(criticalAlert)));
        }

        console.info('============= END : Report Violation ===========');
        return JSON.stringify(violation);
    }

    // Resolver violación
    async resolveViolation(ctx, complianceId, violationId, resolutionNotes, documentsUploaded) {
        console.info('============= START : Resolve Violation ===========');

        const complianceAsBytes = await ctx.stub.getState(complianceId);
        if (!complianceAsBytes || complianceAsBytes.length === 0) {
            throw new Error(`Registro de cumplimiento ${complianceId} no existe`);
        }

        const compliance = JSON.parse(complianceAsBytes.toString());

        // Encontrar violación
        const violationIndex = compliance.violations.findIndex(v => v.id === violationId);
        if (violationIndex === -1) {
            throw new Error(`Violación ${violationId} no encontrada`);
        }

        // Marcar como resuelta
        compliance.violations[violationIndex].resolved = true;
        compliance.violations[violationIndex].resolutionDate = new Date().toISOString();
        compliance.violations[violationIndex].resolutionNotes = resolutionNotes;
        compliance.violations[violationIndex].resolvedBy = ctx.clientIdentity.getID();

        if (documentsUploaded) {
            compliance.violations[violationIndex].resolutionDocuments = JSON.parse(documentsUploaded);
        }

        // Recalcular estado si no hay violaciones activas
        const activeViolations = compliance.violations.filter(v => !v.resolved);
        if (activeViolations.length === 0) {
            compliance.status = 'COMPLIANT';
            // Restaurar parcialmente el score
            compliance.complianceScore = Math.min(100, compliance.complianceScore + 10);
        }

        compliance.lastUpdate = new Date().toISOString();

        // Guardar cambios
        await ctx.stub.putState(complianceId, Buffer.from(JSON.stringify(compliance)));

        // Emitir evento
        const eventPayload = {
            type: 'COMPLIANCE_VIOLATION_RESOLVED',
            complianceId: complianceId,
            aircraftId: compliance.aircraftId,
            violationId: violationId,
            newStatus: compliance.status,
            timestamp: compliance.violations[violationIndex].resolutionDate
        };
        await ctx.stub.setEvent('ComplianceViolationResolved', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Resolve Violation ===========');
        return JSON.stringify(compliance.violations[violationIndex]);
    }

    // Renovar certificado
    async renewCertificate(ctx, complianceId, newCertificateNumber, newIssueDate, newExpirationDate, inspectionDate) {
        console.info('============= START : Renew Certificate ===========');

        const complianceAsBytes = await ctx.stub.getState(complianceId);
        if (!complianceAsBytes || complianceAsBytes.length === 0) {
            throw new Error(`Registro de cumplimiento ${complianceId} no existe`);
        }

        const compliance = JSON.parse(complianceAsBytes.toString());

        // Actualizar información del certificado
        compliance.certificateNumber = newCertificateNumber;
        compliance.issueDate = newIssueDate;
        compliance.expirationDate = newExpirationDate;
        compliance.lastInspectionDate = inspectionDate || newIssueDate;
        compliance.nextInspectionDue = this.calculateNextInspectionDate(compliance.complianceType, newIssueDate);
        compliance.status = 'COMPLIANT';
        compliance.complianceScore = Math.min(100, compliance.complianceScore + 5); // Bonus por renovación proactiva
        compliance.lastUpdate = new Date().toISOString();

        // Limpiar violaciones resueltas (mantener historial)
        compliance.violations = compliance.violations.map(v => ({ ...v, archived: v.resolved }));

        // Guardar cambios
        await ctx.stub.putState(complianceId, Buffer.from(JSON.stringify(compliance)));

        // Emitir evento
        const eventPayload = {
            type: 'CERTIFICATE_RENEWED',
            complianceId: complianceId,
            aircraftId: compliance.aircraftId,
            complianceType: compliance.complianceType,
            newCertificateNumber: newCertificateNumber,
            newExpirationDate: newExpirationDate,
            timestamp: compliance.lastUpdate
        };
        await ctx.stub.setEvent('CertificateRenewed', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Renew Certificate ===========');
        return JSON.stringify(compliance);
    }

    // Obtener cumplimiento de flota completa
    async getFleetCompliance(ctx) {
        const query = {
            selector: {
                docType: 'compliance'
            }
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const allCompliance = await this.getAllResults(resultsIterator, false);

        // Agrupar por aeronave
        const fleetSummary = {};
        let totalCompliant = 0;
        let totalWarning = 0;
        let totalNonCompliant = 0;
        let totalViolations = 0;
        let totalCertificates = allCompliance.length;

        allCompliance.forEach(result => {
            const compliance = result.Record;
            const aircraftId = compliance.aircraftId;

            if (!fleetSummary[aircraftId]) {
                fleetSummary[aircraftId] = {
                    aircraftId: aircraftId,
                    certificates: 0,
                    compliant: 0,
                    warning: 0,
                    nonCompliant: 0,
                    violations: 0,
                    averageScore: 0,
                    overallStatus: 'COMPLIANT'
                };
            }

            fleetSummary[aircraftId].certificates++;
            fleetSummary[aircraftId].averageScore += compliance.complianceScore;
            fleetSummary[aircraftId].violations += compliance.violations.filter(v => !v.resolved).length;

            switch (compliance.status) {
                case 'COMPLIANT':
                    fleetSummary[aircraftId].compliant++;
                    totalCompliant++;
                    break;
                case 'WARNING':
                    fleetSummary[aircraftId].warning++;
                    totalWarning++;
                    if (fleetSummary[aircraftId].overallStatus === 'COMPLIANT') {
                        fleetSummary[aircraftId].overallStatus = 'WARNING';
                    }
                    break;
                case 'NON_COMPLIANT':
                    fleetSummary[aircraftId].nonCompliant++;
                    totalNonCompliant++;
                    fleetSummary[aircraftId].overallStatus = 'NON_COMPLIANT';
                    break;
            }
        });

        // Calcular promedios por aeronave
        Object.keys(fleetSummary).forEach(aircraftId => {
            const aircraft = fleetSummary[aircraftId];
            aircraft.averageScore = Math.round((aircraft.averageScore / aircraft.certificates) * 10) / 10;
            totalViolations += aircraft.violations;
        });

        const summary = {
            totalAircraft: Object.keys(fleetSummary).length,
            totalCertificates: totalCertificates,
            fleetOverview: {
                compliant: totalCompliant,
                warning: totalWarning,
                nonCompliant: totalNonCompliant
            },
            complianceRate: Math.round((totalCompliant / totalCertificates) * 100),
            totalActiveViolations: totalViolations,
            aircraftDetails: Object.values(fleetSummary),
            lastUpdated: new Date().toISOString()
        };

        return JSON.stringify(summary);
    }

    // Obtener certificados que expiran pronto
    async getExpiringCertificates(ctx, daysAhead) {
        const days = parseInt(daysAhead) || 30;
        const now = new Date();
        const futureDate = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000));

        const query = {
            selector: {
                docType: 'compliance',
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
            const compliance = result.Record;
            const expirationDate = new Date(compliance.expirationDate);
            const daysUntilExpiration = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));
            
            let urgency = 'LOW';
            if (daysUntilExpiration <= 7) urgency = 'CRITICAL';
            else if (daysUntilExpiration <= 15) urgency = 'HIGH';
            else if (daysUntilExpiration <= 30) urgency = 'MEDIUM';

            return {
                ...compliance,
                daysUntilExpiration: daysUntilExpiration,
                urgency: urgency
            };
        });

        return JSON.stringify(expiringCertificates);
    }

    // Obtener registro de cumplimiento específico
    async getComplianceRecord(ctx, complianceId) {
        const complianceAsBytes = await ctx.stub.getState(complianceId);
        if (!complianceAsBytes || complianceAsBytes.length === 0) {
            throw new Error(`Registro de cumplimiento ${complianceId} no existe`);
        }
        return complianceAsBytes.toString();
    }

    // Obtener cumplimiento por aeronave
    async getComplianceByAircraft(ctx, aircraftId) {
        const query = {
            selector: {
                docType: 'compliance',
                aircraftId: aircraftId
            },
            sort: [
                { lastUpdate: 'desc' }
            ]
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        return results;
    }

    // Generar reporte de cumplimiento regulatorio
    async generateComplianceReport(ctx, reportType, fromDate, toDate) {
        console.info('============= START : Generate Compliance Report ===========');

        const validReportTypes = ['FLEET_SUMMARY', 'VIOLATIONS_SUMMARY', 'EXPIRING_CERTIFICATES', 'REGULATORY_AUDIT'];
        if (!validReportTypes.includes(reportType)) {
            throw new Error(`Tipo de reporte inválido. Válidos: ${validReportTypes.join(', ')}`);
        }

        const reportId = 'REP-' + Date.now();
        let reportData = {};

        switch (reportType) {
            case 'FLEET_SUMMARY':
                reportData = JSON.parse(await this.getFleetCompliance(ctx));
                break;
                
            case 'VIOLATIONS_SUMMARY':
                reportData = await this.generateViolationsReport(ctx, fromDate, toDate);
                break;
                
            case 'EXPIRING_CERTIFICATES':
                reportData = JSON.parse(await this.getExpiringCertificates(ctx, 90)); // 90 días
                break;
                
            case 'REGULATORY_AUDIT':
                reportData = await this.generateRegulatoryAuditReport(ctx);
                break;
        }

        const report = {
            docType: 'complianceReport',
            id: reportId,
            type: reportType,
            generatedDate: new Date().toISOString(),
            generatedBy: ctx.clientIdentity.getID(),
            dateRange: {
                from: fromDate || null,
                to: toDate || null
            },
            data: reportData,
            summary: this.generateReportSummary(reportType, reportData)
        };

        // Guardar reporte
        await ctx.stub.putState(reportId, Buffer.from(JSON.stringify(report)));

        // Emitir evento
        const eventPayload = {
            type: 'COMPLIANCE_REPORT_GENERATED',
            reportId: reportId,
            reportType: reportType,
            timestamp: report.generatedDate
        };
        await ctx.stub.setEvent('ComplianceReportGenerated', Buffer.from(JSON.stringify(eventPayload)));

        console.info('============= END : Generate Compliance Report ===========');
        return JSON.stringify(report);
    }

    // Funciones auxiliares
    calculateInitialComplianceScore(complianceType, authority) {
        const baseScores = {
            'AIRWORTHINESS_CERTIFICATE': 95,
            'NOISE_CERTIFICATE': 98,
            'MAINTENANCE_PROGRAM': 90,
            'CARGO_CERTIFICATION': 92,
            'OPERATIONAL_APPROVAL': 88,
            'SAFETY_MANAGEMENT_SYSTEM': 85,
            'SECURITY_PROGRAM': 87,
            'ENVIRONMENTAL_COMPLIANCE': 93
        };

        const authorityBonus = {
            'ANAC': 2,
            'FAA': 3,
            'ICAO': 5,
            'EASA': 4,
            'TRANSPORT_CANADA': 2,
            'CASA': 1
        };

        return (baseScores[complianceType] || 90) + (authorityBonus[authority] || 0);
    }

    calculateNextInspectionDate(complianceType, issueDate) {
        const issue = new Date(issueDate);
        const inspectionIntervals = {
            'AIRWORTHINESS_CERTIFICATE': 365, // días
            'NOISE_CERTIFICATE': 1095, // 3 años
            'MAINTENANCE_PROGRAM': 365,
            'CARGO_CERTIFICATION': 180, // 6 meses
            'OPERATIONAL_APPROVAL': 730, // 2 años
            'SAFETY_MANAGEMENT_SYSTEM': 365,
            'SECURITY_PROGRAM': 365,
            'ENVIRONMENTAL_COMPLIANCE': 730
        };

        const interval = inspectionIntervals[complianceType] || 365;
        const nextInspection = new Date(issue.getTime() + (interval * 24 * 60 * 60 * 1000));
        
        return nextInspection.toISOString();
    }

    getScoreReduction(severity) {
        const reductions = {
            'LOW': 5,
            'MEDIUM': 10,
            'HIGH': 20,
            'CRITICAL': 30
        };
        return reductions[severity] || 10;
    }

    getNextActionRequired(complianceRecords) {
        const now = new Date();
        let nextAction = { action: 'NONE', date: null, priority: 'LOW' };

        for (const record of complianceRecords) {
            const compliance = record.Record;
            
            // Verificar próxima inspección
            if (compliance.nextInspectionDue) {
                const inspectionDate = new Date(compliance.nextInspectionDue);
                if (inspectionDate > now && (!nextAction.date || inspectionDate < new Date(nextAction.date))) {
                    nextAction = {
                        action: `Inspección ${compliance.complianceType}`,
                        date: compliance.nextInspectionDue,
                        priority: 'MEDIUM',
                        complianceId: compliance.id
                    };
                }
            }

            // Verificar renovación de certificados
            const expirationDate = new Date(compliance.expirationDate);
            const renewalDate = new Date(expirationDate.getTime() - (60 * 24 * 60 * 60 * 1000)); // 60 días antes
            
            if (renewalDate > now && (!nextAction.date || renewalDate < new Date(nextAction.date))) {
                nextAction = {
                    action: `Renovar ${compliance.complianceType}`,
                    date: renewalDate.toISOString(),
                    priority: 'HIGH',
                    complianceId: compliance.id
                };
            }
        }

        return nextAction;
    }

    async generateViolationsReport(ctx, fromDate, toDate) {
        // Implementación simplificada - obtener todas las violaciones en el rango de fechas
        const query = {
            selector: {
                docType: 'compliance'
            }
        };

        const queryString = JSON.stringify(query);
        const resultsIterator = await ctx.stub.getQueryResult(queryString);
        const results = await this.getAllResults(resultsIterator, false);

        let totalViolations = 0;
        let resolvedViolations = 0;
        let violationsBySeverity = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
        let violationsByType = {};

        results.forEach(result => {
            const compliance = result.Record;
            compliance.violations.forEach(violation => {
                const violationDate = new Date(violation.detectedDate);
                
                // Filtrar por fecha si se especifica
                if (fromDate && violationDate < new Date(fromDate)) return;
                if (toDate && violationDate > new Date(toDate)) return;

                totalViolations++;
                if (violation.resolved) resolvedViolations++;
                
                violationsBySeverity[violation.severity]++;
                violationsByType[violation.type] = (violationsByType[violation.type] || 0) + 1;
            });
        });

        return {
            totalViolations,
            resolvedViolations,
            activeViolations: totalViolations - resolvedViolations,
            resolutionRate: totalViolations > 0 ? Math.round((resolvedViolations / totalViolations) * 100) : 100,
            violationsBySeverity,
            violationsByType
        };
    }

    async generateRegulatoryAuditReport(ctx) {
        const fleetCompliance = JSON.parse(await this.getFleetCompliance(ctx));
        const expiringCerts = JSON.parse(await this.getExpiringCertificates(ctx, 90));
        
        return {
            auditDate: new Date().toISOString(),
            fleetSummary: fleetCompliance,
            certificatesExpiringIn90Days: expiringCerts.length,
            criticalIssues: expiringCerts.filter(cert => cert.urgency === 'CRITICAL').length,
            complianceByAuthority: this.groupByAuthority(fleetCompliance.aircraftDetails),
            recommendations: this.generateComplianceRecommendations(fleetCompliance)
        };
    }

    groupByAuthority(aircraftDetails) {
        // Simplificado - agrupar por autoridad regulatoria
        return {
            'ANAC': aircraftDetails.length * 0.6, // Estimación
            'FAA': aircraftDetails.length * 0.2,
            'ICAO': aircraftDetails.length * 0.15,
            'EASA': aircraftDetails.length * 0.05
        };
    }

    generateComplianceRecommendations(fleetCompliance) {
        const recommendations = [];
        
        if (fleetCompliance.complianceRate < 95) {
            recommendations.push('Mejorar tasa de cumplimiento general de la flota');
        }
        
        if (fleetCompliance.totalActiveViolations > 5) {
            recommendations.push('Priorizar resolución de violaciones activas');
        }
        
        recommendations.push('Implementar sistema de alertas tempranas para vencimientos');
        recommendations.push('Establecer programa de auditorías internas regulares');
        
        return recommendations;
    }

    generateReportSummary(reportType, data) {
        switch (reportType) {
            case 'FLEET_SUMMARY':
                return `Flota: ${data.totalAircraft} aeronaves, ${data.complianceRate}% cumplimiento`;
            case 'VIOLATIONS_SUMMARY':
                return `${data.totalViolations} violaciones, ${data.resolutionRate}% resueltas`;
            case 'EXPIRING_CERTIFICATES':
                return `${data.length} certificados expiran en 90 días`;
            case 'REGULATORY_AUDIT':
                return `Auditoría completa - ${data.criticalIssues} problemas críticos`;
            default:
                return 'Reporte generado exitosamente';
        }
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

module.exports = ComplianceCheckContract;
