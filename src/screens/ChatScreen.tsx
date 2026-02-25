import React, { useState, useRef, useEffect } from 'react'
import { Send, Menu, ArrowLeft } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { ChatBubble } from '../components/ui/ChatBubble'
import { AccommodationCard } from '../components/ui/AccommodationCard'
import { DetailModal } from '../components/ui/DetailModal'
import { type Message, type Accommodation, type PlacePhoto, type ContentBlock } from '../lib/types'
import { INITIAL_GREETING, SUGGESTIONS, MOCK_ACCOMMODATIONS } from '../lib/chatbot'
import { fetchPlacePhoto } from '../lib/googlePlaces'

const PLACE_EMOJIS = ['🏡', '🏨', '🏰', '🏕️', '🍽️', '☕', '🏛️', '⛪', '🌲', '🛏️', '🏠', '🏘️', '🍺', '🍷', '🌿'];
const EMOJI_REGEX_STR = `(?:${PLACE_EMOJIS.join('|')})`;
const EMOJI_SPLIT_REGEX = new RegExp(`(?=${EMOJI_REGEX_STR})`, 'g');

const extractPlaceQuery = (text: string): string | undefined => {
    // Pattern 1: emoji seguido del nombre
    const emojiMatchText = `^\\s*${EMOJI_REGEX_STR}\\s*\\*{0,2}([^\\n*]+?)\\*{0,2}\\s*(?:📍|\\n|$)`;
    const emojiMatch = text.match(new RegExp(emojiMatchText, 'm')) || text.match(new RegExp(`${EMOJI_REGEX_STR}\\s*\\*{0,2}([^\\n*]+?)\\*{0,2}\\s*(?:📍|\\n|$)`));

    // Pattern 2: "### N. **Nombre**" o "N. Nombre" (con o sin negritas, hasta : - \n o fin)
    const numberedMatch = text.match(/^(?:#{1,3}\s*)?\d+\.\s+\*{0,2}([^\n*:—–]+?)\*{0,2}\s*(?:[:\-–\n]|$)/m);

    // Pattern 3: Fallback para **Nombre** seguido de 📍 en la siguiente línea o misma línea
    const boldMatch = text.match(/\*\*(.+?)\*\*\s*(?:\n.*)?📍/);

    const rawName = (emojiMatch?.[1] || numberedMatch?.[1] || boldMatch?.[1] || '').trim();
    if (rawName) {
        const name = rawName.replace(/\*\*/g, '').replace(/[()]/g, '').trim();
        const addressMatch = text.match(/📍[*\s]*(?:\*\*Dirección\*\*:?\s*)?([^\n]+)/);
        const address = addressMatch ? addressMatch[1].replace(/\*\*/g, '').trim() : "";
        return address ? `${name} ${address}` : name;
    }
    return undefined;
};

const splitContentIntoBlocks = (content: string): ContentBlock[] => {
    const result: ContentBlock[] = [];
    const hasEmojiBlocks = new RegExp(EMOJI_REGEX_STR).test(content);
    const hasNumberedList = /^(?:#{1,3}\s*)?\d+\.\s+/m.test(content);

    if (hasEmojiBlocks) {
        // En lugar de dividir solo por emojis que podrían estar a mitad de un texto, dividimos con cautela.
        // Pero el lookahead (?=emoji) suele funcionar bien si los lugares están en su propio párrafo.
        for (const block of content.split(EMOJI_SPLIT_REGEX)) {
            const trimmed = block.trim();
            if (!trimmed) continue;
            const mapsUrls = trimmed.match(/https?:\/\/(?:www\.)?(?:google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|goo\.gl\/maps)[^\s)>\]]+/gi) || [];
            result.push({ text: trimmed, mapsUrl: mapsUrls[0], placeQuery: extractPlaceQuery(trimmed) });
        }
    } else if (hasNumberedList) {
        const firstItemIdx = content.search(/^(?:#{1,3}\s*)?\d+\.\s/m);
        if (firstItemIdx > 0) {
            const intro = content.slice(0, firstItemIdx).trim();
            if (intro) result.push({ text: intro });
        }
        const listPart = firstItemIdx >= 0 ? content.slice(firstItemIdx) : content;
        for (const block of listPart.split(/\n(?=(?:#{1,3}\s*)?\d+\.\s)/g)) {
            const trimmed = block.trim();
            if (!trimmed) continue;
            const mapsUrls = trimmed.match(/https?:\/\/(?:www\.)?(?:google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|goo\.gl\/maps)[^\s)>\]]+/gi) || [];
            result.push({ text: trimmed, mapsUrl: mapsUrls[0], placeQuery: extractPlaceQuery(trimmed) });
        }
    } else if (content.includes('📍')) {
        // Fallback para cuando solo hay saltos de línea y pines de ubicación pero ni números ni emojis reconocidos
        const blocks = content.split(/\n\s*\n/);
        for (const block of blocks) {
            const trimmed = block.trim();
            if (!trimmed) continue;
            const mapsUrls = trimmed.match(/https?:\/\/(?:www\.)?(?:google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|goo\.gl\/maps)[^\s)>\]]+/gi) || [];
            result.push({ text: trimmed, mapsUrl: mapsUrls[0], placeQuery: extractPlaceQuery(trimmed) });
        }
    }

    if (result.length === 0 && content.trim()) {
        const mapsUrls = content.match(/https?:\/\/(?:www\.)?(?:google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|goo\.gl\/maps)[^\s)>\]]+/gi) || [];
        result.push({ text: content.trim(), mapsUrl: mapsUrls[0] });
    }

    return result;
};

