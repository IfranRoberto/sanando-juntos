# Sanando Juntos - Especificación Técnica Completa

## 1. Concepto & Visión

**Sanando Juntos** es una plataforma de intervención emocional en crisis que prioriza la velocidad de conexión humana. En momentos de dolor profundo, lo único que importa es que alguien esté ahí, ahora. La experiencia debe transmitir calidez inmediata, como un abrazo digital que no juzga.

La plataforma opera bajo el principio de "contensión primero, información después" - el usuario en crisis no quiere formularios ni registros, solo necesita hablar con alguien que le escuche.

---

## 2. Design Language

### Aesthetic Direction
**"Refugio Digital"** - Inspirado en espacios de bienestar escandinavos: minimalismo cálido, espacios amplios que "respiran", elementos orgánicos sutiles. Transmitir seguridad sin ser clínico.

### Color Palette
```
Primary:        #4A90A4 (Azul Sereno - confianza, calma)
Secondary:      #7CB8A6 (Verde Salvia - crecimiento, sanación)
Accent:         #E8A87C (Melocotón - calidez, humanidad)
Urgent:         #E76F51 (Coral Crisis - urgencia sin alarma)
Background:     #F8F6F3 (Crema Suave - seguridad visual)
Surface:        #FFFFFF (Blanco Puro - claridad)
Text Primary:   #2D3436 (Carbón Suave - legibilidad)
Text Secondary: #636E72 (Gris Cálido - jerarquía)
Success:        #00B894 (Verde Esperanza)
Warning:        #FDCB6E (Ámbar Atención)
```

### Typography
```
Headings:    "Nunito", sans-serif (weight: 600-800)
Body:        "Inter", sans-serif (weight: 400-500)
Accent/UI:   "DM Sans", sans-serif (weight: 500)
```

### Spatial System
- Base unit: 8px
- Spacing scale: 8, 16, 24, 32, 48, 64, 96
- Border radius: 8px (cards), 16px (modals), 24px (buttons principales), 50% (avatars)
- Max content width: 1200px

### Motion Philosophy
- Transiciones suaves: 200-400ms ease-out
- Entradas con fade + slide sutil (translateY: 10px → 0)
- Pulso suave en botón de emergencia
- Sin animaciones bruscas - todo debe sentirse como respiración

### Visual Assets
- Iconos: Lucide React (línea fina, orgánico)
- Ilustraciones: Formas orgánicas abstractas con degradados suaves
- Sin fotografías de stock - usar ilustraciones y colores

---

## 3. Architecture Overview

### High-Level Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Mobile    │  │   Desktop   │  │  Volunteer  │             │
│  │   Web App   │  │   Web App   │  │   Portal    │             │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │
└─────────┼────────────────┼────────────────┼─────────────────────┘
          │                │                │
          ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API GATEWAY (Express)                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │Auth      │  │Chat      │  │Matching  │  │Content   │       │
│  │Service   │  │Service   │  │Engine    │  │Service   │       │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘       │
└───────┼─────────────┼─────────────┼─────────────┼──────────────┘
        │             │             │             │
        ▼             ▼             ▼             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ PostgreSQL   │  │   Redis      │  │   MongoDB    │         │
