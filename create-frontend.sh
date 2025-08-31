#!/bin/bash

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 CREANDO FRONTEND HYPERLEDGER FABRIC AERONÁUTICO${NC}"
echo "============================================================"
echo ""

# Check if we're in the right directory
if [ ! -f "backend/app-dev.js" ]; then
    echo -e "${RED}❌ Error: Debe ejecutar este script desde la raíz del proyecto${NC}"
    echo "   (donde están las carpetas backend/, iot-simulator/, etc.)"
    exit 1
fi

# Create frontend structure
echo -e "${YELLOW}📁 Creando estructura de directorios...${NC}"
mkdir -p frontend/css frontend/js frontend/assets/images

# Create HTML file
echo -e "${YELLOW}📄 Creando index.html...${NC}"
cat > frontend/index.html << 'EOF'
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hyperledger Fabric Aeronáutico - Dashboard</title>
    
    <!-- CSS -->
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/components.css">
    <link rel="stylesheet" href="css/dashboard.css">
    
    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✈️</text></svg>">
</head>
<body>
    <!-- Loading Screen -->
    <div id="loadingScreen" class="loading-screen">
        <div class="loading-content">
            <div class="loading-spinner"></div>
            <h2>Iniciando Dashboard Blockchain Aeronáutico</h2>
            <p>Conectando con Hyperledger Fabric...</p>
        </div>
    </div>

    <!-- Main Dashboard -->
    <div id="mainDashboard" class="dashboard hidden">
        <!-- Header -->
        <header class="dashboard-header">
            <div class="header-content">
                <div class="logo-section">
                    <span class="logo-icon">✈️</span>
                    <div class="logo-text">
                        <h1>Hyperledger Fabric</h1>
                        <span class="subtitle">Sistema Blockchain Aeronáutico</span>
                    </div>
                </div>
                
                <div class="header-stats">
                    <div class="network-status" id="networkStatus">
                        <div class="status-indicator"></div>
                        <span>Red Fabric Activa</span>
                    </div>
                    <div class="last-update">
                        <span id="lastUpdate">--:--:--</span>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Content -->
        <main class="dashboard-main">
            <!-- KPI Cards Section -->
            <section class="kpi-section">
                <h2 class="section-title">Métricas Principales</h2>
                <div class="kpi-grid">
                    <div class="kpi-card network-card">
                        <div class="kpi-icon">⛓️</div>
                        <div class="kpi-content">
                            <div class="kpi-value" id="activeChannels">--</div>
                            <div class="kpi-label">Canales Activos</div>
                        </div>
                    </div>
                    
                    <div class="kpi-card peers-card">
                        <div class="kpi-icon">👥</div>
                        <div class="kpi-content">
                            <div class="kpi-value" id="connectedPeers">--</div>
                            <div class="kpi-label">Peers Conectados</div>
                        </div>
                    </div>
                    
                    <div class="kpi-card aircraft-card">
                        <div class="kpi-icon">✈️</div>
                        <div class="kpi-content">
                            <div class="kpi-value" id="totalAircraft">--</div>
                            <div class="kpi-label">Aeronaves Registradas</div>
                        </div>
                    </div>
                    
                    <div class="kpi-card flights-card">
                        <div class="kpi-icon">🛫</div>
                        <div class="kpi-content">
                            <div class="kpi-value" id="activeFlights">--</div>
                            <div class="kpi-label">Vuelos Activos</div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Aircraft Status Section -->
            <section class="aircraft-section">
                <div class="section-header">
                    <h2 class="section-title">Estado de Aeronaves</h2>
                    <div class="section-controls">
                        <button class="btn btn-primary" id="refreshBtn">
                            <span class="btn-icon">🔄</span>
                            Actualizar
                        </button>
                    </div>
                </div>
                
                <div class="aircraft-status-grid">
                    <div class="status-card operational">
                        <div class="status-icon">🟢</div>
                        <div class="status-content">
                            <div class="status-value" id="operationalCount">--</div>
                            <div class="status-label">Operativas</div>
                        </div>
                    </div>
                    
                    <div class="status-card inflight">
                        <div class="status-icon">🛫</div>
                        <div class="status-content">
                            <div class="status-value" id="inflightCount">--</div>
                            <div class="status-label">En Vuelo</div>
                        </div>
                    </div>
                    
                    <div class="status-card maintenance">
                        <div class="status-icon">🔧</div>
                        <div class="status-content">
                            <div class="status-value" id="maintenanceCount">--</div>
                            <div class="status-label">Mantenimiento</div>
                        </div>
                    </div>
                    
                    <div class="status-card grounded">
                        <div class="status-icon">🔴</div>
                        <div class="status-content">
                            <div class="status-value" id="groundedCount">--</div>
                            <div class="status-label">En Tierra</div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Aircraft Table Section -->
            <section class="table-section">
                <div class="section-header">
                    <h2 class="section-title">Flota de Aeronaves</h2>
                    <div class="section-controls">
                        <input type="text" id="searchInput" class="search-input" placeholder="Buscar aeronave...">
                        <select id="statusFilter" class="filter-select">
                            <option value="">Todos los estados</option>
                            <option value="OPERATIONAL">Operativas</option>
                            <option value="INFLIGHT">En Vuelo</option>
                            <option value="MAINTENANCE">Mantenimiento</option>
                            <option value="GROUNDED">En Tierra</option>
                        </select>
                    </div>
                </div>
                
                <div class="table-container">
                    <table class="aircraft-table">
                        <thead>
                            <tr>
                                <th>Aeronave</th>
                                <th>Estado</th>
                                <th>Horas de Vuelo</th>
                                <th>Ahorros YTD</th>
                                <th>ROI Actual</th>
                                <th>Próx. Mant.</th>
                                <th>Cumplimiento</th>
                            </tr>
                        </thead>
                        <tbody id="aircraftTableBody">
                            <tr class="loading-row">
                                <td colspan="7">
                                    <div class="table-loading">
                                        <div class="loading-spinner-small"></div>
                                        <span>Cargando aeronaves...</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </main>

        <!-- Footer -->
        <footer class="dashboard-footer">
            <div class="footer-content">
                <div class="footer-left">
                    <span>© 2025 Sistema Blockchain Aeronáutico</span>
                    <span class="separator">•</span>
                    <span>Hyperledger Fabric 2.4</span>
                </div>
                <div class="footer-right">
                    <span>Modo: </span>
                    <span class="mode-badge" id="systemMode">DESARROLLO</span>
                </div>
            </div>
        </footer>
    </div>

    <!-- Error Modal -->
    <div id="errorModal" class="modal hidden">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Error de Conexión</h3>
                <button class="modal-close" id="closeErrorModal">&times;</button>
            </div>
            <div class="modal-body">
                <p id="errorMessage">Ha ocurrido un error inesperado.</p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary" id="retryConnection">Reintentar</button>
            </div>
        </div>
    </div>

    <!-- Scripts -->
    <script src="js/utils.js"></script>
    <script src="js/api.js"></script>
    <script src="js/components.js"></script>
    <script src="js/dashboard.js"></script>
</body>
</html>
