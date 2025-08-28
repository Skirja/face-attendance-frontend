import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { UserIcon, LockClosedIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

const JWT_KEY = import.meta.env.VITE_JWT_STORAGE_KEY || 'jwt_token'

const Login: React.FC = () => {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    const [messageType, setMessageType] = useState<'error' | 'success' | 'info'>('error')
    const [loading, setLoading] = useState(false)
    const { setToken } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const from = (location.state as any)?.from?.pathname || '/admin'

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setMessage(null)
        setLoading(true)

        // Basic validation
        if (!username.trim() || !password.trim()) {
            setMessage('Username dan password wajib diisi')
            setMessageType('error')
            setLoading(false)
            return
        }

        // Call backend login if API_URL configured, otherwise fallback to dev behavior
        const API_URL = import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || ''
        try {
            if (API_URL) {
                const FRONTEND_TOKEN = import.meta.env.VITE_FRONTEND_TOKEN || import.meta.env.REACT_APP_FRONTEND_TOKEN || ''
                const headers: Record<string, string> = { 'Content-Type': 'application/json' }
                if (FRONTEND_TOKEN) headers['X-FRONTEND-TOKEN'] = FRONTEND_TOKEN
                const res = await fetch(`${API_URL}/api/auth/login`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ username, password }),
                })
                const body = await res.json()
                if (!res.ok) {
                    setMessage(body.error || 'Login gagal')
                    setMessageType('error')
                    setLoading(false)
                    return
                }
                const token = body.access_token || body.accessToken || body.token || body.accessToken
                if (token) {
                    try { localStorage.setItem(JWT_KEY, token) } catch { }
                    setToken(token)
                    setMessage('Login berhasil! Mengalihkan...')
                    setMessageType('success')
                    setTimeout(() => navigate(from, { replace: true }), 1000)
                    return
                } else {
                    setMessage('Login tidak mengembalikan token')
                    setMessageType('error')
                    setLoading(false)
                    return
                }
            } else {
                // fallback dev behavior
                await new Promise(r => setTimeout(r, 400))
                if (username === 'admin' && password === 'admin') {
                    try { localStorage.setItem(JWT_KEY, 'dev-token-admin') } catch { }
                    setToken('dev-token-admin')
                    setMessage('Login berhasil! Mengalihkan...')
                    setMessageType('success')
                    setTimeout(() => navigate(from, { replace: true }), 1000)
                    return
                }
                setMessage('Kredensial salah — gunakan admin / admin untuk dev')
                setMessageType('error')
            }
        } catch (err: any) {
            setMessage(err?.message || 'Gagal menghubungi server')
            setMessageType('error')
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8">
                {/* Header Section */}
                <div className="text-center">
                    <div className="mx-auto h-20 w-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg mb-6">
                        <UserIcon className="h-10 w-10 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900">Selamat Datang Kembali</h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Masuk ke dashboard admin Face Attendance System
                    </p>
                </div>

                {/* Login Form Card */}
                <div className="bg-white rounded-2xl shadow-xl px-8 py-10 border border-gray-100">
                    <form onSubmit={submit} className="space-y-6">
                        {/* Username Field */}
                        <div>
                            <label htmlFor="username" className="block text-sm font-semibold text-gray-700 mb-2">
                                Username
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <UserIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="username"
                                    name="username"
                                    type="text"
                                    autoComplete="username"
                                    required
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    className="appearance-none rounded-xl relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:z-10 transition-all duration-200"
                                    placeholder="Masukkan username"
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <LockClosedIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="appearance-none rounded-xl relative block w-full pl-10 pr-12 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:z-10 transition-all duration-200"
                                    placeholder="Masukkan password"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? (
                                        <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    ) : (
                                        <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transform transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                {loading ? (
                                    <div className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Memverifikasi...
                                    </div>
                                ) : (
                                    'Masuk ke Dashboard'
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Message Display */}
                    {message && (
                        <div className={`mt-6 p-4 rounded-xl text-sm font-medium ${messageType === 'error'
                                ? 'bg-red-50 text-red-800 border border-red-200'
                                : messageType === 'success'
                                    ? 'bg-green-50 text-green-800 border border-green-200'
                                    : 'bg-blue-50 text-blue-800 border border-blue-200'
                            }`}>
                            <div className="flex items-center">
                                {messageType === 'error' && (
                                    <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                )}
                                {messageType === 'success' && (
                                    <svg className="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                )}
                                {message}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Login
