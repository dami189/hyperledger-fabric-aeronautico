#!/bin/bash
# scripts/install-dependencies.sh

set -e

echo "📦 Instalando dependencias del sistema..."

# Actualizar repositorios
sudo apt-get update

# Instalar dependencias básicas
sudo apt-get install -y \
    curl \
    wget \
    git \
    make \
    g++ \
    python3 \
    python3-pip \
    jq \
    tree \
    htop \
    unzip \
    build-essential \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release

# Instalar Docker si no existe
if ! command -v docker &> /dev/null; then
    echo "🐳 Instalando Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
fi

# Instalar Docker Compose si no existe
if ! command -v docker-compose &> /dev/null; then
    echo "🐙 Instalando Docker Compose..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
fi

# Instalar Node.js 18 si no existe o versión incorrecta
if ! command -v node &> /dev/null || [[ $(node --version | cut -d'.' -f1 | sed 's/v//') -lt 16 ]]; then
    echo "🟢 Instalando Node.js 18..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

echo "✅ Dependencias instaladas exitosamente"

