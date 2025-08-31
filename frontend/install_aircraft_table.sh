#!/bin/bash

# 🛩️ INSTALADOR AUTOMÁTICO - TABLA DE AERONAVES 
# Sistema Blockchain Aeronáutico - 15 Aeronaves

echo "🛩️ INSTALADOR AUTOMÁTICO - TABLA DE AERONAVES"
echo "=============================================="
echo ""

# Colores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Variables
FRONTEND_DIR="/Users/damianmansilla/Desktop/hyperledger-fabric-projects/hyperledger-fabric-aeronautico/frontend"
DASHBOARD_HTML="$FRONTEND_DIR/dashboard.html"
DASHBOARD_JS="$FRONTEND_DIR/js/dashboard.js"
BACKUP_DIR="$FRONTEND_DIR/backup_aircraft_$(date +%Y%m%d_%H%M%S)"

# Función para crear backups
create_backups() {
    echo -e "${BLUE}📁 Creando backups de seguridad...${NC}"
    mkdir -p "$BACKUP_DIR"
    
    if [ -f "$DASHBOARD_HTML" ]; then
        cp "$DASHBOARD_HTML" "$BACKUP_DIR/dashboard.html.backup"
        echo -e "${GREEN}✅ Backup de dashboard.html creado${NC}"
    fi
    
    if [ -f "$DASHBOARD_JS" ]; then
        cp "$DASHBOARD_JS" "$BACKUP_DIR/dashboard.js.backup"
        echo -e "${GREEN}✅ Backup de dashboard.js creado${NC}"
    fi
    
    echo -e "${YELLOW}💾 Backups guardados en: $BACKUP_DIR${NC}"
    echo ""
}

# Función para verificar archivos
verify_files() {
    echo -e "${BLUE}🔍 Verificando archivos existentes...${NC}"
    
    if [ ! -f "$DASHBOARD_HTML" ]; then
        echo -e "${RED}❌ No se encontró dashboard.html en: $DASHBOARD_HTML${NC}"
        exit 1
    fi
    
    if [ ! -f "$DASHBOARD_JS" ]; then
        echo -e "${RED}❌ No se encontró dashboard.js en: $DASHBOARD_JS${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Archivos encontrados correctamente${NC}"
    echo ""
}

