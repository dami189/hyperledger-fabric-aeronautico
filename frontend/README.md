# Frontend Dashboard - Hyperledger Fabric Aeronáutico

## 🚀 Inicio Rápido

### 1. Asegurar que el backend esté corriendo
```bash
# Desde la raíz del proyecto
cd backend
node app-dev.js
```

### 2. Iniciar el servidor frontend
```bash
# Desde frontend/
./start-server.sh
# o
npm start
```

### 3. Abrir en el navegador
- URL: http://localhost:3000

## 🛠️ Desarrollo

### Estructura de archivos
```
frontend/
├── index.html              # HTML principal
├── css/
│   ├── base.css            # Variables y reset
│   ├── components.css      # Componentes  
│   └── dashboard.css       # Estilos del dashboard
├── js/
│   ├── utils.js           # Utilidades
│   ├── api.js             # Cliente API
│   ├── components.js      # Componentes UI
│   └── dashboard.js       # Lógica principal
└── assets/                # Recursos estáticos
```

### APIs disponibles
- Backend: http://localhost:8080
- Health: http://localhost:8080/health
- Aircraft: http://localhost:8080/api/aircraft

## ⚠️ Importante

Este es un frontend básico para desarrollo. Los archivos CSS y JavaScript principales necesitan ser completados con el contenido de los artefactos generados.

Para completar la implementación:
1. Copia el contenido de los artefactos CSS en los archivos correspondientes
2. Copia el contenido de los artefactos JavaScript en los archivos correspondientes
3. Reinicia el servidor frontend

## 🔧 Troubleshooting

- Si no carga: Verifica que el backend esté en puerto 8080
- Si hay errores CORS: Reinicia el backend
- Si no se ven estilos: Verifica que los archivos CSS estén completos
