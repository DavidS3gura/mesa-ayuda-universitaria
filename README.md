# Mesa de Ayuda Inteligente Universitaria

Este es un proyecto MVP funcional de una "Mesa de Ayuda Inteligente Universitaria" con autoservicio, sistema de tickets y paneles por rol (PUBLIC, AGENT, ADMIN). 
El backend está construido con Express/Node.js y el frontend con React (Vite). Utiliza PostgreSQL como base de datos y la integración de OpenAI para las capacidades de inteligencia artificial (clasificación de tickets y respuestas automáticas).

## Estructura de carpetas

```text
├── client/
│   ├── index.html            # Punto de entrada HTML
│   ├── package.json          # Dependencias (si estuviera separado, aquí usamos root)
│   ├── postcss.config.js     # Configuración de PostCSS
│   ├── src/                  # Código fuente del frontend React
│   │   ├── App.tsx           # Enrutador principal y configuración de Providers
│   │   ├── components/       # Componentes reusables UI (shadcn) e layouts
│   │   ├── context/          # Contexto global (ej. autenticación)
│   │   ├── hooks/            # Custom hooks para interactuar con la API (React Query)
│   │   ├── lib/              # Funciones utilitarias y configuración del API Client
│   │   ├── main.tsx          # Punto de anclaje de React
│   │   └── pages/            # Vistas agrupadas por rol (admin, agent, auth, public)
├── server/
│   ├── auth.ts               # Lógica de autenticación (Login, Me, Logout)
│   ├── db.ts                 # Configuración de Drizzle ORM y la conexión a Postgres
│   ├── index.ts              # Punto de entrada de Express y montaje de la API
│   ├── replit_integrations/  # Integraciones provistas por el ecosistema (Audio, Chat, Imagenes)
│   ├── routes.ts             # Todos los endpoints de la API (KB, Tickets, Incidentes)
│   └── storage.ts            # Capa de acceso a datos (IStorage e implementación en DatabaseStorage)
├── shared/
│   ├── routes.ts             # Contratos de la API (Zod schemas por ruta, tipado estático compartido)
│   └── schema.ts             # Definición de tablas en Drizzle ORM y tipos derivados
├── docker-compose.yml        # Configuración para levantar PostgreSQL localmente
├── drizzle.config.ts         # Configuración del CLI de migraciones de Drizzle ORM
├── package.json              # Dependencias completas del proyecto (monorepo)
├── tailwind.config.ts        # Configuración visual de la interfaz
├── tsconfig.json             # Reglas de compilación de TypeScript
└── vite.config.ts            # Empaquetador de Vite configurado para React y proxy a la API Express
```

## Requisitos de Sistema

- Node.js v20.x o superior
- npm v10.x o superior
- PostgreSQL v15.x o superior (si no se usa docker-compose)
- Docker y Docker Compose (opcional pero recomendado)

## Scripts de instalación y comandos locales

### Clonar e instalar dependencias

```bash
git clone <tu_repositorio>
cd mesa-ayuda-universitaria
npm install
```

### Configuración del entorno

Copia el archivo `.env.example` a `.env` y llena las variables.

```bash
cp .env.example .env
```

Si usas Docker Compose para levantar tu base de datos:

```bash
docker-compose up -d
```

### Correr en entorno local

Empujar el esquema de la base de datos:
```bash
npm run db:push
```

Ejecutar ambos (Backend Express en puerto 5000 y Frontend Vite auto-bindeado) en modo desarrollo:
```bash
npm run dev
```

### Instrucciones para Visual Studio Code

1. Instala las extensiones `ESLint`, `Prettier` y `Tailwind CSS IntelliSense`.
2. Ejecuta `docker-compose up -d` en la terminal integrada.
3. Asegúrate de definir tu `.env` a la URL local: `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mesa_ayuda`
4. Ejecuta `npm run dev` desde la terminal o usa la tarea pre-configurada en VSCode.
5. Abre `http://localhost:5000` (el puerto de Express en Vite funciona de proxy).

## Diagrama Textual de Arquitectura

```text
[ Usuario final (Navegador) ]
            │
            ▼ (HTTP / JSON / Vite Proxy en dev)
[ Backend: Node.js / Express ]
  │           │           │
  │ (Auth)    │ (API)     │ (IA)
  ▼           ▼           ▼
[ JWT ]    [ Rutas ]   [ OpenAI (RAG/Clasificación) ]
              │
              ▼ (Drizzle ORM)
[ Base de Datos PostgreSQL ]
```

## Explicación de cada módulo importante

### Autenticación
Implementado en `server/auth.ts`. Expone `/api/auth/login`, `/api/auth/me` y `/api/auth/logout`.
- Se validan las credenciales con **bcrypt** y se genera un token **JWT** que viaja en las cabeceras/cookies del cliente.
- En el frontend, un `AuthContext` envuelve la aplicación y lee de `/api/auth/me` para mantener la sesión viva.

