import { createRoot } from 'react-dom/client'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/pixelify-sans/latin-700.css'
import './style.css'
import { App } from './App'
createRoot(document.getElementById('root')!).render(<App />)