│  │ (Users/Auth) │  │ (Sessions)   │  │ (Messages)   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
```

### Microservices Design
1. **Gateway Service** - API principal, manejo de requests
2. **Auth Service** - JWT, sesiones, roles
3. **Chat Service** - WebSockets, rooms, mensajes
4. **Matching Service** - Algoritmo de asignación voluntario-usuario
5. **Content Service** - Videos, audios, artículos
6. **Notification Service** - Push, email, SMS
7. **Crisis Detection Service** - Análisis de palabras clave

---

## 4. Database Schema

### PostgreSQL - Users & Auth
```sql
-- Users (unified table with role discrimination)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'volunteer', 'professional', 'admin')),
    status VARCHAR(20) DEFAULT 'active',
    
    -- Profile (nullable for anonymous users)
    display_name VARCHAR(100),
    avatar_url TEXT,
    bio TEXT,
    
    -- Professional specific
    profession VARCHAR(100),
    license_number VARCHAR(100),
    specialties TEXT[],
    consultation_fee DECIMAL(10,2) DEFAULT 0,
    
    -- Volunteer specific
    training_completed BOOLEAN DEFAULT false,
    training_date TIMESTAMP,
    reputation_score DECIMAL(3,2) DEFAULT 5.00,
    total_sessions INTEGER DEFAULT 0,
    
    -- Availability
    is_available BOOLEAN DEFAULT false,
    last_active TIMESTAMP,
    
    -- Geo
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    city VARCHAR(100),
    country VARCHAR(100),
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Sessions
CREATE TABLE sessions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    token_hash VARCHAR(255),
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Chat Sessions
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    volunteer_id UUID REFERENCES users(id),
    professional_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'waiting',
    priority VARCHAR(20) DEFAULT 'normal',
    started_at TIMESTAMP,
    ended_at TIMESTAMP,
    keywords_detected TEXT[],
    created_at TIMESTAMP DEFAULT NOW()
);

-- Volunteer Queue
CREATE TABLE volunteer_queue (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    position INTEGER,
    waiting_since TIMESTAMP DEFAULT NOW(),
    priority VARCHAR(20) DEFAULT 'normal'
);

