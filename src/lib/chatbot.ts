import { type Accommodation } from './types'

export const INITIAL_GREETING = "¡Hola! 👋 Soy ViajaCLM, tu asistente de turismo en Castilla-La Mancha. Estoy aquí para ayudarte a encontrar el alojamiento perfecto para tu escapada. ¿Qué tipo de experiencia buscas?"

export const MOCK_ACCOMMODATIONS: Accommodation[] = [
    {
        id: '1',
        name: 'Casa Rural El Molino',
        location: 'Consuegra, Toledo',
        price: 120,
        rating: 4.8,
        imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000',
        tags: ['wifi', 'jardin', 'chimenea'],
        capacity: 6,
        description: 'Preciosa casa rural situada a los pies de los molinos de viento. Disfruta de la tranquilidad y las vistas únicas.'
    },
    {
        id: '2',
        name: 'Cabañas del Bosque',
        location: 'Riópar, Albacete',
        price: 95,
        rating: 4.9,
        imageUrl: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&q=80&w=1000',
        tags: ['wifi', 'parking', 'senderismo'],
        capacity: 4,
        description: 'Cabañas de madera en pleno parque natural del Nacimiento del Río Mundo. Conexión total con la naturaleza.'
    },
    {
        id: '3',
        name: 'Palacio de la Mancha',
        location: 'Almagro, Ciudad Real',
        price: 150,
        rating: 4.7,
        imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1000',
        tags: ['piscina', 'historico', 'lujo'],
        capacity: 2,
        description: 'Antiguo palacio reformado en el centro histórico, combinando el lujo moderno con la arquitectura tradicional.'
    }
]

export const SUGGESTIONS = {
    initial: ['Casa rural', 'Hotel con encanto', 'Apartamento', 'Camping'],
    locations: ['Toledo', 'Cuenca', 'Ciudad Real', 'Albacete', 'Guadalajara'],
    confirm: ['Ver resultados', 'Volver a empezar']
}

export function generateBotResponse(text: string, step: string): { text: string, nextStep: string, showResults?: boolean } {
    // Simple containment check instead of unused lowerText

    if (step === 'start') {
        return {
            text: `¡Excelente elección! 🏡 Las opciones de ${text} en Castilla-La Mancha son perfectas para desconectar. ¿En qué provincia te gustaría alojarte?`,
            nextStep: 'location'
        }
    }

    if (step === 'location') {
        return {
            text: `¡${text} es una zona maravillosa! 📍\nHe encontrado algunas opciones increíbles para ti. Aquí tienes mis recomendaciones:`,
            nextStep: 'results',
            showResults: true
        }
    }

    return {
        text: "¿En qué más puedo ayudarte?",
        nextStep: step
    }
}
