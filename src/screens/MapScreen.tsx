import React, { useState, useEffect, useCallback } from 'react'
import { GoogleMap, Marker, InfoWindow } from '@react-google-maps/api'
import { ArrowLeft, MapPin, Star, Phone, Globe, Loader2, Building2 } from 'lucide-react'
import { supabase, type Lugar } from '../lib/supabase'
import { useGoogleMaps } from '../lib/GoogleMapsProvider'

interface MapScreenProps {
    onBack: () => void
}

const mapContainerStyle = {
    width: '100%',
    height: '100%'
}

// Centro de Castilla-La Mancha
const center = {
    lat: 39.4,
    lng: -3.0
}

const mapOptions = {
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: true,
    styles: [
        {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
        }
    ]
}



// Componente para el contenido del InfoWindow con foto
const InfoWindowContent: React.FC<{
    lugar: Lugar
    placesService: google.maps.places.PlacesService | null
}> = ({ lugar, placesService }) => {
    const [photoUrl, setPhotoUrl] = useState<string | null>(null)
    const [photoLoading, setPhotoLoading] = useState(true)

    useEffect(() => {
        if (!lugar.place_id || !placesService) {
            setPhotoLoading(false)
            return
        }

        placesService.getDetails(
            {
                placeId: lugar.place_id,
                fields: ['photos']
            },
            (place, status) => {
                if (status === google.maps.places.PlacesServiceStatus.OK && place?.photos?.[0]) {
                    const url = place.photos[0].getUrl({ maxWidth: 400, maxHeight: 200 })
                    setPhotoUrl(url)
                }
                setPhotoLoading(false)
            }
        )
    }, [lugar.place_id, placesService])

    return (
        <div style={{ width: '260px', margin: '-8px -8px 0 -8px', overflow: 'visible' }}>
            {/* Foto de portada con overlay de rating */}
            <div style={{ position: 'relative', width: '100%', height: '100px', overflow: 'hidden', borderRadius: '8px 8px 0 0' }}>
                {photoLoading ? (
                    <div style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)'
                    }}>
                        <Loader2 style={{ width: '24px', height: '24px', animation: 'spin 1s linear infinite', color: '#9ca3af' }} />
                    </div>
                ) : photoUrl ? (
                    <img
                        src={photoUrl}
                        alt={lugar.nombre}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    <div style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 50%, #3b82f6 100%)'
                    }}>
                        <Building2 style={{ width: '40px', height: '40px', color: 'rgba(255,255,255,0.8)' }} />
                        <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px', marginTop: '4px', fontWeight: '500' }}>Alojamiento</span>
                    </div>
                )}

                {/* Badge de rating superpuesto */}
                {lugar.rating && (
                    <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(8px)',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                    }}>
                        <Star style={{ width: '14px', height: '14px', color: '#eab308', fill: '#eab308' }} />
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#1f2937' }}>{lugar.rating}</span>
                    </div>
                )}
            </div>

            {/* Contenido */}
            <div style={{ padding: '10px 12px 10px 12px' }}>
                {/* Nombre */}
                <h3 style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: '#1f2937',
                    margin: '0 0 4px 0',
                    lineHeight: '1.2'
                }}>
                    {lugar.nombre}
                </h3>

                {/* Dirección con icono */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px', marginBottom: '8px' }}>
                    <MapPin style={{ width: '12px', height: '12px', color: '#9ca3af', marginTop: '2px', flexShrink: 0 }} />
                    <p style={{
                        fontSize: '11px',
                        color: '#6b7280',
                        margin: 0,
                        lineHeight: '1.3',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                    }}>
                        {lugar.direccion}
                    </p>
                </div>

                {/* Acciones en fila */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {lugar.telefono_nacional && (
                        <a
                            href={`tel:${lugar.telefono_internacional}`}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '5px 10px',
                                background: '#f3f4f6',
                                borderRadius: '16px',
                                fontSize: '10px',
                                color: '#374151',
                                textDecoration: 'none',
                                fontWeight: '500'
                            }}
                        >
                            <Phone style={{ width: '10px', height: '10px', color: '#f97316' }} />
                            Llamar
                        </a>
                    )}

                    {lugar.sitio_web && (
                        <a
                            href={lugar.sitio_web}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '5px 10px',
                                background: '#f3f4f6',
                                borderRadius: '16px',
                                fontSize: '10px',
                                color: '#374151',
                                textDecoration: 'none',
                                fontWeight: '500'
                            }}
                        >
                            <Globe style={{ width: '10px', height: '10px', color: '#3b82f6' }} />
                            Web
                        </a>
                    )}

                    {lugar.url_google_maps && (
                        <a
                            href={lugar.url_google_maps}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '5px 10px',
                                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                                borderRadius: '16px',
                                fontSize: '10px',
                                color: 'white',
                                textDecoration: 'none',
                                fontWeight: '600',
                                boxShadow: '0 2px 6px rgba(249, 115, 22, 0.3)'
                            }}
                        >
                            🗺️ Maps
                        </a>
                    )}
                </div>
            </div>
        </div>
    )
}

