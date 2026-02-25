import React from 'react'
import { X, MapPin, Wifi, Car, Users, Star } from 'lucide-react'
import { Button } from './Button'
import { type Accommodation } from '../../lib/types'

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    data: Accommodation | null
}

export const DetailModal: React.FC<ModalProps> = ({ isOpen, onClose, data }) => {
    if (!isOpen || !data) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 relative max-h-[90vh] flex flex-col">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 bg-white/80 p-2 rounded-full shadow-sm hover:bg-white text-gray-600"
                >
                    <X size={20} />
                </button>

                {/* Image Header */}
                <div className="h-64 relative flex-shrink-0">
                    <img
                        src={data.imageUrl}
                        alt={data.name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-12 text-white">
                        <h2 className="text-2xl font-bold">{data.name}</h2>
                        <div className="flex items-center text-sm opacity-90 mt-1">
                            <MapPin size={14} className="mr-1" />
                            {data.location}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center space-x-2">
                            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-md text-sm font-bold flex items-center">
                                <Star size={14} className="mr-1 fill-yellow-500 text-yellow-500" />
                                {data.rating}
                            </span>
                            <span className="text-gray-400 text-sm">|</span>
                            <span className="text-gray-600 text-sm underline">Ver reseñas</span>
                        </div>
                        <div className="text-xl font-bold text-primary">
                            {data.price}€ <span className="text-sm font-normal text-gray-500">/ noche</span>
                        </div>
                    </div>

                    <div className="space-y-4 mb-8">
                        <h3 className="font-bold text-gray-900">Sobre este alojamiento</h3>
                        <p className="text-gray-600 leading-relaxed text-sm">
                            {data.description || "Un lugar encantador para disfrutar de la auténtica experiencia de Castilla-La Mancha. Ideal para desconectar y disfrutar de la naturaleza y gastronomía local."}
                        </p>
                    </div>

                    <div className="space-y-4 mb-8">
                        <h3 className="font-bold text-gray-900">Servicios</h3>
                        <div className="flex flex-wrap gap-3">
                            <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-2 rounded-lg text-sm">
                                <Users size={16} />
                                {data.capacity} Personas
                            </div>
                            {data.tags.includes('wifi') && (
                                <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-2 rounded-lg text-sm">
                                    <Wifi size={16} /> WiFi
                                </div>
                            )}
                            {data.tags.includes('parking') && (
                                <div className="flex items-center gap-2 text-gray-600 bg-gray-50 px-3 py-2 rounded-lg text-sm">
                                    <Car size={16} /> Parking
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-100 bg-gray-50 mt-auto">
                    <Button className="w-full shadow-lg" size="lg">
                        Reservar Ahora
                    </Button>
                </div>
            </div>
        </div>
    )
}
