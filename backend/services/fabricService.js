const { Gateway, Wallets } = require('fabric-network');
const FabricCAServices = require('fabric-ca-client');
const fs = require('fs');
const yaml = require('js-yaml');
const path = require('path');
const { logger } = require('../utils/logger');

class FabricService {
    constructor() {
        this.gateway = null;
        this.wallet = null;
        this.connectionProfile = null;
        this.contracts = new Map();
    }

    async initialize() {
        try {
            logger.info('Initializing Fabric Service...');
            
            // Load connection profile
            const ccpPath = path.resolve(__dirname, '../config/connection-org1.yaml');
            if (fs.existsSync(ccpPath)) {
                this.connectionProfile = yaml.load(fs.readFileSync(ccpPath, 'utf8'));
            } else {
                // Fallback to JSON if YAML doesn't exist
                const ccpJsonPath = path.resolve(__dirname, '../config/connection-org1.json');
                if (fs.existsSync(ccpJsonPath)) {
                    this.connectionProfile = JSON.parse(fs.readFileSync(ccpJsonPath, 'utf8'));
                } else {
                    throw new Error('Connection profile not found');
                }
            }
            
            // Create wallet
            const walletPath = path.join(__dirname, '../wallet');
            this.wallet = await Wallets.newFileSystemWallet(walletPath);
            
            // Check if admin identity exists
            const adminIdentity = await this.wallet.get('admin');
            if (!adminIdentity) {
                await this.enrollAdmin();
            }
            
            // Connect to gateway
            await this.connectGateway();
            
            // Get all contracts
            await this.initializeContracts();
            
            logger.info('Fabric Service initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize Fabric Service:', error);
            throw error;
        }
    }

    async enrollAdmin() {
        try {
            logger.info('Enrolling admin user...');
            
            const caInfo = this.connectionProfile.certificateAuthorities['ca.airline.com'];
            const caTLSCACerts = caInfo.tlsCACerts.pem;
            const ca = new FabricCAServices(caInfo.url, { trustedRoots: caTLSCACerts, verify: false }, caInfo.caName);

            const enrollment = await ca.enroll({
                enrollmentID: 'admin',
                enrollmentSecret: 'adminpw'
            });

            const x509Identity = {
                credentials: {
                    certificate: enrollment.certificate,
                    privateKey: enrollment.key.toBytes(),
                },
                mspId: 'AirlineMSP',
                type: 'X.509',
            };

            await this.wallet.put('admin', x509Identity);
            logger.info('Admin enrolled successfully');
        } catch (error) {
            logger.error('Failed to enroll admin:', error);
            throw error;
        }
    }

    async connectGateway() {
        try {
            this.gateway = new Gateway();
            await this.gateway.connect(this.connectionProfile, {
                wallet: this.wallet,
                identity: 'admin',
                discovery: { enabled: true, asLocalhost: true }
            });
            
            logger.info('Connected to Fabric gateway');
        } catch (error) {
            logger.error('Failed to connect to gateway:', error);
            throw error;
        }
    }

    async initializeContracts() {
        try {
            const contractsConfig = [
                { name: 'aircraft-registry', channel: 'aeronaves-channel' },
                { name: 'maintenance', channel: 'maintenance-channel' },
                { name: 'flight-tracker', channel: 'flights-channel' },
                { name: 'compliance-check', channel: 'compliance-channel' },
                { name: 'economic-metrics', channel: 'economic-channel' },
                { name: 'certification', channel: 'certification-channel' }
            ];

            for (const config of contractsConfig) {
                try {
                    const network = await this.gateway.getNetwork(config.channel);
                    const contract = network.getContract(config.name);
                    this.contracts.set(`${config.channel}:${config.name}`, contract);
                    logger.info(`Contract ${config.name} loaded from channel ${config.channel}`);
                } catch (error) {
                    logger.warn(`Failed to load contract ${config.name} from channel ${config.channel}:`, error.message);
                }
            }
        } catch (error) {
            logger.error('Failed to initialize contracts:', error);
            throw error;
        }
    }

    getContract(channel, contractName) {
        const key = `${channel}:${contractName}`;
        const contract = this.contracts.get(key);
        if (!contract) {
            throw new Error(`Contract ${contractName} not found in channel ${channel}`);
        }
        return contract;
    }

    async submitTransaction(channel, contractName, functionName, ...args) {
        try {
            const contract = this.getContract(channel, contractName);
            logger.info(`Submitting transaction: ${contractName}.${functionName}(${args.join(', ')})`);
            
            const result = await contract.submitTransaction(functionName, ...args);
            const resultString = result.toString();
            
            logger.info(`Transaction completed successfully: ${contractName}.${functionName}`);
            return resultString ? JSON.parse(resultString) : null;
        } catch (error) {
            logger.error(`Transaction failed: ${contractName}.${functionName}`, error);
            throw error;
        }
    }

    async evaluateTransaction(channel, contractName, functionName, ...args) {
        try {
            const contract = this.getContract(channel, contractName);
            logger.debug(`Evaluating transaction: ${contractName}.${functionName}(${args.join(', ')})`);
            
            const result = await contract.evaluateTransaction(functionName, ...args);
            const resultString = result.toString();
            
            return resultString ? JSON.parse(resultString) : null;
        } catch (error) {
            logger.error(`Evaluation failed: ${contractName}.${functionName}`, error);
            throw error;
        }
    }

    async checkNetworkHealth() {
        try {
            if (!this.gateway) {
                return { connected: false, error: 'Gateway not initialized' };
            }

            // Test connection by querying a simple contract
            const contract = this.getContract('aeronaves-channel', 'aircraft-registry');
            await contract.evaluateTransaction('getRegisteredAircraft');

            return {
                connected: true,
                channels: this.contracts.size,
                chaincodes: Array.from(this.contracts.keys()),
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            return {
                connected: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    async disconnect() {
        try {
            if (this.gateway) {
                await this.gateway.disconnect();
                this.gateway = null;
                logger.info('Disconnected from Fabric gateway');
            }
        } catch (error) {
            logger.error('Error disconnecting from gateway:', error);
        }
    }
}

module.exports = new FabricService();
