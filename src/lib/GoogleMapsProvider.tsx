import React, { createContext, useContext, useRef, useState, useEffect, type ReactNode } from 'react'
import { useJsApiLoader } from '@react-google-maps/api'

// API Key centralizada
const GOOGLE_MAPS_API_KEY = 'AIzaSyDS_pqIroU6m_-X71VXyErYtji_52FbeoY'
const LIBRARIES: ("places")[] = ['places']

interface GoogleMapsContextType {
    isLoaded: boolean
    loadError: Error | undefined
    placesService: google.maps.places.PlacesService | null
}

const GoogleMapsContext = createContext<GoogleMapsContextType>({
    isLoaded: false,
    loadError: undefined,
    placesService: null
})

export const useGoogleMaps = () => useContext(GoogleMapsContext)

interface GoogleMapsProviderProps {
    children: ReactNode
}

export const GoogleMapsProvider: React.FC<GoogleMapsProviderProps> = ({ children }) => {
    const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null)
    const placesRef = useRef<HTMLDivElement>(null)

    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: GOOGLE_MAPS_API_KEY,
        libraries: LIBRARIES
    })

    useEffect(() => {
        if (isLoaded && placesRef.current && !placesService) {
            setPlacesService(new google.maps.places.PlacesService(placesRef.current))
        }
    }, [isLoaded, placesService])

    return (
        <GoogleMapsContext.Provider value={{ isLoaded, loadError, placesService }}>
            {/* Hidden div for PlacesService */}
            <div ref={placesRef} style={{ display: 'none' }} />
            {children}
        </GoogleMapsContext.Provider>
    )
}
