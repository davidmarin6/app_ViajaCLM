import React from 'react'
import { Button } from '../components/ui/Button'
import { Wind, Castle } from 'lucide-react'

interface WelcomeScreenProps {
    onStart: () => void
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 to-blue-50 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-10 right-10 opacity-10 text-primary">
                <Wind size={120} />
            </div>
            <div className="absolute bottom-10 left-10 opacity-10 text-secondary">
                <Castle size={120} />
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10">
                <div className="mb-8">
                    <img
                        src="/viajaclm-icon.png"
                        alt="ViajaCLM Logo"
                        className="w-32 h-32 rounded-2xl shadow-lg"
                    />
                </div>

                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                    Viaja<span className="text-primary">CLM</span>
                </h1>
                <p className="text-lg text-gray-600 mb-8 max-w-xs leading-relaxed">
                    Descubre Castilla-La Mancha como nunca antes. Tu asistente personal de turismo.
                </p>

                <Button
                    size="lg"
                    onClick={onStart}
                    className="w-full max-w-xs shadow-xl shadow-primary/20 animate-pulse hover:animate-none"
                >
                    Comenzar Aventura
                </Button>
            </div>

            <div className="p-4 text-center text-xs text-gray-400">
                Hecho con ❤️ para CLM
            </div>
        </div>
    )
}
