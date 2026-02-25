import React from 'react'
import { MapPin, Star, Users, Wifi, Car } from 'lucide-react'
import { Button } from './Button'

export interface Accommodation {
    id: string
    name: string
    location: string
    price: number
    rating: number
    imageUrl: string
    tags: string[]
    capacity: number
}

interface AccommodationCardProps {
    data: Accommodation
    onSelect: (id: string) => void
}

export const AccommodationCard: React.FC<AccommodationCardProps> = ({ data, onSelect }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden w-full max-w-sm mx-auto mb-4 border border-gray-100 flex flex-col hover:shadow-xl transition-shadow duration-300">
            <div className="relative h-48 overflow-hidden">
                <img
                    src={data.imageUrl}
                    alt={data.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-gray-800 shadow-sm flex items-center">
                    <Star size={12} className="text-yellow-500 mr-1 fill-yellow-500" />
                    {data.rating}
                </div>
                <div className="absolute bottom-3 left-3 bg-primary text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
                    {data.price}€ / noche
                </div>
            </div>

            <div className="p-4 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-900 leading-tight">{data.name}</h3>
                </div>

                <div className="flex items-center text-gray-500 text-sm mb-3">
                    <MapPin size={14} className="mr-1" />
                    {data.location}
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-medium flex items-center">
                        <Users size={12} className="mr-1" /> {data.capacity} Pers.
                    </span>
                    {data.tags.includes('wifi') && (
                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs font-medium flex items-center">
                            <Wifi size={12} className="mr-1" /> WiFi
                        </span>
                    )}
                    {data.tags.includes('parking') && (
                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs font-medium flex items-center">
                            <Car size={12} className="mr-1" /> Parking
                        </span>
                    )}
                </div>

                <div className="mt-auto">
                    <Button
                        className="w-full"
                        size="sm"
                        onClick={() => onSelect(data.id)}
                    >
                        Ver Detalles
                    </Button>
                </div>
            </div>
        </div>
    )
}
