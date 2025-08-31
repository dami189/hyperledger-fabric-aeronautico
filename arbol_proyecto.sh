#!/bin/bash

# Este script crea un árbol de directorios resumido y ordenado.
# Uso: ./arbol_proyecto.sh
# Puedes pasar un argumento para el directorio, por ejemplo: ./arbol_proyecto.sh /ruta/a/tu/proyecto

# Directorio a analizar, por defecto es el directorio actual
TARGET_DIR=${1:-.}

# Opciones de tree:
# -F: Agrega un slash '/' a los directorios.
# -d: Muestra solo directorios. Comenta esta línea si quieres ver también los archivos.
# -L 2: Limita la profundidad a 2 niveles. Ajusta este número según tus necesidades.

echo "Generando árbol del proyecto en: $TARGET_DIR"
echo "---------------------------------------------------"

# Construye el comando tree con las opciones y el filtrado
tree "$TARGET_DIR" -F -L 2 | sort -V | grep -v "__pycache__"

echo "---------------------------------------------------"
echo "Árbol generado con éxito."
