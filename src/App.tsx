import React, { useState } from 'react'
import './App.css'
import { AuthProvider } from './lib/auth'
import Register from './pages/Register'
import Attendance from './pages/Attendance'

const App: React.FC = () => {
  const [route, setRoute] = useState<'home' | 'register' | 'attendance'>('home');

  return (
    <AuthProvider>
      <div style={{ padding: 16 }}>
        <nav style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setRoute('home')}>Home</button>
          <button onClick={() => setRoute('register')}>Register</button>
          <button onClick={() => setRoute('attendance')}>Attendance</button>
        </nav>

        <main style={{ marginTop: 16 }}>
          {route === 'home' && <div><h1>Face Attendance (demo)</h1><p>Use the navigation to open Register or Attendance pages.</p></div>}
          {route === 'register' && <Register />}
          {route === 'attendance' && <Attendance />}
        </main>
      </div>
    </AuthProvider>
  )
}

export default App