interface ChatScreenProps {
    onBack: () => void
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ onBack }) => {
    const [messages, setMessages] = useState<Message[]>([
        { id: '1', text: INITIAL_GREETING, sender: 'bot', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ])
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [isTravelQuery, setIsTravelQuery] = useState(false)
    const [step, setStep] = useState('start')
    const [showResults, setShowResults] = useState(false)
    const [selectedAcc, setSelectedAcc] = useState<Accommodation | null>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // Detecta si el mensaje es sobre un lugar o viaje
    const detectTravelQuery = (text: string): boolean => {
        const keywords = [
            'hotel', 'alojamiento', 'casa rural', 'hostal', 'apartamento', 'camping',
            'restaurante', 'bar', 'cafetería', 'taberna', 'mesón',
            'museo', 'monumento', 'castillo', 'iglesia', 'catedral', 'ermita',
            'parque', 'naturaleza', 'ruta', 'senderismo', 'montaña', 'río', 'lago',
            'pueblo', 'ciudad', 'provincia', 'comarca',
            'toledo', 'cuenca', 'albacete', 'guadalajara', 'ciudad real',
            'visitar', 'ver', 'conocer', 'recomendar', 'recomendación', 'recomendame',
            'dónde', 'donde', 'qué hay', 'que hay', 'qué ver', 'que ver',
            'qué hacer', 'que hacer', 'cómo llegar', 'como llegar',
            'dormir', 'comer', 'cenar', 'desayunar', 'alojarse',
            'viaje', 'escapada', 'excursión', 'turismo', 'turista',
            'precio', 'coste', 'reservar', 'reserva',
        ]
        const lowerText = text.toLowerCase()
        return keywords.some(kw => lowerText.includes(kw))
    }

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, isTyping, showResults])

    const WEBHOOK_URL = 'https://n8nproject-n8n.78uzpw.easypanel.host/webhook/0ae4a30d-71bc-4812-bda1-59efdcb21032'

    const handleSend = async (text: string = input) => {
        if (!text.trim()) return

        const userMsg: Message = {
            id: Date.now().toString(),
            text: text,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }

        setMessages(prev => [...prev, userMsg])
        setInput('')
        setIsTravelQuery(detectTravelQuery(text))
        setIsTyping(true)

        try {
            // Enviar mensaje al webhook
            const response = await fetch(WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: text,
                    step: step,
                    timestamp: new Date().toISOString()
                })
            })

            const rawText = await response.text()
            let botText = "Lo siento, no pude procesar tu mensaje."
            try {
                const data = JSON.parse(rawText)
                botText = data.text || data.message || data.response || data.output || botText
                if (data.nextStep) setStep(data.nextStep)
                if (data.showResults) setShowResults(true)
            } catch {
                if (rawText.trim()) botText = rawText.trim()
            }

            // Normalizar saltos de línea y procesar el texto del bot en bloques
            const normalizedText = botText.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
            const contentBlocks = splitContentIntoBlocks(normalizedText)

            // Inicializar las fotos
            const initialPlacePhotos: PlacePhoto[] = contentBlocks
                .filter(block => block.placeQuery || block.mapsUrl)
                .map(block => ({
                    url: block.mapsUrl || "",
                    query: block.placeQuery,
                    placeName: block.placeQuery,
                    loading: true,
                }))

            const messageId = (Date.now() + 1).toString()
            const botMsg: Message = {
                id: messageId,
                text: normalizedText,
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                contentBlocks: contentBlocks.length > 0 ? contentBlocks : undefined,
                placePhotos: initialPlacePhotos.length > 0 ? initialPlacePhotos : undefined
            }

            setMessages(prev => [...prev, botMsg])

            // Fecth de las fotos de manera asíncrona usando Places API
            if (initialPlacePhotos.length > 0) {
                for (const photoRequest of initialPlacePhotos) {
                    const searchQuery = photoRequest.query || (photoRequest.url ? undefined : undefined);
                    fetchPlacePhoto(photoRequest.url, searchQuery).then(result => {
                        setMessages(prev => prev.map(msg => {
                            if (msg.id !== messageId || !msg.placePhotos) return msg;

                            return {
                                ...msg,
                                placePhotos: msg.placePhotos.map(pp =>
                                    ((pp.url && pp.url === photoRequest.url) || (pp.query && pp.query === photoRequest.query))
                                        ? {
                                            ...pp,
                                            loading: false,
                                            photoUrl: result.success ? result.photoUrl : undefined,
                                            placeName: result.success ? result.placeName : (pp.placeName || "Lugar"),
                                        }
                                        : pp
                                )
                            };
                        }));
                    });
                }
            }

            setIsTyping(false)
            setIsTravelQuery(false)
        } catch (error) {
            console.error('Error al enviar mensaje:', error)

            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                text: "Lo siento, hubo un error de conexión. Por favor, inténtalo de nuevo.",
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }

            setMessages(prev => [...prev, errorMsg])
            setIsTyping(false)
            setIsTravelQuery(false)
        }
    }

    const handleSelectAccommodation = (id: string) => {
        const acc = MOCK_ACCOMMODATIONS.find(a => a.id === id) || null
        setSelectedAcc(acc)
    }

    const currentSuggestions = step === 'start' ? SUGGESTIONS.initial : step === 'location' ? SUGGESTIONS.locations : []

    return (
        <div className="flex flex-col h-full bg-gray-50">
            <DetailModal
                isOpen={!!selectedAcc}
                onClose={() => setSelectedAcc(null)}
                data={selectedAcc}
            />

            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between z-10 flex-shrink-0">
                <div className="flex items-center">
                    <button onClick={onBack} className="mr-3 text-gray-500 hover:text-primary">
                        <ArrowLeft size={24} />
                    </button>
                    <div className="flex items-center">
                        <img
                            src="/viajaclm-icon.png"
                            alt="ViajaCLM"
                            className="w-10 h-10 rounded-lg mr-3 shadow-sm object-cover"
                        />
                        <div>
                            <h1 className="font-bold text-gray-800 text-sm">ViajaCLM</h1>
                            <div className="flex items-center text-[10px] text-green-500 font-medium">
                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span>
                                Online
                            </div>
                        </div>
                    </div>
                </div>
                <button className="text-gray-400 hover:text-gray-600">
                    <Menu size={24} />
                </button>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 scroll-smooth">
                {messages.map(msg => (
                    <ChatBubble
                        key={msg.id}
                        message={msg.text}
                        isBot={msg.sender === 'bot'}
                        timestamp={msg.timestamp}
                        contentBlocks={msg.contentBlocks}
                        placePhotos={msg.placePhotos}
                    />
                ))}

                {isTyping && (
                    <ChatBubble message="" isBot={true} isTyping={true} isTravelTyping={isTravelQuery} />
                )}

                {showResults && !isTyping && (
                    <div className="mt-4 animate-fade-in pl-2 pr-2">
                        <div className="mb-2 text-sm text-gray-500 ml-2">Recomendaciones destacadas:</div>
                        {MOCK_ACCOMMODATIONS.map(acc => (
                            <AccommodationCard
                                key={acc.id}
                                data={acc}
                                onSelect={handleSelectAccommodation}
                            />
                        ))}
                        <div className="h-4"></div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-white p-3 border-t border-gray-100">
                {/* Suggestions Chips */}
                {!showResults && !isTyping && currentSuggestions.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar">
                        {currentSuggestions.map(s => (
                            <button
                                key={s}
                                onClick={() => handleSend(s)}
                                className="bg-gray-100 hover:bg-primary/10 hover:text-primary text-gray-700 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border border-gray-200"
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                )}

                <div className="flex gap-2 items-center">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Escribe un mensaje..."
                        className="flex-1"
                    />
                    <Button
                        size="icon"
                        onClick={() => handleSend()}
                        disabled={!input.trim() || isTyping}
                        className="rounded-full shadow-md"
                    >
                        <Send size={18} />
                    </Button>
                </div>
            </div>
        </div>
    )
}
