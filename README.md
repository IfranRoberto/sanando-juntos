# Sanando Juntos

Plataforma de contención emocional en tiempo real para personas en crisis.

## 🎯 Objetivo

Crear un espacio seguro y anónimo donde personas atravesando momentos difíciles puedan:
- Conectarse inmediatamente con voluntarios capacitados
- Acceder a recursos de autoayuda
- Recibir contención emocional profesional cuando sea necesario

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                       │
│  Landing → Chat → Recursos → Autoevaluación → Dashboard         │
└─────────────────────────────┬───────────────────────────────────┘
                              │ REST + WebSocket
┌─────────────────────────────▼───────────────────────────────────┐
│                      BACKEND (Express + Socket.io)               │
│  Auth │ Chat │ Matching │ Crisis Detection │ Notifications       │
└──────────┬─────────────────────────┬─────────────────────────────┘
           │                         │
           ▼                         ▼
    ┌─────────────┐           ┌─────────────┐
    │ PostgreSQL │           │    Redis    │
    │  (Prisma)  │           │  (State)    │
    └─────────────┘           └─────────────┘
```

## 🚀 Inicio Rápido

### Requisitos
- Node.js 20+
- Docker y Docker Compose (para desarrollo con contenedores)
- PostgreSQL 16+ (si se ejecuta localmente)
- Redis 7+ (si se ejecuta localmente)

### Desarrollo Local

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd sanando-juntos
```

2. **Configurar variables de entorno**
```bash
cp backend/.env.example backend/.env
# Editar backend/.env con tus credenciales
```

3. **Iniciar servicios con Docker**
```bash
docker-compose up -d postgres redis
```

4. **Backend**
```bash
cd backend
npm install
npm run db:push
npm run dev
```

5. **Frontend**
```bash
cd frontend
npm install
npm run dev
```

6. **Abrir** http://localhost:3000

## 📁 Estructura del Proyecto

```
sanando-juntos/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuración (DB, Redis, env)
│   │   ├── controllers/     # Controladores de API
│   │   ├── services/         # Lógica de negocio
│   │   ├── middleware/       # Auth, rate limiting
│   │   ├── routes/           # Rutas de API
│   │   ├── socket/           # Handlers de WebSocket
│   │   ├── types/            # Tipos TypeScript
│   │   └── index.ts          # Entry point
│   └── prisma/
│       └── schema.prisma     # Modelo de datos
├── frontend/
│   ├── src/
│   │   ├── app/              # Páginas Next.js
│   │   ├── components/       # Componentes React
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilidades, API client
│   │   └── stores/           # Estado global (Zustand)
│   └── public/               # Assets estáticos
├── docker-compose.yml
└── SPEC.md                   # Especificación completa
```

## 🔑 Funcionalidades Principales

### 1. Chat de Emergencia
- Conexión inmediata con voluntario disponible
- Sistema de cola con prioridades
- Detección de palabras clave de crisis
- Mensajes de contención automáticos

### 2. Sistema de Voluntarios
- Registro y autenticación
- Panel de control con estadísticas
- Cambio de disponibilidad en tiempo real
- Historial de conversaciones

### 3. Recursos de Autoayuda
- Contenido por categorías (ansiedad, depresión, adicciones)
- Audios de meditación y calma
- Ejercicios guiados
- Autoevaluación emocional

### 4. Detección de Crisis
- Palabras clave de alto riesgo
- Escalamiento automático a profesionales
- Notificaciones a administradores
- Recursos de emergencia

## 🔒 Seguridad

- **Anonimato**: Los usuarios no requieren registro
- **Encriptación**: JWT + bcrypt para contraseñas
- **Rate Limiting**: Protección contra abuso
- **Moderación**: Detección de contenido sensible
- **Logs**: Auditoría de acciones críticas

## 📡 API Endpoints

### Autenticación
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registro de voluntario |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/anonymous` | Sesión anónima |
| GET | `/api/auth/me` | Perfil actual |

### Chat
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/chat/start` | Iniciar chat |
| POST | `/api/chat/message` | Enviar mensaje |
| GET | `/api/chat/queue-position` | Posición en cola |

### Voluntarios
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/volunteer/dashboard` | Dashboard |
| PATCH | `/api/volunteer/status` | Cambiar disponibilidad |

## 🔌 WebSocket Events

### Cliente → Servidor
```javascript
socket.emit('chat:join', { sessionId })
socket.emit('chat:message', { sessionId, content })
socket.emit('chat:typing', { sessionId, isTyping })
socket.emit('chat:end', { sessionId })
```

### Servidor → Cliente
```javascript
socket.on('chat:matched', ({ sessionId, volunteerId })
socket.on('chat:message', (message)
socket.on('chat:alert', ({ type, message })
socket.on('crisis:detected', ({ keywords })
```

## 🎨 Design System

### Colores
```css
--color-primary: #4A90A4    /* Azul Sereno */
--color-secondary: #7CB8A6  /* Verde Salvia */
--color-accent: #E8A87C     /* Melocotón */
--color-urgent: #E76F51     /* Coral Crisis */
--color-background: #F8F6F3  /* Crema Suave */
```

### Tipografía
- **Headings**: Nunito (600-800)
- **Body**: Inter (400-500)
- **UI**: DM Sans (500)

## 📈 Escalabilidad

El sistema está diseñado para escalar horizontalmente:

1. **API Gateway**: Balanceador de carga frente a múltiples instancias
2. **WebSocket**: Redis Adapter para sincronizar entre instancias
3. **Base de datos**: Lista para sharding futuro
4. **CDN**: Assets estáticos servidos desde Edge

## 💰 Monetización (Ideas)

1. **Donaciones** - Botón prominente en la plataforma
2. **Sesiones profesionales** - Gratis para básico, pago para especializadas
3. **Certificaciones** - Para empresas que capacitan empleados
4. **API** - Para otras organizaciones de salud mental

## 🤝 Contribuir

1. Fork el repositorio
2. Crear una rama (`git checkout -b feature/nueva-funcion`)
3. Commit cambios (`git commit -m 'Agregar nueva función'`)
4. Push a la rama (`git push origin feature/nueva-funcion`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

---

**Nota Importante**: Esta plataforma no sustituye la atención médica profesional. Si estás en una situación de emergencia, por favor contacta inmediatamente a los servicios de emergencia de tu país.
