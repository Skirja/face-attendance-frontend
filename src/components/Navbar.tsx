import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'

type Props = {
    right?: React.ReactNode
    className?: string
}

const Navbar: React.FC<Props> = ({ right, className = '' }) => {
    const { token } = useAuth()
    // Admin link points to /admin when logged in, otherwise to /login
    const adminPath = token ? '/admin' : '/login'
    return (
        <div className={`fixed top-0 left-0 right-0 bg-white/95 backdrop-blur border-b border-gray-200 z-50 ${className}`}>
            <div className="max-w-4xl mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-3">
                        <img src="/vite.svg" alt="logo" className="h-8" />
                        <span className="font-semibold text-sm">Face Attendance</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <nav className="flex gap-3">
                            <Link to="/" className="text-sm text-gray-700 hover:text-gray-900">Home</Link>
                            <Link to="/register" className="text-sm text-gray-700 hover:text-gray-900">Register</Link>
                            <Link to="/attendance" className="text-sm text-gray-700 hover:text-gray-900">Attendance</Link>
                            <Link to={adminPath} className="text-sm text-gray-700 hover:text-gray-900">Admin</Link>
                        </nav>
                        {right && <div className="ml-3">{right}</div>}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Navbar
