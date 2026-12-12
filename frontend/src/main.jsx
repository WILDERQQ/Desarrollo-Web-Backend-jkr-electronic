import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { SalidasProvider } from './context/SalidasContext'
import { MovimientosProvider } from './context/MovimientosContext'
import { CajaProvider } from './context/CajaContext'
import { UsuariosProvider } from './context/UsuariosContext.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <UsuariosProvider>
            <CajaProvider>
              <CartProvider>
                <SalidasProvider>
                  <MovimientosProvider>
                    <App />
                  </MovimientosProvider>
                </SalidasProvider>
              </CartProvider>
            </CajaProvider>
          </UsuariosProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)