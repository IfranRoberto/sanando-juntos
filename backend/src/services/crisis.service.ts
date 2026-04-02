import type { CrisisDetection } from '../types/index.js';

const CRITICAL_KEYWORDS: Record<string, string[]> = {
  suicide: [
    'suicidio', 'suicidarme', 'quitarme la vida', 'no quiero vivir',
    'me quiero morir', 'terminar con todo', 'mejor muerto', 'mejor no estaría',
    'nadie me extrañaría', 'acabemos con esto', 'quiero desaparecer'
  ],
  self_harm: [
    'cortarme', 'herirme', 'autolesión', 'dañarme', 'hacerme daño',
    'merezco sufrir', 'quiero castigarme'
  ],
  violence: [
    'matar', 'violencia', 'daño a otros', 'venganza', 'hacer daño'
  ]
};

const HIGH_PRIORITY_KEYWORDS: Record<string, string[]> = {
  crisis: [
    'no puedo más', 'no aguanto', 'me voy a volver loco', 'peor imposible',
    'ayuda urgente', 'no sé qué hacer', 'todo está mal',
    'no tengo salida', 'estoy perdido', 'no vale la pena'
  ],
  addiction: [
    'borracho', 'drogado', 'necesito droga', 'no puedo parar', 'adicción',
    'enganchado', 'no puedo controlar', 'me perdí'
  ]
};

export class CrisisService {
  detect(message: string): CrisisDetection {
    const normalizedMessage = message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    
    const matchedCriticalKeywords: string[] = [];
    let criticalCategory: CrisisDetection['category'] = 'none';
    
    for (const [category, keywords] of Object.entries(CRITICAL_KEYWORDS)) {
      for (const keyword of keywords) {
        if (normalizedMessage.includes(keyword.toLowerCase())) {
          matchedCriticalKeywords.push(keyword);
          if (criticalCategory === 'none' || category === 'suicide') {
            criticalCategory = category as CrisisDetection['category'];
          }
        }
      }
    }

    if (matchedCriticalKeywords.length > 0) {
      return {
        isCrisis: true,
        level: 'critical',
        keywords: matchedCriticalKeywords,
        category: criticalCategory,
      };
    }

    const matchedHighKeywords: string[] = [];
    
    for (const keywords of Object.values(HIGH_PRIORITY_KEYWORDS)) {
      for (const keyword of keywords) {
        if (normalizedMessage.includes(keyword.toLowerCase())) {
          matchedHighKeywords.push(keyword);
        }
      }
    }

    if (matchedHighKeywords.length > 0) {
      return {
        isCrisis: true,
        level: 'high',
        keywords: matchedHighKeywords,
        category: 'none',
      };
    }

    return {
      isCrisis: false,
      level: 'none',
      keywords: [],
      category: 'none',
    };
  }

  getContainmentMessage(level: 'high' | 'critical'): string {
    if (level === 'critical') {
      return 'Tu seguridad es importante. Un profesional ha sido notificado y está en camino para ayudarte.';
    }
    return 'Lamento que estés pasando por un momento difícil. Estoy aquí para escucharte. ¿Quieres contarme más sobre cómo te sientes?';
  }

  getCrisisResources(): { name: string; phone: string; description: string }[] {
    return [
      {
        name: 'Línea de Crisis - España',
        phone: '917 99 37 77',
        description: 'Disponible 24/7 para apoyo en crisis',
      },
      {
        name: 'Teléfonos de la Esperanza',
        phone: '717 00 37 17',
        description: 'Apoyo emocional y prevención del suicidio',
      },
      {
        name: 'Cruz Roja',
        phone: '900 10 22 22',
        description: 'Atención de emergencias',
      },
    ];
  }
}

export const crisisService = new CrisisService();
