export interface PlacePhoto {
    url: string;
    query?: string;
    photoUrl?: string;
    placeName?: string;
    loading: boolean;
}

export interface ContentBlock {
    text: string;
    mapsUrl?: string;
    placeQuery?: string;
}

export interface Message {
    id: string
    text: string
    sender: 'user' | 'bot'
    timestamp: string
    placePhotos?: PlacePhoto[]
    contentBlocks?: ContentBlock[]
}

export interface UserPreferences {
    type?: string
    location?: string
    dates?: string
    guests?: number
}

export interface Accommodation {
    id: string
    name: string
    location: string
    price: number
    rating: number
    imageUrl: string
    tags: string[]
    capacity: number
    description?: string
    images?: string[]
}
