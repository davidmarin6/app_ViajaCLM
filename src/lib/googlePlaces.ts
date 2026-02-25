interface PlacePhotoResponse {
    success: boolean;
    photoUrl?: string;
    placeName?: string;
    error?: string;
}

/**
 * Extracts search query from a Google Maps URL
 */
export const extractQueryFromUrl = (url: string): string | null => {
    // Pattern for /place/NAME/ URLs
    const placeMatch = url.match(/\/place\/([^/@]+)/);
    if (placeMatch) {
        return decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    }

    // Pattern for /search/ URLs
    const searchMatch = url.match(/\/search\/([^/@]+)/);
    if (searchMatch) {
        return decodeURIComponent(searchMatch[1].replace(/\+/g, ' '));
    }

    // Pattern for q= parameter
    const queryMatch = url.match(/[?&]q=([^&]+)/);
    if (queryMatch) {
        return decodeURIComponent(queryMatch[1].replace(/\+/g, ' '));
    }

    return null;
};

// Div oculto singleton para PlacesService
let placesServiceInstance: google.maps.places.PlacesService | null = null;

const getPlacesService = (): google.maps.places.PlacesService | null => {
    if (placesServiceInstance) return placesServiceInstance;

    if (typeof google === 'undefined' || !google.maps?.places) return null;

    const div = document.createElement('div');
    div.style.display = 'none';
    document.body.appendChild(div);
    placesServiceInstance = new google.maps.places.PlacesService(div);
    return placesServiceInstance;
};

/**
 * Espera hasta que Google Maps Places API esté disponible (máx. 5s)
 */
const waitForPlacesService = (): Promise<google.maps.places.PlacesService | null> => {
    return new Promise((resolve) => {
        const service = getPlacesService();
        if (service) { resolve(service); return; }

        const maxAttempts = 10;
        let attempts = 0;
        const interval = setInterval(() => {
            attempts++;
            const svc = getPlacesService();
            if (svc) {
                clearInterval(interval);
                resolve(svc);
            } else if (attempts >= maxAttempts) {
                clearInterval(interval);
                console.warn('[Places] API not available after 5s');
                resolve(null);
            }
        }, 500);
    });
};

/**
 * Fetches a photo for a Google Maps place using the JS Places API directly
 */
export const fetchPlacePhoto = async (
    mapsUrl: string,
    queryHint?: string
): Promise<PlacePhotoResponse> => {
    try {
        const service = await waitForPlacesService();
        if (!service) {
            console.warn('Google Places API not loaded yet');
            return { success: false, error: 'Google Places API not loaded' };
        }

        const query = queryHint || extractQueryFromUrl(mapsUrl);
        if (!query) {
            console.log('Could not extract place info from URL:', mapsUrl);
            return { success: false, error: 'Could not parse Google Maps URL' };
        }

        return new Promise((resolve) => {
            service.textSearch(
                { query: query + ' Castilla-La Mancha España' },
                (results, status) => {
                    if (
                        status === google.maps.places.PlacesServiceStatus.OK &&
                        results &&
                        results[0]
                    ) {
                        console.log("[PhotoFetch] API Success for:", query, results[0]);
                        const place = results[0];
                        const hasPhotos = place.photos && place.photos.length > 0;
                        console.log(`[PhotoFetch] Result for "${query}": Photos found? ${hasPhotos} (${place.photos?.length || 0})`);

                        const photo = place.photos?.[0];
                        const photoUrl = photo
                            ? photo.getUrl({ maxWidth: 600, maxHeight: 300 })
                            : undefined;

                        resolve({
                            success: !!photoUrl,
                            photoUrl,
                            placeName: place.name || query,
                        });
                    } else {
                        resolve({
                            success: false,
                            error: `Places API returned status: ${status}`,
                        });
                    }
                }
            );
        });
    } catch (error) {
        console.error('Error fetching place photo:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
};
