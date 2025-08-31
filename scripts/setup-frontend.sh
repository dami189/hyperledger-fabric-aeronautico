#!/bin/bash
# scripts/setup-frontend.sh

echo "🌐 Configurando frontend dashboard..."

mkdir -p frontend/{css,js,assets,components}
cd frontend

# package.json para herramientas de desarrollo
cat > package.json << 'EOF'
{
  "name": "hyperledger-fabric-aeronautico-frontend",
  "version": "2.0.0",
  "description": "Frontend dashboard for Hyperledger Fabric Aeronautico System",
  "scripts": {
    "start": "live-server --port=3000 --host=localhost --open=/index.html --cors",
    "build": "echo 'Frontend is pure HTML/CSS/JS - no build needed'",
    "dev": "live-server --port=3000 --host=localhost --open=/index.html --cors --watch=."
  },
  "devDependencies": {
    "live-server": "^1.2.2"
  }
}
EOF

npm install

echo "✅ Frontend setup completado"
