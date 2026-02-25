import { useState } from 'react'
import { MessageCircle, Map, Building2 } from 'lucide-react'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { ChatScreen } from './screens/ChatScreen'
import { MapScreen } from './screens/MapScreen'
import { ListingsScreen } from './screens/ListingsScreen'
import { GoogleMapsProvider } from './lib/GoogleMapsProvider'

type Screen = 'welcome' | 'chat' | 'map' | 'listings'

function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [hasStarted, setHasStarted] = useState(false)

  const handleStart = () => {
    setHasStarted(true)
    setScreen('chat')
  }

  const handleBack = () => {
    setHasStarted(false)
    setScreen('welcome')
  }

  if (!hasStarted) {
    return (
      <div className="font-sans text-gray-900">
        <WelcomeScreen onStart={handleStart} />
      </div>
    )
  }

  return (
    <GoogleMapsProvider>
      <div className="font-sans text-gray-900 h-screen flex flex-col">
        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          {screen === 'chat' && (
            <ChatScreen onBack={handleBack} />
          )}

          {screen === 'map' && (
            <MapScreen onBack={handleBack} />
          )}

          {screen === 'listings' && (
            <ListingsScreen onBack={handleBack} />
          )}
        </div>

        {/* Bottom Navigation */}
        <nav className="bg-white border-t border-gray-200 px-4 py-2 flex justify-around items-center safe-area-bottom">
          <button
            onClick={() => setScreen('chat')}
            className={`flex flex-col items-center py-2 px-3 rounded-lg transition-all ${screen === 'chat'
              ? 'text-primary'
              : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            <MessageCircle size={22} className={screen === 'chat' ? 'fill-primary/20' : ''} />
            <span className="text-[10px] mt-1 font-medium">Chat</span>
          </button>

          <button
            onClick={() => setScreen('listings')}
            className={`flex flex-col items-center py-2 px-3 rounded-lg transition-all ${screen === 'listings'
              ? 'text-primary'
              : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            <Building2 size={22} className={screen === 'listings' ? 'fill-primary/20' : ''} />
            <span className="text-[10px] mt-1 font-medium">Alojamientos</span>
          </button>

          <button
            onClick={() => setScreen('map')}
            className={`flex flex-col items-center py-2 px-3 rounded-lg transition-all ${screen === 'map'
              ? 'text-primary'
              : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            <Map size={22} className={screen === 'map' ? 'fill-primary/20' : ''} />
            <span className="text-[10px] mt-1 font-medium">Mapa</span>
          </button>
        </nav>
      </div>
    </GoogleMapsProvider>
  )
}

export default App

