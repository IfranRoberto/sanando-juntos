'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, ChevronLeft, ChevronRight, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Header } from '@/components/header';
import { Footer } from '@/components/landing-sections';

const questions = [
  {
    id: 1,
    question: '¿Con qué frecuencia has sentido que nada te importa?',
    options: [
      { value: 0, label: 'Nunca' },
      { value: 1, label: 'Varios días' },
      { value: 2, label: 'Más de la mitad de los días' },
      { value: 3, label: 'Casi todos los días' },
    ],
  },
  {
    id: 2,
    question: '¿Con qué frecuencia te has sentido triste, deprimido/a o sin esperanza?',
    options: [
      { value: 0, label: 'Nunca' },
      { value: 1, label: 'Varios días' },
      { value: 2, label: 'Más de la mitad de los días' },
      { value: 3, label: 'Casi todos los días' },
    ],
  },
  {
    id: 3,
    question: '¿Con qué frecuencia has tenido problemas para conciliar el sueño o mantenerlo?',
    options: [
      { value: 0, label: 'Nunca' },
      { value: 1, label: 'Varios días' },
      { value: 2, label: 'Más de la mitad de los días' },
      { value: 3, label: 'Casi todos los días' },
    ],
  },
  {
    id: 4,
    question: '¿Con qué frecuencia te has sentido cansado/a o con poca energía?',
    options: [
      { value: 0, label: 'Nunca' },
      { value: 1, label: 'Varios días' },
      { value: 2, label: 'Más de la mitad de los días' },
      { value: 3, label: 'Casi todos los días' },
    ],
  },
  {
    id: 5,
    question: '¿Con qué frecuencia has sentido poco apetito o has comido en exceso?',
    options: [
      { value: 0, label: 'Nunca' },
      { value: 1, label: 'Varios días' },
      { value: 2, label: 'Más de la mitad de los días' },
      { value: 3, label: 'Casi todos los días' },
    ],
  },
  {
    id: 6,
    question: '¿Con qué frecuencia te has sentido mal contigo mismo/a, o que eres un fracaso?',
    options: [
      { value: 0, label: 'Nunca' },
      { value: 1, label: 'Varios días' },
      { value: 2, label: 'Más de la mitad de los días' },
      { value: 3, label: 'Casi todos los días' },
    ],
  },
  {
    id: 7,
    question: '¿Con qué frecuencia has tenido dificultad para concentrarte en actividades?',
    options: [
      { value: 0, label: 'Nunca' },
      { value: 1, label: 'Varios días' },
      { value: 2, label: 'Más de la mitad de los días' },
      { value: 3, label: 'Casi todos los días' },
    ],
  },
];

const results = [
  {
    range: [0, 4],
    title: 'Bienestar emocional',
    description: 'Tus respuestas indican un nivel saludable de bienestar emocional. Sigue cuidando tu salud mental con las estrategias que te funcionan.',
    color: '#00B894',
    recommendations: [
      'Continúa con tus actividades que te generan bienestar',
      'Mantén tus hábitos saludables de sueño y alimentación',
      'Practica técnicas de relajación de forma preventiva',
    ],
    action: { text: 'Explorar recursos', href: '/resources' },
  },
  {
    range: [5, 9],
    title: 'Leve malestar emocional',
    description: 'Estás experimentando algunos días difíciles. Es importante prestarte atención y buscar formas de autocuidado.',
    color: '#FDCB6E',
    recommendations: [
      'Dedica tiempo a actividades que disfrutes',
      'Habla con alguien de confianza sobre cómo te sientes',
      'Considera hablar con un voluntario en nuestra plataforma',
      'Practica técnicas de respiración y mindfulness',
    ],
    action: { text: 'Hablar con alguien', href: '/chat' },
  },
  {
    range: [10, 14],
    title: 'Malestar emocional moderado',
    description: 'Tus respuestas sugieren que estás pasando por un período difícil. Te recomendamos buscar apoyo profesional.',
    color: '#E8A87C',
    recommendations: [
      'Habla con un profesional de salud mental',
      'No dudes en contactar a nuestros voluntarios',
      'Cuida tu rutina de sueño y alimentación',
      'Considera técnicas de terapia cognitivo-conductual',
    ],
    action: { text: 'Buscar ayuda profesional', href: '/resources#professionals' },
  },
  {
    range: [15, 21],
    title: 'Malestar emocional significativo',
    description: 'Tu bienestar es nuestra prioridad. Te recomendamos buscar ayuda profesional lo antes posible.',
    color: '#E76F51',
    recommendations: [
      'Es importante que consultes con un profesional',
      'Nuestros voluntarios están disponibles para escucharte',
      'No estás solo/a en esto',
      'Hay ayuda disponible y la situación puede mejorar',
    ],
    action: { text: 'Hablar ahora', href: '/chat' },
  },
];

