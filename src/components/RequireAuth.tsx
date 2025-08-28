import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
    const { token } = useAuth()
    const location = useLocation()
    if (!token) {
        // Redirect to login, preserve where we came from
        return <Navigate to="/login" replace state={{ from: location }} />
    }
    return children
}

export default RequireAuth
