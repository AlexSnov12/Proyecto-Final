#!/bin/bash
echo "=== Configurando entorno PHP ==="

# Instalar PHP si no existe
if ! command -v php &> /dev/null; then
    echo "Instalando PHP..."
    apt-get update && apt-get install -y php php-cli php-mysql
fi

echo "PHP versión: $(php --version | head -n 1)"
echo "=== Build completado ==="
