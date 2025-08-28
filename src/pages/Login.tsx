import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'

const JWT_KEY = import.meta.env.VITE_JWT_STORAGE_KEY || 'jwt_token'

const Login: React.FC = () => {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const { setToken } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const from = (location.state as any)?.from?.pathname || '/admin'

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setMessage(null)
        setLoading(true)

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
                    setLoading(false)
                    return
                }
                const token = body.access_token || body.accessToken || body.token || body.accessToken
                if (token) {
                    try { localStorage.setItem(JWT_KEY, token) } catch { }
                    setToken(token)
                    navigate(from, { replace: true })
                    return
                } else {
                    setMessage('Login tidak mengembalikan token')
                    setLoading(false)
                    return
                }
            } else {
                // fallback dev behavior
                await new Promise(r => setTimeout(r, 400))
                if (username === 'admin' && password === 'admin') {
                    try { localStorage.setItem(JWT_KEY, 'dev-token-admin') } catch { }
                    setToken('dev-token-admin')
                    navigate(from, { replace: true })
                    return
                }
                setMessage('Kredensial salah — gunakan admin / admin untuk dev')
            }
        } catch (err: any) {
            setMessage(err?.message || 'Gagal menghubungi server')
        }
        setLoading(false)
    }

    return (
        <div className="flex justify-center">
            <div className="w-full max-w-md">
                <div className="px-6 py-6 text-center">
                    <h2 className="text-3xl font-bold">Admin Login</h2>
                    <p className="text-sm text-gray-500 mt-1">Masuk untuk mengakses dashboard admin</p>

                    <form onSubmit={submit} className="mt-4 space-y-3 text-left mx-auto max-w-[360px]">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Username</label>
                            <input value={username} onChange={e => setUsername(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <input value={password} onChange={e => setPassword(e.target.value)} type="password" className="mt-1 block w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        <div>
                            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded disabled:opacity-50" disabled={loading}>
                                {loading ? 'Memeriksa...' : 'Masuk'}
                            </button>
                        </div>
                    </form>

                    {message && <div className="mt-3 text-sm text-gray-700">{message}</div>}
                </div>
            </div>
        </div>
    )
}

export default Login
