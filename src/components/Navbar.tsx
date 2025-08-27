import React from 'react'
import { Link } from 'react-router-dom'

type LinkItem = { key: string; label: string }

type Props = {
    links?: LinkItem[]
    right?: React.ReactNode
    className?: string
}

const Navbar: React.FC<Props> = ({ links = [{ key: 'home', label: 'Home' }, { key: 'register', label: 'Register' }, { key: 'attendance', label: 'Attendance' }, { key: 'admin', label: 'Dashboard' }, { key: 'login', label: 'Admin' }], right, className = '' }) => {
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
                            {links.map(l => (
                                <Link key={l.key} to={l.key === 'home' ? '/' : `/${l.key}`} className="text-sm text-gray-700 hover:text-gray-900">
                                    {l.label}
                                </Link>
                            ))}
                        </nav>
                        {right && <div className="ml-3">{right}</div>}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Navbar
