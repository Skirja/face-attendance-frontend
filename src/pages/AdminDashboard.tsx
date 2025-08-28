import React, { useEffect, useState } from 'react'
import { useAuth } from '../lib/auth'
import { postLogout } from '../lib/api'
import { useNavigate, Link } from 'react-router-dom'
import ManageClasses from '../components/ManageClasses'
import AcademicYearSelector from '../components/AcademicYearSelector'
import { fetchClasses, fetchStudents } from '../lib/api'
import {
    AcademicCapIcon,
    UserGroupIcon,
    ClipboardDocumentListIcon,
    UserPlusIcon,
    CameraIcon,
    ChartBarIcon,
    ArrowRightOnRectangleIcon,
    ClockIcon,
    CalendarDaysIcon,
    ArrowTrendingUpIcon,
    DocumentChartBarIcon,
} from '@heroicons/react/24/outline'

const AdminDashboard: React.FC = () => {
    const navigate = useNavigate()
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
        <div className="min-h-screen">
            <div className="max-w-7xl mx-auto p-6">
                {/* Page header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">Dashboard Admin</h1>
                        <p className="text-lg text-gray-600">Kelola sistem absensi face recognition sekolah</p>
                    </div>
                    <div className="mt-4 sm:mt-0">
                        <LogoutButton />
                    </div>
                </div>

                {/* Academic Year Selector */}
                <div className="mb-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Tahun Akademik Aktif</h3>
                        <AcademicYearSelector
                            showCreateButton={true}
                            onCreateClick={() => navigate('/admin/academic-years')}
                        />
                    </div>
                </div>

                {/* Metric cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Kelas</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">
                                    {loading ? (
                                        <span className="animate-pulse">—</span>
                                    ) : (
                                        totalClasses ?? 0
                                    )}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">Kelas aktif terdaftar</p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                                <AcademicCapIcon className="h-8 w-8 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Siswa</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">
                                    {loading ? (
                                        <span className="animate-pulse">—</span>
                                    ) : (
                                        totalStudents ?? 0
                                    )}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">Siswa terdaftar</p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                                <UserGroupIcon className="h-8 w-8 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Kehadiran Hari Ini</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">-</p>
                                <p className="text-sm text-gray-500 mt-1">Absensi tercatat</p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                                <ClipboardDocumentListIcon className="h-8 w-8 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Tingkat Kehadiran</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">-</p>
                                <p className="text-sm text-gray-500 mt-1">Rata-rata minggu ini</p>
                            </div>
                            <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
                                <ChartBarIcon className="h-8 w-8 text-white" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                            <div className="p-6 border-b border-gray-100">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Kelola Kelas & Siswa</h3>
                                <p className="text-gray-600">Tambah, edit, atau hapus kelas dan siswa dalam sistem</p>
                            </div>
                            <div className="p-6">
                                <ManageClasses />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Quick Actions Card */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Aksi Cepat</h3>
                            <div className="space-y-3">
                                <Link
                                    to="/register"
                                    className="flex items-center p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-200 group"
                                >
                                    <div className="p-2 bg-blue-500 rounded-lg group-hover:bg-blue-600 transition-colors duration-200">
                                        <UserPlusIcon className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="ml-3 flex-1">
                                        <p className="text-sm font-semibold text-gray-900">Daftar Siswa</p>
                                        <p className="text-xs text-gray-500">Tambah siswa baru</p>
                                    </div>
                                </Link>

                                <Link
                                    to="/attendance"
                                    className="flex items-center p-3 rounded-xl bg-green-50 hover:bg-green-100 transition-colors duration-200 group"
                                >
                                    <div className="p-2 bg-green-500 rounded-lg group-hover:bg-green-600 transition-colors duration-200">
                                        <CameraIcon className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="ml-3 flex-1">
                                        <p className="text-sm font-semibold text-gray-900">Absensi</p>
                                        <p className="text-xs text-gray-500">Verifikasi kehadiran</p>
                                    </div>
                                </Link>

                                <Link
                                    to="/admin/academic-years"
                                    className="flex items-center p-3 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors duration-200 group"
                                >
                                    <div className="p-2 bg-purple-500 rounded-lg group-hover:bg-purple-600 transition-colors duration-200">
                                        <CalendarDaysIcon className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="ml-3 flex-1">
                                        <p className="text-sm font-semibold text-gray-900">Tahun Akademik</p>
                                        <p className="text-xs text-gray-500">Kelola tahun akademik</p>
                                    </div>
                                </Link>

                                <Link
                                    to="/admin/promotion"
                                    className="flex items-center p-3 rounded-xl bg-orange-50 hover:bg-orange-100 transition-colors duration-200 group"
                                >
                                    <div className="p-2 bg-orange-500 rounded-lg group-hover:bg-orange-600 transition-colors duration-200">
                                        <ArrowTrendingUpIcon className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="ml-3 flex-1">
                                        <p className="text-sm font-semibold text-gray-900">Promosi Siswa</p>
                                        <p className="text-xs text-gray-500">Kelola kenaikan kelas</p>
                                    </div>
                                </Link>

                                <Link
                                    to="/admin/reports"
                                    className="flex items-center p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 transition-colors duration-200 group"
                                >
                                    <div className="p-2 bg-indigo-500 rounded-lg group-hover:bg-indigo-600 transition-colors duration-200">
                                        <DocumentChartBarIcon className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="ml-3 flex-1">
                                        <p className="text-sm font-semibold text-gray-900">Laporan</p>
                                        <p className="text-xs text-gray-500">Laporan kehadiran</p>
                                    </div>
                                </Link>
                            </div>
                        </div>

                        {/* System Status Card */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Status Sistem</h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Face Recognition</span>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        Aktif
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Database</span>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        Terhubung
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Last Update</span>
                                    <span className="text-xs text-gray-500 flex items-center">
                                        <ClockIcon className="h-3 w-3 mr-1" />
                                        Baru saja
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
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
        <button
            onClick={onLogout}
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-xl text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95"
        >
            {loading ? (
                <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Keluar...
                </>
            ) : (
                <>
                    <ArrowRightOnRectangleIcon className="h-4 w-4 mr-2" />
                    Logout
                </>
            )}
        </button>
    )
}

export default AdminDashboard