### Middleware de roles
Aunque implementado explícitamente a nivel componentes frontend (Auth Guards), el backend valida que las operaciones protegidas requieren autenticación real. 

### Clasificación IA
Cuando un usuario crea o busca ayuda en `/api/public/assist`, Express solicita a `gpt-4o-mini` (a través de la integración oficial provista) que devuelva un `JSON object` clasificando el texto (Prioridad, Categoría sugerida, Resumen).

### Embeddings y RAG
El esquema `kb_embeddings` soporta guardar vectores generados para aplicar una búsqueda por similitud de coseno. Por temas de simplificación MVP, el backend carga los `kbArticles` activos de manera general, pero se deja estructurado el esquema y el diseño RAG para su completa implementación.

### Detección de incidentes
Se registran `incidents` masivos con fechas de inicio y fin, asociados a una categoría (`categoryId`). Esto permite que el sistema detecte patrones y avise en el portal de autoservicio (`/api/incidents/list`) cuando hay un problema masivo general.

### Lógica de tickets
El núcleo del proyecto. Un ticket (`tickets`) se enlaza a mensajes (`messages`). Los usuarios públicos pueden consultar el ticket enviando un `publicCode` en la URL. Los agentes interactúan con una lista filtrable de todos los tickets abiertos en sus bandejas, pudiendo escribir mensajes visibles o internos.

## Lista de dependencias con breve justificación

- `express`: Framework backend sólido, maduro y fácil de usar.
- `drizzle-orm` + `drizzle-zod` + `pg`: El ORM moderno para TypeScript, asegura tipado estático desde la tabla al contrato de Zod.
- `zod`: Librería para validación de schemas de la API.
- `react` + `wouter`: Framework de vista más un enrutador sumamente ligero.
- `tailwindcss` + `lucide-react`: Sistema de diseño basado en utilidades, pre-empaquetado por la librería UI (shadcn).
- `openai`: SDK oficial para conectar el componente de IA y RAG.
- `jsonwebtoken` + `bcryptjs`: Manejo de JWT seguro y hasheo de contraseñas.
- `@tanstack/react-query`: Caché, mutaciones y gestión del estado asíncrono en React de nivel enterprise.

## Ejemplos de Requests y Responses JSON Reales

**Crear un ticket (POST `/api/public/tickets`)**
```json
// Request
{
  "issue": "El proyector del aula 302 no enciende.",
  "requesterName": "Juan Pérez",
  "requesterEmail": "juan@edu.mx",
  "categoryId": 2
}
```
```json
// Response
{
  "id": 1,
  "publicCode": "TKT-A3B4X1",
  "status": "OPEN",
  "priority": "NORMAL",
  "categoryId": 2,
  "requesterName": "Juan Pérez",
  "requesterEmail": "juan@edu.mx",
  "summaryAi": "Problema de hardware: proyector aula 302.",
  "createdAt": "2026-03-03T10:00:00.000Z",
  "updatedAt": "2026-03-03T10:00:00.000Z"
}
```

## Pasos para desplegar en un VPS Linux (Ubuntu)

1. Actualiza paquetes: `sudo apt update && sudo apt upgrade -y`
2. Instala Docker y Docker Compose, además de Nginx (para Reverse Proxy) y Certbot (para SSL).
3. Clona el repositorio.
4. Genera la base de datos corriendo el `docker-compose.yml` en producción.
5. Instala Node 20+ con NVM y ejecuta `npm install` + `npm run build`.
6. Enciende el servidor con un gestor de procesos como **PM2**: `pm2 start npm --name "helpdesk" -- run start`.
7. Configura Nginx haciendo proxy pass al puerto 5000 del backend.
8. Configura el certificado SSL con `sudo certbot --nginx`.

## Posibles puntos débiles del código

1. **Simulación RAG Naive**: Ahora mismo devuelve los primeros artículos limitados por código y usa un payload masivo. Con volúmenes altos se requiere utilizar el PGVector extension para similitud coseno pura a los `kb_embeddings`.
2. **Caché en el Agente de Auth**: Se envía un JWT, pero no hay refesh_token implementado para invalidación en un caso de robo de credenciales a gran escala.
3. **Paginación limitativa**: Las rutas como `/api/tickets` o `/api/kb` listan todo; en base de datos grandes necesitará `LIMIT` y `OFFSET`.

## Lista de mejoras recomendadas para producción

1. **Incorporar pgvector**: Aprovechar las capacidades nativas vectoriales de Postgres.
2. **Rate Limiting explícito**: Proteger la ruta pública `/api/public/tickets` y `/api/public/assist` para evitar ataques DDOS o drenaje de cuota de OpenAI.
3. **Manejo de archivos (S3)**: Implementar la carga de imágenes (`Attachments`) vinculados a cada ticket.
4. **WebSockets o SSE**: Para actualizar en vivo la consola del agente cuando entre un ticket sin requerir polling constante de React Query.
