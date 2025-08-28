import React, { useEffect, useState } from 'react'
import { useAuth } from '../lib/auth'
import { postLogout } from '../lib/api'
import { useNavigate } from 'react-router-dom'
import ManageClasses from '../components/ManageClasses'
import { fetchClasses, fetchStudents } from '../lib/api'

const AdminDashboard: React.FC = () => {
    const [totalClasses, setTotalClasses] = useState<number | null>(null)
    const [totalStudents, setTotalStudents] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                const cls = await fetchClasses()
                const classesArray = Array.isArray(cls) ? cls : []
                setTotalClasses(classesArray.length)
                // fetch student counts for each class in parallel
                const counts = await Promise.all(classesArray.map(async (c: any) => {
                    try {
                        const students = await fetchStudents(c.id)
                        return Array.isArray(students) ? students.length : 0
                    } catch {
                        return 0
                    }
                }))
                setTotalStudents(counts.reduce((s: number, v: number) => s + v, 0))
            } finally { setLoading(false) }
        }
        load()
    }, [])

    return (
        <div className="max-w-7xl mx-auto p-4">
            {/* Page header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-600">Kelola kelas, siswa, dan pantau kehadiran.</p>
                </div>
                <div className="mt-3 sm:mt-0">
                    <LogoutButton />
                </div>
            </div>

            {/* Metric cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-white shadow-sm rounded-lg p-4 flex items-center justify-between">
                    <div>
                        <h4 className="text-sm font-medium text-gray-500">Total Kelas</h4>
                        <div className="mt-1 text-2xl font-semibold text-gray-900">{loading ? '—' : (totalClasses ?? 0)}</div>
                    </div>
                    <div className="text-indigo-600 text-3xl font-bold">📚</div>
                </div>

                <div className="bg-white shadow-sm rounded-lg p-4 flex items-center justify-between">
                    <div>
                        <h4 className="text-sm font-medium text-gray-500">Total Siswa</h4>
                        <div className="mt-1 text-2xl font-semibold text-gray-900">{loading ? '—' : (totalStudents ?? 0)}</div>
                    </div>
                    <div className="text-green-500 text-3xl font-bold">👥</div>
                </div>


            </div>

            {/* Main panels */}
            <div className="grid grid-cols-1 gap-6">
                <div>
                    <section className="bg-white shadow rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-medium text-gray-900">Kelola Kelas</h3>
                            <p className="text-sm text-gray-500">Tambah hapus kelas dan lihat detail siswa</p>
                        </div>
                        <ManageClasses />
                    </section>
                </div>
            </div>
        </div>
    )
}

const LogoutButton: React.FC = () => {
    const { setToken } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)

    const onLogout = async () => {
        setLoading(true)
        try {
            await postLogout()
        } catch { }
        try { localStorage.removeItem(import.meta.env.VITE_JWT_STORAGE_KEY || 'jwt_token') } catch { }
        setToken(null)
        setLoading(false)
        navigate('/login', { replace: true })
    }

    return (
        <button onClick={onLogout} className="bg-red-600 text-white px-3 py-1 rounded text-sm" disabled={loading}>
            {loading ? 'Logging out...' : 'Logout'}
        </button>
    )
}

export default AdminDashboard
