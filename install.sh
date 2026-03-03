#!/bin/bash
  # install.sh
  echo "Instalando dependencias de la Mesa de Ayuda Universitaria..."

  echo "1. Instalando módulos de Node.js..."
  npm install

  echo "2. Validando Base de Datos..."
  if [ ! -f .env ]; then
    echo "⚠️ No se encontró .env. Creando uno desde .env.example..."
    cp .env.example .env
  fi

  echo "3. Empujando esquema a la base de datos (requiere DB activa)..."
  npm run db:push

  echo "✅ Instalación completa."
  echo "Para correr el entorno de desarrollo: npm run dev"
  