# Función para instalar HTML de la tabla
install_html_table() {
    echo -e "${BLUE}📄 Instalando HTML de la tabla de aeronaves...${NC}"
    
    # Verificar si ya existe la tabla
    if grep -q "aircraft-fleet-section" "$DASHBOARD_HTML"; then
        echo -e "${YELLOW}⚠️ La tabla ya existe, reemplazando...${NC}"
        
        # Crear versión temporal sin la sección existente
        sed '/<!-- INSERTAR ESTE CÓDIGO EN dashboard.html DESPUÉS DE LOS GRÁFICOS EXISTENTES -->/,/<\/style>/d' "$DASHBOARD_HTML" > "$DASHBOARD_HTML.tmp"
        mv "$DASHBOARD_HTML.tmp" "$DASHBOARD_HTML"
    fi
    
    # Buscar punto de inserción (antes de </body>)
    if ! grep -q "</body>" "$DASHBOARD_HTML"; then
        echo -e "${RED}❌ No se encontró etiqueta </body> en dashboard.html${NC}"
        exit 1
    fi
    
    # Crear el HTML de la tabla
    cat >> "$DASHBOARD_HTML.new" << 'EOF'
<!-- INSERTAR ESTE CÓDIGO EN dashboard.html DESPUÉS DE LOS GRÁFICOS EXISTENTES -->

<!-- NUEVA SECCIÓN: TABLA DE AERONAVES INDIVIDUALES -->
<div class="aircraft-fleet-section">
    <div class="fleet-header">
        <div class="fleet-title">
            <h2>🛩️ Flota de Aeronaves - Análisis Individual</h2>
            <span class="fleet-count">15 aeronaves registradas</span>
        </div>
        
        <div class="fleet-controls">
            <div class="search-container">
                <input type="text" id="aircraft-search" placeholder="🔍 Buscar por matrícula, tipo, estado..." class="search-input">
            </div>
            
            <div class="filter-container">
                <select id="status-filter" class="filter-select">
                    <option value="">Todos los Estados</option>
                    <option value="OPERATIONAL">✅ Operacional</option>
                    <option value="IN_FLIGHT">✈️ En Vuelo</option>
                    <option value="MAINTENANCE">🔧 Mantenimiento</option>
                    <option value="GROUNDED">⏸️ En Tierra</option>
                </select>
                
                <select id="type-filter" class="filter-select">
                    <option value="">Todos los Tipos</option>
                    <option value="B777F">Boeing 777F</option>
                    <option value="A330F">Airbus A330F</option>
                    <option value="B767F">Boeing 767F</option>
                    <option value="A320">Airbus A320</option>
                </select>
            </div>
            
            <button id="refresh-fleet" class="refresh-btn">🔄 Actualizar</button>
        </div>
    </div>

    <!-- Métricas Rápidas de Flota -->
    <div class="fleet-quick-stats">
        <div class="quick-stat">
            <div class="stat-icon">✈️</div>
            <div class="stat-info">
                <div class="stat-number" id="operational-count">7</div>
                <div class="stat-label">Operacionales</div>
            </div>
        </div>
        
        <div class="quick-stat">
            <div class="stat-icon">🛫</div>
            <div class="stat-info">
                <div class="stat-number" id="in-flight-count">4</div>
                <div class="stat-label">En Vuelo</div>
            </div>
        </div>
        
        <div class="quick-stat">
            <div class="stat-icon">🔧</div>
            <div class="stat-info">
                <div class="stat-number" id="maintenance-count">3</div>
                <div class="stat-label">Mantenimiento</div>
            </div>
        </div>
        
        <div class="quick-stat">
            <div class="stat-icon">💰</div>
            <div class="stat-info">
                <div class="stat-number">$698K</div>
                <div class="stat-label">Ahorro Promedio</div>
            </div>
        </div>
    </div>

    <!-- Tabla Principal de Aeronaves -->
    <div class="aircraft-table-container">
        <table class="aircraft-table" id="aircraft-table">
            <thead>
                <tr>
                    <th class="sortable" data-column="registration">
                        <span>📝 Matrícula</span>
                        <span class="sort-arrow">↕️</span>
                    </th>
                    <th class="sortable" data-column="type">
                        <span>✈️ Tipo</span>
                        <span class="sort-arrow">↕️</span>
                    </th>
                    <th class="sortable" data-column="status">
                        <span>📊 Estado</span>
                        <span class="sort-arrow">↕️</span>
                    </th>
                    <th class="sortable" data-column="flight_hours">
                        <span>⏱️ Horas Vuelo</span>
                        <span class="sort-arrow">↕️</span>
                    </th>
                    <th class="sortable" data-column="roi">
                        <span>💹 ROI (%)</span>
                        <span class="sort-arrow">↕️</span>
                    </th>
                    <th class="sortable" data-column="savings">
                        <span>💰 Ahorros YTD</span>
                        <span class="sort-arrow">↕️</span>
                    </th>
                    <th class="sortable" data-column="last_update">
                        <span>🕐 Última Act.</span>
                        <span class="sort-arrow">↕️</span>
                    </th>
                    <th>🔍 Acciones</th>
                </tr>
            </thead>
            <tbody id="aircraft-table-body">
                <tr class="loading-row">
                    <td colspan="8">
                        <div class="loading-spinner">
                            <div class="spinner"></div>
                            <span>Cargando datos de 15 aeronaves...</span>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    <!-- Paginación (oculta para 15 aeronaves) -->
    <div class="pagination-container">
        <div class="pagination-info">
            <span id="pagination-info">Mostrando 1-15 de 15 aeronaves</span>
        </div>
    </div>
</div>

<!-- CSS PARA LA TABLA DE AERONAVES -->
<style>
.aircraft-fleet-section {
    background: rgba(13, 27, 42, 0.7);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(78, 205, 196, 0.2);
    border-radius: 20px;
    padding: 30px;
    margin: 30px 0;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.fleet-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 25px;
    flex-wrap: wrap;
    gap: 20px;
}

.fleet-title h2 {
    color: #4ecdc4;
    font-size: 28px;
    margin: 0 0 5px 0;
    font-weight: 600;
}

.fleet-count {
    color: #a0a9c0;
    font-size: 16px;
    font-weight: 400;
}

.fleet-controls {
    display: flex;
    gap: 15px;
    align-items: center;
    flex-wrap: wrap;
}

.search-input, .filter-select {
    background: rgba(30, 41, 59, 0.8);
    border: 1px solid rgba(78, 205, 196, 0.3);
    border-radius: 10px;
    padding: 10px 15px;
    color: white;
    font-size: 14px;
    min-width: 200px;
}

.search-input::placeholder {
    color: #64748b;
}

.refresh-btn {
    background: linear-gradient(135deg, #4ecdc4, #44a08d);
    border: none;
    border-radius: 10px;
    padding: 10px 20px;
    color: white;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
}

.refresh-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(78, 205, 196, 0.3);
}

.fleet-quick-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}