export default function AssessmentPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswer = (value: number) => {
    setAnswers({ ...answers, [currentQuestion]: value });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const getScore = () => {
    return Object.values(answers).reduce((sum, val) => sum + val, 0);
  };

  const getResult = () => {
    const score = getScore();
    return results.find(r => score >= r.range[0] && score <= r.range[1]) || results[0];
  };

  if (showResults) {
    const result = getResult();
    
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F6F3]">
        <Header />
        
        <main className="flex-1 py-12 px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <div 
                className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${result.color}20` }}
              >
                <Heart className="w-10 h-10" style={{ color: result.color }} />
              </div>
              <h1 className="font-['Nunito'] font-bold text-3xl text-[#2D3436] mb-2">
                Resultados
              </h1>
              <p className="text-[#636E72]">
                Puntuación: {getScore()} de {questions.length * 3}
              </p>
            </div>

            <Card className="mb-8">
              <div 
                className="px-4 py-2 rounded-full inline-flex items-center gap-2 mb-4"
                style={{ backgroundColor: `${result.color}20`, color: result.color }}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: result.color }} />
                <span className="font-medium">{result.title}</span>
              </div>
              
              <p className="text-[#636E72] mb-6">
                {result.description}
              </p>

              <h3 className="font-semibold text-[#2D3436] mb-3">
                Recomendaciones:
              </h3>
              <ul className="space-y-2 mb-6">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-[#636E72]">
                    <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: result.color }} />
                    {rec}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href={result.action.href} className="flex-1">
                  <Button 
                    className="w-full"
                    style={{ backgroundColor: result.color }}
                  >
                    {result.action.text}
                  </Button>
                </Link>
                <Button variant="outline" onClick={() => {
                  setShowResults(false);
                  setCurrentQuestion(0);
                  setAnswers({});
                }}>
                  Repetir test
                </Button>
              </div>
            </Card>

            <div className="flex items-center gap-3 p-4 bg-[#4A90A4]/10 rounded-xl text-[#636E72]">
              <Shield className="w-5 h-5 text-[#4A90A4] flex-shrink-0" />
              <p className="text-sm">
                Esta evaluación es informativa y no sustituye el diagnóstico profesional.
                Si estás en crisis, por favor contacta inmediatamente a una línea de emergencia.
              </p>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const selectedAnswer = answers[currentQuestion];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F3]">
      <Header />
      
      <main className="flex-1 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-[#636E72]">
                Pregunta {currentQuestion + 1} de {questions.length}
              </span>
              <span className="text-sm text-[#636E72]">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-2 bg-[#4A90A4]/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#4A90A4] rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <Card className="mb-8">
            <h1 className="font-['Nunito'] font-bold text-2xl text-[#2D3436] mb-8 text-center">
              {question.question}
            </h1>

            <div className="space-y-3">
              {question.options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleAnswer(option.value)}
                  className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                    selectedAnswer === option.value
                      ? 'border-[#4A90A4] bg-[#4A90A4]/5'
                      : 'border-[#4A90A4]/20 hover:border-[#4A90A4]/40'
                  }`}
                >
                  <span className={`font-medium ${
                    selectedAnswer === option.value
                      ? 'text-[#4A90A4]'
                      : 'text-[#2D3436]'
                  }`}>
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <div className="flex justify-between">
            <Button
              variant="ghost"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Anterior
            </Button>
            <Button
              variant="primary"
              onClick={handleNext}
              disabled={selectedAnswer === undefined}
            >
              {currentQuestion === questions.length - 1 ? 'Ver resultados' : 'Siguiente'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="mt-8 flex items-center gap-3 p-4 bg-[#4A90A4]/10 rounded-xl text-[#636E72]">
            <Shield className="w-5 h-5 text-[#4A90A4] flex-shrink-0" />
            <p className="text-sm">
              Tu privacidad está protegida. Esta evaluación es completamente anónima
              y no se almacena ningún dato personal.
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
