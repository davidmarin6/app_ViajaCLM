import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://gxxawcabaumewbprimrw.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd4eGF3Y2FiYXVtZXdicHJpbXJ3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2OTYyMTcyMCwiZXhwIjoyMDg1MTk3NzIwfQ.VQcEsggIIoLDHf7DlDEF_p9987Q_96p8uM8G2IE36AQ'

export const supabase = createClient(supabaseUrl, supabaseKey)

export interface Lugar {
    id: number
    place_id: string
    nombre: string
    direccion: string
    telefono_nacional: string
    telefono_internacional: string
    latitud: number
    longitud: number
    rating: number
    url_google_maps: string
    sitio_web: string
    tipos: string
    categoria: string | null
    ciudad: string | null
    provincia: string | null
}