.quick-stat {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(78, 205, 196, 0.2);
    border-radius: 15px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 15px;
    transition: all 0.3s ease;
}

.quick-stat:hover {
    border-color: rgba(78, 205, 196, 0.4);
    transform: translateY(-2px);
}

.stat-icon {
    font-size: 24px;
    width: 50px;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(78, 205, 196, 0.1);
    border-radius: 12px;
}

.stat-number {
    font-size: 24px;
    font-weight: 700;
    color: #4ecdc4;
    margin-bottom: 5px;
}

.stat-label {
    color: #a0a9c0;
    font-size: 14px;
}

.aircraft-table-container {
    background: rgba(30, 41, 59, 0.4);
    border-radius: 15px;
    overflow: hidden;
    margin-bottom: 20px;
}

.aircraft-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.aircraft-table th {
    background: rgba(13, 27, 42, 0.8);
    color: #4ecdc4;
    padding: 15px 12px;
    text-align: left;
    font-weight: 600;
    border-bottom: 2px solid rgba(78, 205, 196, 0.3);
    cursor: pointer;
    transition: background 0.3s ease;
}

.aircraft-table th:hover {
    background: rgba(78, 205, 196, 0.1);
}

.aircraft-table td {
    padding: 12px;
    border-bottom: 1px solid rgba(78, 205, 196, 0.1);
    color: #e2e8f0;
}

.aircraft-table tbody tr:hover {
    background: rgba(78, 205, 196, 0.05);
}

.status-badge {
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    display: inline-block;
}

