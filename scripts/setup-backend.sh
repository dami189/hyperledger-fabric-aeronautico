#!/bin/bash
# scripts/setup-backend.sh

echo "🖥️ Configurando backend API..."

mkdir -p backend/{config,wallet,logs,middleware,routes,services,utils}

cd backend

# package.json completo
cat > package.json << 'EOF'
{
  "name": "hyperledger-fabric-aeronautico-backend",
  "version": "2.0.0",
  "description": "Backend API for Hyperledger Fabric Aeronautico System",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js",
    "test": "jest",
    "test:unit": "jest tests/unit",
    "test:integration": "jest tests/integration",
    "test:e2e": "jest tests/e2e",
    "test:load": "jest tests/load",
    "enroll-admin": "node enroll-admin.js",
    "register-user": "node register-user.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "morgan": "^1.10.0",
    "helmet": "^7.0.0",
    "express-rate-limit": "^6.8.1",
    "compression": "^1.7.4",
    "dotenv": "^16.3.1",
    "fabric-network": "^2.2.19",
    "fabric-ca-client": "^2.2.19",
    "js-yaml": "^4.1.0",
    "winston": "^3.10.0",
    "joi": "^17.9.2",
    "jsonwebtoken": "^9.0.1",
    "bcryptjs": "^2.4.3",
    "swagger-ui-express": "^4.6.3",
    "swagger-jsdoc": "^6.2.8"
  },
  "devDependencies": {
    "nodemon": "^3.0.1",
    "jest": "^29.6.1",
    "supertest": "^6.3.3"
  },
  "engines": {
    "node": ">=16.0.0"
  }
}
EOF

# Instalar dependencias
npm install

echo "✅ Dependencias del backend instaladas"
EOF