-- Content Library
CREATE TABLE content (
    id UUID PRIMARY KEY,
    type VARCHAR(20) CHECK (type IN ('video', 'audio', 'article', 'exercise')),
    category VARCHAR(50) CHECK (category IN ('anxiety', 'depression', 'addiction', 'general')),
    title VARCHAR(255),
    description TEXT,
    url TEXT,
    thumbnail_url TEXT,
    duration_seconds INTEGER,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Support Groups
CREATE TABLE support_groups (
    id UUID PRIMARY KEY,
    name VARCHAR(100),
    description TEXT,
    category VARCHAR(50),
    max_participants INTEGER DEFAULT 20,
    is_active BOOLEAN DEFAULT true,
    scheduled_at TIMESTAMP,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Group Members
CREATE TABLE group_members (
    group_id UUID REFERENCES support_groups(id),
    user_id UUID REFERENCES users(id),
    joined_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (group_id, user_id)
);

-- Emergency Contacts (for professionals)
CREATE TABLE emergency_contacts (
    id UUID PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    type VARCHAR(50),
    is_24h BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type VARCHAR(50),
    title VARCHAR(255),
    message TEXT,
    is_read BOOLEAN DEFAULT false,
    data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### MongoDB - Messages (High-throughput)
```javascript
// messages collection
{
    _id: ObjectId,
    sessionId: UUID,
    senderId: UUID,
    senderRole: String, // 'user' | 'volunteer' | 'professional' | 'system'
    content: String,
    type: String, // 'text' | 'system' | 'alert'
    metadata: {
        isUrgent: Boolean,
        keywordsMatched: [String],
        sentiment: Number
    },
    createdAt: Date
}

// typing_indicators collection
{
    sessionId: UUID,
    userId: UUID,
    isTyping: Boolean,
    updatedAt: Date
}
```

### Redis - Real-time State
```
# Active sessions
active_sessions:{userId} -> sessionId

# Volunteer availability
volunteer_available -> SET of volunteerIds
volunteer_status:{volunteerId} -> { status, current_session, started_at }

# Chat rooms
chat_room:{sessionId} -> SET of participantIds

# Typing indicators
typing:{sessionId} -> userId (with TTL)

# Rate limiting
rate_limit:{userId}:{endpoint} -> count

# Pub/Sub channels
channel:crisis_alerts -> For real-time crisis notifications
channel:new_messages -> Session message broadcasts
```

---

## 5. API Endpoints

### Authentication
```
POST   /api/auth/register          - Registro (volunteer/professional)
POST   /api/auth/login             - Login
POST   /api/auth/logout            - Logout
POST   /api/auth/refresh           - Refresh token
POST   /api/auth/anonymous         - Crear sesión anónima
GET    /api/auth/me                - Perfil actual
PATCH  /api/auth/me                - Actualizar perfil
```

### Chat & Sessions
```
POST   /api/chat/start             - Iniciar chat (user)
GET    /api/chat/queue-position    - Posición en cola
WS     /ws/chat                   - WebSocket chat endpoint

GET    /api/chat/sessions          - Historial de sesiones (volunteer/pro)
GET    /api/chat/sessions/:id      - Detalles de sesión
PATCH  /api/chat/sessions/:id/end  - Finalizar sesión

POST   /api/chat/:sessionId/message - Enviar mensaje (REST fallback)
```

### Volunteers
```
GET    /api/volunteers/stats       - Estadísticas de voluntario
PATCH  /api/volunteers/status      - Cambiar disponibilidad
GET    /api/volunteers/history     - Historial de chats
GET    /api/volunteers/dashboard   - Dashboard principal
```

### Professionals
```
GET    /api/professionals          - Listar profesionales
GET    /api/professionals/:id      - Perfil de profesional
POST   /api/professionals/availability - Crear slot disponible
GET    /api/professionals/availability - Ver disponibilidad
POST   /api/professionals/booking  - Reservar sesión
```

### Content
```
GET    /api/content                - Listar contenido
GET    /api/content/:id            - Detalle de contenido
GET    /api/content/categories     - Categorías disponibles
GET    /api/content/recommended    - Contenido recomendado
```

### Self-Assessment
```
POST   /api/assessment/start        - Iniciar autoevaluación
GET    /api/assessment/:id         - Obtener test
POST   /api/assessment/:id/answer  - Enviar respuesta
GET    /api/assessment/:id/result  - Obtener resultado
```

### Support Groups
```
GET    /api/groups                 - Listar grupos
POST   /api/groups                 - Crear grupo
GET    /api/groups/:id             - Detalles del grupo
POST   /api/groups/:id/join        - Unirse a grupo
WS     /ws/group/:id               - WebSocket para grupo
```

### Resources
```
GET    /api/resources/emergency    - Contactos de emergencia
GET    /api/resources/nearby       - Recursos cercanos (geo)
GET    /api/resources/hotlines     - Líneas de crisis
```

---

## 6. WebSocket Events

### Client → Server
```typescript
// Chat
'chat:join'        - Unirse a sala de chat
'chat:message'    - Enviar mensaje
'chat:typing'     - Indicador de escritura
'chat:read'       - Marcar como leído
'chat:end'        - Finalizar chat

// Groups
'group:join'      - Unirse a grupo
'group:leave'     - Salir del grupo
'group:message'   - Mensaje grupal
'group:typing'    - Indicador de escritura

// Volunteers
'volunteer:status' - Cambiar estado
'volunteer:accept'  - Aceptar chat
'volunteer:transfer' - Transferir a profesional
```

### Server → Client
```typescript
// Chat
'chat:matched'    - Volunteer asignado
'chat:message'    - Nuevo mensaje
'chat:typing'     - Otro está escribiendo
'chat:ended'      - Chat finalizado
'chat:alert'      - Alerta de crisis

// Queue
'queue:position'  - Actualización de posición
'queue:estimated' - Tiempo estimado

// Crisis
'crisis:detected' - Keywords detectadas
'crisis:escalated' - Escala a profesional
```

---

## 7. Crisis Detection System

### Keyword Categories
```typescript
const CRITICAL_KEYWORDS = {
  suicide: [
    'suicidio', 'suicidarme', 'quitarme la vida', 'no quiero vivir',
    'me quiero morir', 'terminar con todo', 'mejor muerto'
  ],
  self_harm: [
    'cortarme', 'herirme', 'autolesión', 'dañarme'
  ],
  violence: [
    'matar', 'violencia', 'daño a otros'
  ]
};

const HIGH_PRIORITY_KEYWORDS = {
  crisis: [
    'no puedo más', 'no aguanto', 'me voy a volver loco',
    'peor imposible', 'ayuda urgente'
  ],
  addiction: [
    'borracho', 'drogado', 'necesito droga', 'no puedo parar'
  ]
};
```

### Detection Flow
1. Message received → Normalize text
2. Check against keyword lists
3. If match found:
   - Set priority = 'critical' or 'high'
   - Store matched keywords
   - Emit crisis:detected event
   - If critical: notify all online admins
   - Send containment message
4. All detections logged for review

---

## 8. Matching Algorithm

```typescript
async function matchUserWithVolunteer(userId: string, priority: string): Promise<string | null> {
  // 1. Get available volunteers sorted by:
  //    - Reputation score (higher first)
  //    - Current session duration (shorter first, prevent burnout)
  //    - Specialization match if available
  
  const volunteers = await redis.smembers('volunteer_available');
  
  if (volunteers.length === 0) {
    // Add to queue
    await addToQueue(userId, priority);
    return null;
  }
  
  // 2. Get volunteer stats
  const volunteerStats = await Promise.all(
    volunteers.map(async (vId) => {
      const status = await redis.hgetall(`volunteer_status:${vId}`);
      const user = await db.users.findById(vId);
      return {
        id: vId,
        reputation: user.reputation_score,
        currentSessionDuration: status.started_at 
          ? Date.now() - new Date(status.started_at).getTime()
          : 0,
        isOverloaded: status.current_session ? true : false
      };
    })
  );
  
  // 3. Sort by: not overloaded first, then reputation, then session duration
  volunteerStats.sort((a, b) => {
    if (a.isOverloaded !== b.isOverloaded) return a.isOverloaded ? 1 : -1;
    if (b.reputation !== a.reputation) return b.reputation - a.reputation;
    return a.currentSessionDuration - b.currentSessionDuration;
  });
  
  // 4. Assign first volunteer
  const selected = volunteerStats[0];
  await redis.srem('volunteer_available', selected.id);
  await redis.hset(`volunteer_status:${selected.id}`, {
    status: 'busy',
    current_session: userId,
    started_at: new Date().toISOString()
  });
  
  return selected.id;
}
```

---

## 9. Screen Wireframes (ASCII)

### Landing/Home
```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]  Inicio  Recursos  Grupos  Profesional  [Login]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    ┌───────────────────────┐                │
│                    │                       │                │
│                    │   "Cuando necesites   │                │
│                    │    hablar, aquí       │                │
│                    │    estamos"           │                │
│                    │                       │                │
│                    └───────────────────────┘                │
│                                                             │
│            ╭───────────────────────────────╮                │
│            │   🚨 NECESITO HABLAR AHORA    │  ← Pulso suave │
│            ╰───────────────────────────────╯                │
│                                                             │
│     ┌──────────┐  ┌──────────┐  ┌──────────┐                │
│     │ Ansiedad │  │Depresión │  │Adicciones│                │
│     └──────────┘  └──────────┘  └──────────┘                │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  🔉 Audio de Calma    ━━━━━━━○─────────  3:24       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Chat Screen
```
┌─────────────────────────────────────────────────────────────┐
│  ← Volver   Chat con acompañante   [Finalizar] [Reportar]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    10:42                                    │
│        ┌─────────────────────────┐                          │
│        │ Hola, estoy aquí        │                          │
│        │ contigo. ¿Cómo te      │                          │
│        │ sientes ahora?         │                          │
│        └─────────────────────────┘                          │
│                                                             │
│                    10:43                                    │
│        ┌─────────────────────────┐                          │
│        │ No sé... estoy          │                          │
│        │ sintiendo que no        │                          │
│        │ puedo más con esto...   │                          │
│        └─────────────────────────┘                          │
│                           ┌─────────────────────────────┐  │
│                           │ Escribiendo...              │  │
│                           └─────────────────────────────┘  │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 😐 │ Escribe tu mensaje...              │   Enviar   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ⚠️ Recuerda: Eres importante. Buscamos ayudarte.        │
└─────────────────────────────────────────────────────────────┘
```

### Volunteer Dashboard
```
┌─────────────────────────────────────────────────────────────┐
│  Volunteer Dashboard          [Disponible ▼] [Perfil ▼]      │
├──────────────┬──────────────────────────────────────────────┤
│              │                                              │
│  Estadísticas│  ┌────────────────────────────────────────┐  │
│  ───────────│  │                                        │  │
│  Sesiones   │  │  💬 CHAT ACTIVO                        │  │
│  hoy: 5     │  │  Usuario anónimo #4521                │  │
│              │  │  Prioridad: ⚠️ ALTA                    │  │
│  Promedio   │  │                                        │  │
│  satisfacción│ │  ───────────────────────────────────   │  │
│  ⭐ 4.8      │  │                                        │  │
│              │  │  [Messages...]                         │  │
│  Tiempo      │  │                                        │  │
│  promedio:   │  │  ───────────────────────────────────   │  │
│  12 min      │  │                                        │  │
│              │  │  [Type message...            ] [Enviar] │  │
│  Cola actual │  │                                        │  │
│  👥 3        │  └────────────────────────────────────────┘  │
│              │                                              │
│  [Historial] │  ┌────────────────────────────────────────┐  │
│  [Recursos]  │  │  Palabras clave detectadas:           │  │
│  [Ayuda]     │  │  ⚠️ "no puedo más" - Prioridad alta   │  │
│              │  └────────────────────────────────────────┘  │
└──────────────┴──────────────────────────────────────────────┘
```

### Self-Assessment
```
┌─────────────────────────────────────────────────────────────┐
│                    Autoevaluación                           │
│                                                             │
│  Pregunta 3 de 10                                          │
│  ══════════════════════░░░░░░░░░░░░░░░░░░░                  │
│                                                             │
│  ¿Con qué frecuencia en la última semana                   │
│  has sentido que nada te importa?                          │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  ○ Nunca                                            │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  ○ Varios días                                      │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  ○ Más de la mitad de los días                      │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │  ○ Casi todos los días                              │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│                        [Anterior]  [Siguiente]              │
│                                                             │
│  Tu privacidad está protegida. Esta evaluación es anónima. │
└─────────────────────────────────────────────────────────────┘
```

---

## 10. Component Inventory

### Button - Emergency
- **Default**: Fondo #E76F51, texto blanco, borde redondeado 24px
- **Hover**: Escala 1.02, sombra aumenta
- **Active**: Escala 0.98
- **Loading**: Spinner interno
- **Animation**: Pulso suave cada 2s cuando en homepage

### ChatBubble
- **User**: Alineado derecha, fondo #4A90A4, texto blanco
- **Volunteer**: Alineado izquierda, fondo #FFFFFF, borde sutil
- **System**: Centrado, fondo transparente, texto italic gris
- **Urgent**: Borde rojo, icono de alerta

### Card - Content
- **Default**: Fondo blanco, sombra suave, border-radius 16px
- **Hover**: Elevación aumenta, transición 200ms
- **Loading**: Skeleton animado
- **Error**: Mensaje de error con retry

### Input - Message
- **Default**: Borde transparente, fondo #F8F6F3
- **Focus**: Borde #4A90A4, sombra glow suave
- **Error**: Borde rojo, mensaje de error debajo
- **Disabled**: Opacidad 0.5

### Modal - Crisis
- **Overlay**: Fondo negro 60% opacidad
- **Content**: Centrado, fondo blanco, padding 32px
- **Animation**: Fade in 300ms, scale 0.95 → 1

### Toast - Notification
- **Success**: Borde verde, icono check
- **Error**: Borde rojo, icono X
- **Warning**: Borde ámbar, icono !
- **Position**: Bottom-right, stack vertical
- **Duration**: 5s default, dismissible

---

## 11. Security Implementation

### Authentication Flow
```typescript
// JWT Structure
{
  sub: userId,
  role: 'user' | 'volunteer' | 'professional' | 'admin',
  iat: timestamp,
  exp: timestamp + 24h,
  jti: uniqueId
}

// Refresh Token Flow
1. Access token expires → Client sends refresh token
2. Server validates refresh token (Redis check)
3. Issue new access token with new jti
4. Rotate refresh token
```

### Data Encryption
- Passwords: bcrypt (cost factor 12)
- Sensitive fields: AES-256-GCM
- Transport: TLS 1.3
- WebSocket: WSS only

### Rate Limiting
```typescript
// Chat messages: 10 per minute
// API requests: 100 per minute
// Auth attempts: 5 per 15 minutes
// Emergency button: 1 per session
```

### Audit Logging
- All admin actions logged
- Crisis detections logged with full context
- Session metadata (IP, user agent) for volunteer actions
- Logs encrypted at rest

---

## 12. Scalability Strategy

### Horizontal Scaling
```
                    ┌─────────────┐
                    │ Load Balancer│
                    └──────┬──────┘
           ┌───────────────┼───────────────┐
           ▼               ▼               ▼
    ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
    │  Instance 1  │ │  Instance 2  │ │  Instance 3  │
    │ (Express +   │ │ (Express +   │ │ (Express +   │
    │  Socket.io)  │ │  Socket.io)  │ │  Socket.io)  │
    └─────────────┘ └─────────────┘ └─────────────┘
           │               │               │
           └───────────────┼───────────────┘
                           ▼
                    ┌─────────────┐
                    │   Redis     │
                    │  (Pub/Sub)  │
                    └─────────────┘
```

### Database Sharding (Future)
- User data: Shard by region
- Messages: Shard by sessionId hash
- Content: Replicated across regions

### CDN Strategy
- Static assets: Vercel Edge
- Content (audio/video): CloudFront
- API: Regional deployment

---

## 13. File Structure

```
sanando-juntos/
├── frontend/                    # Next.js application
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (main)/
│   │   │   ├── page.tsx        # Landing
│   │   │   ├── chat/
│   │   │   ├── resources/
│   │   │   ├── groups/
│   │   │   ├── assessment/
│   │   │   └── professionals/
│   │   ├── volunteer/
│   │   │   └── dashboard/
│   │   ├── admin/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                 # Base components
│   │   ├── chat/               # Chat components
│   │   ├── forms/              # Form components
│   │   └── layout/             # Layout components
│   ├── hooks/                  # Custom hooks
│   ├── lib/
│   │   ├── api.ts              # API client
│   │   ├── socket.ts           # Socket.io client
│   │   └── utils.ts
│   ├── stores/                 # State management
│   └── styles/
│       └── globals.css
│
├── backend/                    # Node.js Express API
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts
│   │   │   ├── redis.ts
│   │   │   └── env.ts
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   ├── chat.controller.ts
│   │   │   ├── volunteer.controller.ts
│   │   │   └── ...
│   │   ├── services/
│   │   │   ├── matching.service.ts
│   │   │   ├── crisis.service.ts
│   │   │   ├── notification.service.ts
│   │   │   └── ...
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── rateLimit.middleware.ts
│   │   │   └── ...
│   │   ├── models/
│   │   ├── routes/
│   │   ├── socket/
│   │   │   ├── chat.handler.ts
│   │   │   └── group.handler.ts
│   │   ├── types/
│   │   └── utils/
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 14. Implementation Phases

### Phase 1: MVP (2-3 semanas)
- Landing page con botón de emergencia
- Sistema de chat básico (usuarios anónimos + voluntarios)
- Registro básico de voluntarios
- Detección de palabras clave
- Cola de espera

### Phase 2: Enhancement (2-3 semanas)
- Dashboard de voluntarios completo
- Autoevaluación
- Sistema de contenidos
- Grupos de apoyo básicos

### Phase 3: Professional (2-3 semanas)
- Registro de profesionales
- Sistema de citas
- Derivación automática
- Notificaciones

### Phase 4: Scale (2-3 semanas)
- Optimización de matching
- Analytics dashboard
- Sistema de reportes
- Geo-localización de recursos

---

## 15. Monetization Ideas

1. **Donaciones** - Botón de donación prominente
2. **Sesiones profesionales** - Gratis para básicos, pago para especializadas
3. **Certificaciones** - Para empresas que capacitan empleados
4. **API** - Para otras organizaciones de salud mental
5. **Affiliate** - Programas de bienestar corporativo
6. **Premium Content** - Cursos especializados