.status-operational { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
.status-in-flight { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
.status-maintenance { background: rgba(251, 191, 36, 0.2); color: #fbbf24; }
.status-grounded { background: rgba(239, 68, 68, 0.2); color: #ef4444; }

.roi-positive { color: #22c55e; font-weight: 600; }
.roi-negative { color: #ef4444; font-weight: 600; }

.action-btn {
    background: rgba(78, 205, 196, 0.2);
    border: 1px solid rgba(78, 205, 196, 0.3);
    border-radius: 6px;
    padding: 6px 12px;
    color: #4ecdc4;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.action-btn:hover {
    background: rgba(78, 205, 196, 0.3);
    transform: translateY(-1px);
}

.loading-spinner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 40px;
    color: #4ecdc4;
}

.spinner {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(78, 205, 196, 0.3);
    border-top: 2px solid #4ecdc4;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
    .fleet-header {
        flex-direction: column;
        align-items: stretch;
    }
    
    .fleet-controls {
        flex-direction: column;
        align-items: stretch;
    }
    
    .search-input, .filter-select {
        min-width: auto;
    }
    
    .fleet-quick-stats {
        grid-template-columns: repeat(2, 1fr);
    }
    
    .aircraft-table-container {
        overflow-x: auto;
    }
}
</style>

EOF

    # Insertar antes de </body>
    sed '/^[[:space:]]*<\/body>/i\
<!-- TABLE INSERT MARKER -->' "$DASHBOARD_HTML" > "$DASHBOARD_HTML.temp"
    
    # Reemplazar el marker con el contenido real
    sed '/<!-- TABLE INSERT MARKER -->/r '$DASHBOARD_HTML.new'' "$DASHBOARD_HTML.temp" | sed '/<!-- TABLE INSERT MARKER -->/d' > "$DASHBOARD_HTML"
    
    # Limpiar archivos temporales
    rm -f "$DASHBOARD_HTML.new" "$DASHBOARD_HTML.temp"
    
    echo -e "${GREEN}✅ HTML de la tabla instalado correctamente${NC}"
}

# Función para instalar JavaScript
install_javascript() {
    echo -e "${BLUE}📄 Instalando JavaScript de las aeronaves...${NC}"
    
    # Remover código existente de aeronaves si existe
    if grep -q "DATOS MOCK - EXACTAMENTE 15 AERONAVES" "$DASHBOARD_JS"; then
        echo -e "${YELLOW}⚠️ Código anterior encontrado, reemplazando...${NC}"
        
        # Crear versión sin el código anterior
        sed '/\/\/ DATOS MOCK - EXACTAMENTE 15 AERONAVES/,$ d' "$DASHBOARD_JS" > "$DASHBOARD_JS.temp"
        mv "$DASHBOARD_JS.temp" "$DASHBOARD_JS"
    fi
    
    # Agregar el nuevo código JavaScript
    cat >> "$DASHBOARD_JS" << 'EOF'

// 🛩️ SISTEMA DE AERONAVES - 15 AERONAVES COMPLETO
// Instalado automáticamente

console.log('🚀 Iniciando carga de módulo de aeronaves...');

// Datos de las 15 aeronaves
const aircraftFleet = [
    {
        registration: "LV-GEC",
        type: "B777F",
        typeText: "Boeing 777F",
        manufacturer: "Boeing",
        status: "IN_FLIGHT",
        statusText: "En Vuelo",
        flightHours: 12847,
        roi: 342,
        savings: 945000,
        lastUpdate: "15 min",
        route: "EZE → MIA"
    },
    {
        registration: "LV-ABC",
        type: "B777F", 
        typeText: "Boeing 777F",
        manufacturer: "Boeing",
        status: "OPERATIONAL",
        statusText: "Operacional",
        flightHours: 8964,
        roi: 315,
        savings: 830000,
        lastUpdate: "3 min",
        route: "Standby"
    },
    {
        registration: "LV-FTN",
        type: "A330F",
        typeText: "Airbus A330F", 
        manufacturer: "Airbus",
        status: "OPERATIONAL",
        statusText: "Operacional",
        flightHours: 15620,
        roi: 298,
        savings: 756000,
        lastUpdate: "7 min",
        route: "Loading"
    },
    {
        registration: "LV-MZA",
        type: "B767F",
        typeText: "Boeing 767F",
        manufacturer: "Boeing", 
        status: "MAINTENANCE",
        statusText: "Mantenimiento",
        flightHours: 18435,
        roi: 287,
        savings: 692000,
        lastUpdate: "45 min",
        route: "Hangar 3"
    },
    {
        registration: "LV-RST",
        type: "B777F",
        typeText: "Boeing 777F",
        manufacturer: "Boeing",
        status: "IN_FLIGHT", 
        statusText: "En Vuelo",
        flightHours: 11203,
        roi: 358,
        savings: 1025000,
        lastUpdate: "2 min",
        route: "GRU → JFK"
    },
    {
        registration: "LV-TUC",
        type: "A330F",
        typeText: "Airbus A330F",
        manufacturer: "Airbus",
        status: "OPERATIONAL",
        statusText: "Operacional", 
        flightHours: 9876,
        roi: 276,
        savings: 645000,
        lastUpdate: "12 min",
        route: "Ready"
    },
    {
        registration: "LV-COR",
        type: "B767F",
        typeText: "Boeing 767F",
        manufacturer: "Boeing",
        status: "IN_FLIGHT",
        statusText: "En Vuelo",
        flightHours: 14527,
        roi: 305,
        savings: 789000,
        lastUpdate: "8 min", 
        route: "SCL → BOG"
    },
    {
        registration: "LV-SFE",
        type: "A320",
        typeText: "Airbus A320",
        manufacturer: "Airbus",
        status: "OPERATIONAL",
        statusText: "Operacional",
        flightHours: 6234,
        roi: 245,
        savings: 425000,
        lastUpdate: "20 min",
        route: "Gate 12"
    },
    {
        registration: "LV-MDQ",
        type: "B777F", 
        typeText: "Boeing 777F",
        manufacturer: "Boeing",
        status: "GROUNDED",
        statusText: "En Tierra",
        flightHours: 16789,
        roi: 189,
        savings: 520000,
        lastUpdate: "2h 15min",
        route: "Parking A2"
    },
    {
        registration: "LV-IGR",
        type: "A330F",
        typeText: "Airbus A330F",
        manufacturer: "Airbus", 
        status: "MAINTENANCE",
        statusText: "Mantenimiento",
        flightHours: 13945,
        roi: 312,
        savings: 867000,
        lastUpdate: "1h 32min",
        route: "MRO Facility"
    },
    {
        registration: "LV-ROS",
        type: "B767F",
        typeText: "Boeing 767F",
        manufacturer: "Boeing",
        status: "OPERATIONAL",
        statusText: "Operacional",
        flightHours: 7563,
        roi: 267,
        savings: 598000,
        lastUpdate: "5 min",
        route: "Preflight"
    },
    {
        registration: "LV-NQN",
        type: "B777F",
        typeText: "Boeing 777F", 
        manufacturer: "Boeing",
        status: "IN_FLIGHT",
        statusText: "En Vuelo",
        flightHours: 10456,
        roi: 329,
        savings: 912000,
        lastUpdate: "6 min",
        route: "LIM → LAX"
    },
    {
        registration: "LV-BRC",
        type: "A320",
        typeText: "Airbus A320",
        manufacturer: "Airbus",
        status: "OPERATIONAL",
        statusText: "Operacional",
        flightHours: 4987,
        roi: 198,
        savings: 385000,
        lastUpdate: "25 min",
        route: "Terminal B"
    },
    {
        registration: "LV-JUY",
        type: "A330F",
        typeText: "Airbus A330F",
        manufacturer: "Airbus",
        status: "MAINTENANCE",
        statusText: "Mantenimiento", 
        flightHours: 19824,
        roi: 275,
        savings: 734000,
        lastUpdate: "3h 10min",
        route: "Heavy Check"
    },
    {
        registration: "LV-RIO",
        type: "B767F", 
        typeText: "Boeing 767F",
        manufacturer: "Boeing",
        status: "OPERATIONAL",
        statusText: "Operacional",
        flightHours: 8743,
        roi: 251,
        savings: 567000,
        lastUpdate: "11 min",
        route: "Loading Bay 5"
    }
];

console.log(`✅ Datos cargados: ${aircraftFleet.length} aeronaves`);

// Función para obtener icono de estado
function getStatusIcon(status) {
    const icons = {
        'OPERATIONAL': '✅',
        'IN_FLIGHT': '✈️',
        'MAINTENANCE': '🔧',
        'GROUNDED': '⏸️'
    };
    return icons[status] || '❓';
}

// Mostrar las 15 aeronaves en la tabla
function displayAllAircraft() {
    console.log('🔄 Iniciando displayAllAircraft()...');
    
    const tableBody = document.getElementById('aircraft-table-body');
    if (!tableBody) {
        console.error('❌ No se encontró aircraft-table-body');
        return;
    }
    
    console.log('✅ Elemento tabla encontrado, creando filas...');
    
    tableBody.innerHTML = '';
    
    aircraftFleet.forEach((aircraft, index) => {
        try {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <div style="display: flex; flex-direction: column;">
                        <strong>${aircraft.registration}</strong>
                        <small style="color: #64748b;">${aircraft.route}</small>
                    </div>
                </td>
                <td>
                    <div style="display: flex; flex-direction: column;">
                        <span>${aircraft.type}</span>
                        <small style="color: #64748b;">${aircraft.manufacturer}</small>
                    </div>
                </td>
                <td>
                    <span class="status-badge status-${aircraft.status.toLowerCase().replace('_', '-')}">
                        ${getStatusIcon(aircraft.status)} ${aircraft.statusText}
                    </span>
                </td>
                <td>${aircraft.flightHours.toLocaleString()}</td>
                <td>
                    <span class="${aircraft.roi >= 250 ? 'roi-positive' : 'roi-negative'}">
                        ${aircraft.roi}%
                    </span>
                </td>
                <td>$${(aircraft.savings / 1000).toFixed(0)}K</td>
                <td>${aircraft.lastUpdate}</td>
                <td>
                    <button class="action-btn" onclick="viewAircraftDetails('${aircraft.registration}')">
                        👁️ Ver
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
            
            console.log(`✅ Fila ${index + 1} creada: ${aircraft.registration}`);
        } catch (error) {
            console.error(`❌ Error creando fila ${index + 1}:`, error);
        }
    });
    
    console.log(`✅ ${aircraftFleet.length} filas creadas correctamente`);
    
    // Actualizar información de paginación
    const paginationInfo = document.getElementById('pagination-info');
    if (paginationInfo) {
        paginationInfo.textContent = `Mostrando 1-${aircraftFleet.length} de ${aircraftFleet.length} aeronaves`;
        console.log('✅ Información de paginación actualizada');
    }
}

// Función para ver detalles de aeronave
function viewAircraftDetails(registration) {
    console.log(`👁️ Mostrando detalles de: ${registration}`);
    const aircraft = aircraftFleet.find(a => a.registration === registration);
    if (aircraft) {
        alert(`🛩️ Detalles de ${aircraft.registration}:\n\n` +
              `Tipo: ${aircraft.typeText}\n` +
              `Estado: ${aircraft.statusText}\n` +
              `Horas de vuelo: ${aircraft.flightHours.toLocaleString()}\n` +
              `ROI: ${aircraft.roi}%\n` +
              `Ahorros YTD: $${aircraft.savings.toLocaleString()}\n` +
              `Ubicación: ${aircraft.route}`);
    }
}

// Hacer la función global
window.viewAircraftDetails = viewAircraftDetails;

// Función para inicializar filtros y búsqueda
function initializeSearchAndFilters() {
    console.log('🔄 Inicializando filtros...');
    
    // Búsqueda
    const searchInput = document.getElementById('aircraft-search');
    if (searchInput) {
        console.log('✅ Campo de búsqueda encontrado');
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            filterAndDisplay(searchTerm);
        });
    }
    
    // Filtros
    const statusFilter = document.getElementById('status-filter');
    const typeFilter = document.getElementById('type-filter');
    
    if (statusFilter) {
        console.log('✅ Filtro de estado encontrado');
        statusFilter.addEventListener('change', () => filterAndDisplay());
    }
    
    if (typeFilter) {
        console.log('✅ Filtro de tipo encontrado');
        typeFilter.addEventListener('change', () => filterAndDisplay());
    }
    
    // Botón refresh
    const refreshBtn = document.getElementById('refresh-fleet');
    if (refreshBtn) {
        console.log('✅ Botón refresh encontrado');
        refreshBtn.addEventListener('click', () => {
            console.log('🔄 Refresh clickeado');
            if (searchInput) searchInput.value = '';
            if (statusFilter) statusFilter.value = '';
            if (typeFilter) typeFilter.value = '';
            displayAllAircraft();
        });
    }
}

// Función de filtrado simplificada
function filterAndDisplay(searchTerm = '') {
    const statusFilter = document.getElementById('status-filter');
    const typeFilter = document.getElementById('type-filter');
    
    let filtered = aircraftFleet;
    
    // Aplicar búsqueda
    if (searchTerm) {
        filtered = filtered.filter(aircraft => 
            aircraft.registration.toLowerCase().includes(searchTerm) ||
            aircraft.type.toLowerCase().includes(searchTerm) ||
            aircraft.statusText.toLowerCase().includes(searchTerm)
        );
    }
    
    // Aplicar filtro de estado
    if (statusFilter && statusFilter.value) {
        filtered = filtered.filter(aircraft => aircraft.status === statusFilter.value);
    }
    
    // Aplicar filtro de tipo
    if (typeFilter && typeFilter.value) {
        filtered = filtered.filter(aircraft => aircraft.type === typeFilter.value);
    }
    
    // Mostrar resultados filtrados
    displayFilteredList(filtered);
}

// Función para mostrar lista filtrada
function displayFilteredList(filteredList) {
    const tableBody = document.getElementById('aircraft-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    filteredList.forEach((aircraft) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div style="display: flex; flex-direction: column;">
                    <strong>${aircraft.registration}</strong>
                    <small style="color: #64748b;">${aircraft.route}</small>
                </div>
            </td>
            <td>
                <div style="display: flex; flex-direction: column;">
                    <span>${aircraft.type}</span>
                    <small style="color: #64748b;">${aircraft.manufacturer}</small>
                </div>
            </td>
            <td>
                <span class="status-badge status-${aircraft.status.toLowerCase().replace('_', '-')}">
                    ${getStatusIcon(aircraft.status)} ${aircraft.statusText}
                </span>
            </td>
            <td>${aircraft.flightHours.toLocaleString()}</td>
            <td>
                <span class="${aircraft.roi >= 250 ? 'roi-positive' : 'roi-negative'}">
                    ${aircraft.roi}%
                </span>
            </td>
            <td>$${(aircraft.savings / 1000).toFixed(0)}K</td>
            <td>${aircraft.lastUpdate}</td>
            <td>
                <button class="action-btn" onclick="viewAircraftDetails('${aircraft.registration}')">
                    👁️ Ver
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Actualizar info de paginación
    const paginationInfo = document.getElementById('pagination-info');
    if (paginationInfo) {
        paginationInfo.textContent = `Mostrando 1-${filteredList.length} de ${filteredList.length} aeronaves`;
    }
}

// Función principal de inicialización
function initializeAircraftSystem() {
    console.log('🚀 Inicializando sistema de aeronaves...');
    
    try {
        // Verificar que los elementos existen
        const tableBody = document.getElementById('aircraft-table-body');
        if (!tableBody) {
            console.error('❌ No se encontró la tabla de aeronaves');
            return;
        }
        
        console.log('✅ Elementos encontrados, cargando datos...');
        
        // Cargar datos
        displayAllAircraft();
        
        // Inicializar filtros
        initializeSearchAndFilters();
        
        console.log('🎉 Sistema de aeronaves inicializado correctamente');
        
    } catch (error) {
        console.error('❌ Error inicializando sistema:', error);
    }
}

// Múltiples formas de inicializar para asegurar que funcione
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAircraftSystem);
} else {
    // El DOM ya está listo
    setTimeout(initializeAircraftSystem, 100);
}

// También intentar en window.onload como backup
window.addEventListener('load', function() {
    console.log('🔄 Window load event - verificando sistema...');
    const tableBody = document.getElementById('aircraft-table-body');
    if (tableBody && tableBody.innerHTML.includes('Cargando datos')) {
        console.log('⚠️ Sistema no inicializado, reintentando...');
        setTimeout(initializeAircraftSystem, 500);
    }
});

console.log('📝 Módulo de aeronaves cargado completamente');
EOF
    
    echo -e "${GREEN}✅ JavaScript instalado correctamente${NC}"
}

# Función para verificar instalación
verify_installation() {
    echo -e "${BLUE}🔍 Verificando instalación...${NC}"
    
    # Verificar HTML
    if grep -q "aircraft-fleet-section" "$DASHBOARD_HTML"; then
        echo -e "${GREEN}✅ HTML de la tabla encontrado${NC}"
    else
        echo -e "${RED}❌ HTML de la tabla no encontrado${NC}"
        return 1
    fi
    
    # Verificar JavaScript
    if grep -q "aircraftFleet" "$DASHBOARD_JS"; then
        echo -e "${GREEN}✅ JavaScript de aeronaves encontrado${NC}"
    else
        echo -e "${RED}❌ JavaScript de aeronaves no encontrado${NC}"
        return 1
    fi
    
    echo -e "${GREEN}🎉 Instalación verificada correctamente${NC}"
    return 0
}

# Función principal
main() {
    echo -e "${CYAN}🚀 Iniciando instalación automática...${NC}"
    echo ""
    
    # Verificar archivos
    verify_files
    
    # Crear backups
    create_backups
    
    # Instalar HTML
    install_html_table
    
    # Instalar JavaScript  
    install_javascript
    
    # Verificar instalación
    if verify_installation; then
        echo ""
        echo -e "${GREEN}🎉 ¡INSTALACIÓN COMPLETADA EXITOSAMENTE!${NC}"
        echo ""
        echo -e "${YELLOW}📋 PRÓXIMOS PASOS:${NC}"
        echo -e "${CYAN}1. Recargar el navegador: http://localhost:3000/dashboard.html${NC}"
        echo -e "${CYAN}2. Verificar que aparece la nueva sección de aeronaves${NC}"
        echo -e "${CYAN}3. Probar búsqueda y filtros${NC}"
        echo -e "${CYAN}4. Hacer clic en 'Ver' de cualquier aeronave${NC}"
        echo ""
        echo -e "${YELLOW}💾 Backups guardados en: $BACKUP_DIR${NC}"
        echo ""
        echo -e "${GREEN}✅ Sistema listo con 15 aeronaves funcionando!${NC}"
    else
        echo -e "${RED}❌ Error en la instalación${NC}"
        echo -e "${YELLOW}📋 Revisa los backups en: $BACKUP_DIR${NC}"
        exit 1
    fi
}

# Ejecutar script principal
main "$@"