export const MapScreen: React.FC<MapScreenProps> = ({ onBack }) => {
    const [lugares, setLugares] = useState<Lugar[]>([])
    const [selectedLugar, setSelectedLugar] = useState<Lugar | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const { isLoaded, loadError, placesService } = useGoogleMaps()

    useEffect(() => {
        fetchLugares()
    }, [])

    const fetchLugares = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('lugares')
                .select('*')

            if (error) throw error

            setLugares(data || [])
        } catch (err) {
            console.error('Error fetching lugares:', err)
            setError('Error al cargar las ubicaciones')
        } finally {
            setLoading(false)
        }
    }

    const onMapClick = useCallback(() => {
        setSelectedLugar(null)
    }, [])

    if (loadError) {
        return (
            <div className="flex flex-col h-screen bg-gray-50 items-center justify-center">
                <p className="text-red-500">Error al cargar Google Maps</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between z-20">
                <div className="flex items-center">
                    <button onClick={onBack} className="mr-3 text-gray-500 hover:text-primary">
                        <ArrowLeft size={24} />
                    </button>
                    <div className="flex items-center">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold text-xs mr-2">
                            <MapPin size={16} />
                        </div>
                        <div>
                            <h1 className="font-bold text-gray-800 text-sm">Mapa de Lugares</h1>
                            <div className="flex items-center text-[10px] text-gray-500 font-medium">
                                {lugares.length} ubicaciones
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Map Container */}
            <div className="flex-1 relative">
                {(!isLoaded || loading) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
                        <div className="flex flex-col items-center gap-2">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            <span className="text-gray-500 text-sm">Cargando mapa...</span>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
                        <p className="text-red-500">{error}</p>
                    </div>
                )}

                {isLoaded && (
                    <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        center={center}
                        zoom={8}
                        options={mapOptions}
                        onClick={onMapClick}
                    >
                        {lugares.map((lugar) => (
                            <Marker
                                key={lugar.id}
                                position={{ lat: lugar.latitud, lng: lugar.longitud }}
                                onClick={() => setSelectedLugar(lugar)}
                                title={lugar.nombre}
                                icon={{
                                    url: '/windmill-marker.png',
                                    scaledSize: new google.maps.Size(52, 52),
                                    anchor: new google.maps.Point(26, 52)
                                }}
                            />
                        ))}

                        {selectedLugar && (
                            <InfoWindow
                                position={{ lat: selectedLugar.latitud, lng: selectedLugar.longitud }}
                                onCloseClick={() => setSelectedLugar(null)}
                            >
                                <InfoWindowContent lugar={selectedLugar} placesService={placesService} />
                            </InfoWindow>
                        )}
                    </GoogleMap>
                )}
            </div>
        </div>
    )
}
