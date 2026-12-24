import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Home from './pages/home/Home.tsx'
import {useMultiplayerStore} from '../src/store/multiplayer/multiplayer.store.ts'

useMultiplayerStore.getState().initializeSocket()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Home />
  </StrictMode>,
)
