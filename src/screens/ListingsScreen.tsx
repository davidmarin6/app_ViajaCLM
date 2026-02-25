import React, { useState, useEffect, useMemo } from 'react'
import { ArrowLeft, Star, Phone, Globe, MapPin, Filter, X, Loader2, Building2, Search } from 'lucide-react'
import { supabase, type Lugar } from '../lib/supabase'
import { useGoogleMaps } from '../lib/GoogleMapsProvider'

interface ListingsScreenProps {
    onBack: () => void
}

// Gradientes atractivos para los alojamientos sin foto
const GRADIENTS = [
    'from-orange-400 to-rose-500',
    'from-blue-400 to-indigo-500',
    'from-emerald-400 to-teal-500',
    'from-purple-400 to-pink-500',
    'from-amber-400 to-orange-500',
]

// Componente para mostrar imagen del lugar
const PlaceImage: React.FC<{
    placeId: string
    name: string
    index: number
    placesService: google.maps.places.PlacesService | null
}> = ({ placeId, name, index, placesService }) => {
    const [photoUrl, setPhotoUrl] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        if (!placeId || !placesService) {
            setLoading(false)
            setError(true)
            return
        }

        placesService.getDetails(
            {
                placeId: placeId,
                fields: ['photos']
            },
            (place, status) => {
                if (status === google.maps.places.PlacesServiceStatus.OK && place?.photos?.[0]) {
                    const url = place.photos[0].getUrl({ maxWidth: 400, maxHeight: 300 })
                    setPhotoUrl(url)
                    setLoading(false)
                } else {
                    setLoading(false)
                    setError(true)
                }
            }
        )
    }, [placeId, placesService])

    const gradientClass = GRADIENTS[index % GRADIENTS.length]

    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
        )
    }

    if (error || !photoUrl) {
        return (
            <div className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${gradientClass}`}>
                <Building2 className="w-10 h-10 text-white/70" />
                <span className="text-white/80 text-xs mt-1 font-medium">Alojamiento</span>
            </div>
        )
    }

    return (
        <img
            src={photoUrl}
            alt={name}
            className="w-full h-full object-cover"
            onError={() => setError(true)}
        />
    )
}

// Función para extraer ciudad de la dirección
const extractCity = (direccion: string): string => {
    if (!direccion) return 'Sin ciudad'
    const parts = direccion.split(',')
    if (parts.length >= 2) {
        // Normalmente el formato es "Calle, Código Ciudad, España"
        const cityPart = parts[parts.length - 2].trim()
        // Extraer solo el nombre de la ciudad (quitar código postal)
        const cityMatch = cityPart.match(/\d{5}\s*(.+)/)
        if (cityMatch) return cityMatch[1].trim()
        return cityPart
    }
    return 'Sin ciudad'
}

const RATING_OPTIONS = [
    { value: 0, label: 'Todos' },
    { value: 4, label: '4+ ⭐' },
    { value: 4.5, label: '4.5+ ⭐' },
]

export const ListingsScreen: React.FC<ListingsScreenProps> = ({ onBack }) => {
    const [lugares, setLugares] = useState<Lugar[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showFilters, setShowFilters] = useState(false)
    const [selectedCity, setSelectedCity] = useState<string>('')
    const [minRating, setMinRating] = useState<number>(0)
    const [searchQuery, setSearchQuery] = useState<string>('')

    // Obtener servicio de places del contexto
    const { placesService } = useGoogleMaps()

    useEffect(() => {
        fetchLugares()
    }, [])

    const fetchLugares = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('lugares')
                .select('*')
                .order('rating', { ascending: false })

            if (error) throw error

            setLugares(data || [])
        } catch (err) {
            console.error('Error fetching lugares:', err)
            setError('Error al cargar los alojamientos')
        } finally {
            setLoading(false)
        }
    }

    // Extraer ciudades únicas de las direcciones
    const cities = useMemo(() => {
        const citySet = new Set<string>()
        lugares.forEach(lugar => {
            const city = extractCity(lugar.direccion)
            if (city !== 'Sin ciudad') citySet.add(city)
        })
        return Array.from(citySet).sort()
    }, [lugares])

    // Filtrar lugares
    const filteredLugares = useMemo(() => {
        return lugares.filter(lugar => {
            const city = extractCity(lugar.direccion)
            const matchesCity = !selectedCity || city === selectedCity
            const matchesRating = !minRating || (lugar.rating && lugar.rating >= minRating)
            const matchesSearch = !searchQuery ||
                lugar.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
                lugar.direccion.toLowerCase().includes(searchQuery.toLowerCase())
            return matchesCity && matchesRating && matchesSearch
        })
    }, [lugares, selectedCity, minRating, searchQuery])

    const clearFilters = () => {
        setSelectedCity('')
        setMinRating(0)
        setSearchQuery('')
    }

    const hasActiveFilters = selectedCity || minRating > 0 || searchQuery

    return (
        <div className="flex flex-col h-screen bg-gray-50">


            {/* Header */}
            <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between z-20">
                <div className="flex items-center">
                    <button onClick={onBack} className="mr-3 text-gray-500 hover:text-primary">
                        <ArrowLeft size={24} />
                    </button>
                    <div className="flex items-center">
                        <img
                            src="/viajaclm-icon.png"
                            alt="ViajaCLM"
                            className="w-9 h-9 rounded-lg mr-2"
                        />
                        <div>
                            <h1 className="font-bold text-gray-800 text-sm">Alojamientos</h1>
                            <div className="flex items-center text-[10px] text-gray-500 font-medium">
                                {filteredLugares.length} de {lugares.length} lugares
                            </div>
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`p-2 rounded-lg transition-colors ${hasActiveFilters ? 'bg-primary text-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                >
                    <Filter size={20} />
                </button>
            </header>

            {/* Search Bar */}
            <div className="bg-white px-4 py-2 border-b border-gray-100">
                <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar alojamiento..."
                        className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
                <div className="bg-white border-b border-gray-200 px-4 py-3 animate-fade-in">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-700">Filtros</span>
                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="text-xs text-primary flex items-center gap-1"
                            >
                                <X size={14} />
                                Limpiar
                            </button>
                        )}
                    </div>

                    {/* City Filter */}
                    <div className="mb-3">
                        <label className="text-xs text-gray-500 mb-1 block">Ciudad</label>
                        <select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        >
                            <option value="">Todas las ciudades</option>
                            {cities.map(city => (
                                <option key={city} value={city}>{city}</option>
                            ))}
                        </select>
                    </div>

                    {/* Rating Filter */}
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Calificación mínima</label>
                        <div className="flex gap-2">
                            {RATING_OPTIONS.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => setMinRating(option.value)}
                                    className={`flex-1 py-2 px-3 text-xs rounded-lg border transition-colors ${minRating === option.value
                                        ? 'bg-primary text-white border-primary'
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                                        }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                {loading && (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex flex-col items-center gap-2">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            <span className="text-gray-500 text-sm">Cargando alojamientos...</span>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-red-500">{error}</p>
                    </div>
                )}

                {!loading && !error && filteredLugares.length === 0 && (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <p className="text-gray-500 mb-2">No se encontraron alojamientos</p>
                            {hasActiveFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="text-primary text-sm"
                                >
                                    Limpiar filtros
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {!loading && !error && (
                    <div className="grid gap-4">
                        {filteredLugares.map((lugar) => (
                            <div
                                key={lugar.id}
                                className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow"
                            >
                                {/* Image */}
                                <div className="relative h-40">
                                    <PlaceImage placeId={lugar.place_id} name={lugar.nombre} index={lugar.id} placesService={placesService} />
                                    {lugar.rating && (
                                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1">
                                            <Star size={12} className="text-yellow-500 fill-yellow-500" />
                                            <span className="text-xs font-semibold">{lugar.rating}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <h3 className="font-bold text-gray-800 mb-1 line-clamp-1">
                                        {lugar.nombre}
                                    </h3>

                                    <div className="flex items-start gap-1 text-gray-500 text-xs mb-3">
                                        <MapPin size={12} className="mt-0.5 flex-shrink-0" />
                                        <span className="line-clamp-2">{lugar.direccion}</span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {lugar.telefono_nacional && (
                                            <a
                                                href={`tel:${lugar.telefono_internacional}`}
                                                className="flex items-center gap-1 text-xs text-primary hover:underline"
                                            >
                                                <Phone size={12} />
                                                Llamar
                                            </a>
                                        )}

                                        {lugar.sitio_web && (
                                            <a
                                                href={lugar.sitio_web}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-1 text-xs text-primary hover:underline"
                                            >
                                                <Globe size={12} />
                                                Web
                                            </a>
                                        )}

                                        {lugar.url_google_maps && (
                                            <a
                                                href={lugar.url_google_maps}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="ml-auto text-xs bg-primary text-white px-3 py-1.5 rounded-full hover:bg-primary/90 transition-colors"
                                            >
                                                Ver en Maps
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
