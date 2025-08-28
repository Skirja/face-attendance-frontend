import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import {
    ArrowDownTrayIcon,
    ArrowLeftIcon,
    CalendarDaysIcon,
    ClockIcon,
    UserGroupIcon,
    PhotoIcon,
    ChevronRightIcon,
    FunnelIcon,
    DocumentArrowDownIcon,
    EyeIcon,
    ChevronDownIcon,
    ChevronUpIcon
} from '@heroicons/react/24/outline'

type Attendance = { id: number, student_id: number, student_name: string, timestamp: string, method: string, score: number, image_path?: string }

const ClassAttendance: React.FC = () => {
    const { id } = useParams()
    const classId = Number(id)
    const [searchParams] = useSearchParams()
    const student = searchParams.get('student')
    const [items, setItems] = useState<Attendance[]>([])
    const [loading, setLoading] = useState(false)
    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const [showAll, setShowAll] = useState(false)

    const load = async () => {
        if (!classId) return
        setLoading(true)
        try {
            const qs = new URLSearchParams()
            if (student) qs.set('student', student)
            // convert local datetime-local values to UTC-naive ISO (backend stores UTC-naive datetimes)
            const localToUtcIsoNoZ = (local?: string) => {
                if (!local) return ''
                const d = new Date(local)
                const yyyy = d.getUTCFullYear()
                const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
                const dd = String(d.getUTCDate()).padStart(2, '0')
                const hh = String(d.getUTCHours()).padStart(2, '0')
                const min = String(d.getUTCMinutes()).padStart(2, '0')
                const sec = String(d.getUTCSeconds()).padStart(2, '0')
                return `${yyyy}-${mm}-${dd}T${hh}:${min}:${sec}`
            }

            if (from) qs.set('from', localToUtcIsoNoZ(from))
            if (to) qs.set('to', localToUtcIsoNoZ(to))
            const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/users/classes/${classId}/attendance?${qs.toString()}`, { headers: { 'X-FRONTEND-TOKEN': (import.meta.env.VITE_FRONTEND_TOKEN || '') } })
            const data = await res.json()
            setItems(Array.isArray(data) ? data : [])
        } catch (err) { console.error(err) } finally { setLoading(false) }
    }

    useEffect(() => { load() }, [classId, student, from, to])

    const resetFilters = () => {
        setFrom('')
        setTo('')
    }

    const exportCSV = () => {
        if (!items || items.length === 0) return
        const rows = items.map(it => ({
            timestamp: it.timestamp,
            student_id: it.student_id,
            student_name: it.student_name,
            method: it.method,
            score: it.score ?? '',
            image_url: it.image_path ? `${import.meta.env.VITE_API_URL || ''}/${it.image_path}` : '',
        }))
        const header = ['timestamp', 'student_id', 'student_name', 'method', 'score', 'image_url']
        const csv = [header.join(',')].concat(rows.map(r => header.map(h => {
            const v = (r as any)[h]
            return `"${String(v ?? '').replace(/"/g, '""')}"`
        }).join(','))).join('\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `class_${classId}_attendance.csv`
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
    }

    const formatTimestamp = (ts?: string | null) => {
        if (!ts) return '-'
        let s = ts
        // if timestamp has no timezone info (naive ISO), treat it as UTC by appending 'Z'
        // this matches backend using datetime.utcnow().isoformat() (no tz)
        if (!/[zZ]|[+\-]\d{2}(:\d{2})?$/.test(s)) {
            s = s + 'Z'
        }
        const d = new Date(s)
        try {
            return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', hour12: false, timeZone: 'Asia/Jakarta' }).format(d)
        } catch (e) {
            // fallback
            const parts = d.toLocaleString('id-ID')
            return parts
        }
    }

    return (
        <div className="min-h-screen">
            <div className="max-w-7xl mx-auto p-6 space-y-6">
                {/* Breadcrumb Navigation */}
                <div className="flex items-center justify-between">
                    <nav className="flex items-center space-x-2 text-sm">
                        <Link
                            to="/admin"
                            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                        >
                            Dashboard
                        </Link>
                        <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                        <Link
                            to="/admin"
                            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                        >
                            Kelola Kelas
                        </Link>
                        <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                        <Link
                            to={`/admin/classes/${id}`}
                            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                        >
                            Detail Kelas #{id}
                        </Link>
                        <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">Rekap Kehadiran</span>
                    </nav>
                    <Link
                        to={`/admin/classes/${id}`}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                    >
                        <ArrowLeftIcon className="h-4 w-4 mr-2" />
                        Kembali ke Detail Kelas
                    </Link>
                </div>

                {/* Page Header */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-blue-100 rounded-xl">
                                <CalendarDaysIcon className="h-8 w-8 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Rekap Kehadiran</h1>
                                <p className="text-lg text-gray-600">Kelas #{id}</p>
                                <p className="text-sm text-gray-500 mt-1">
                                    {student ? 'Menampilkan data untuk siswa tertentu' : 'Menampilkan semua siswa dalam kelas'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-4 py-2 rounded-xl border border-green-200">
                                <UserGroupIcon className="h-5 w-5" />
                                <span className="font-semibold">{items.length}</span>
                                <span className="text-sm">record</span>
                            </div>
                            <button
                                onClick={exportCSV}
                                disabled={items.length === 0}
                                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                            >
                                <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                                Export CSV
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filter Controls */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <FunnelIcon className="h-5 w-5 text-purple-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">Filter & Pencarian</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                <ClockIcon className="h-4 w-4 inline mr-1" />
                                Dari Tanggal & Waktu
                            </label>
                            <input
                                type="datetime-local"
                                value={from}
                                onChange={e => setFrom(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                <ClockIcon className="h-4 w-4 inline mr-1" />
                                Sampai Tanggal & Waktu
                            </label>
                            <input
                                type="datetime-local"
                                value={to}
                                onChange={e => setTo(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-200"
                            />
                        </div>

                        <div className="md:col-span-2 xl:col-span-2 flex items-end space-x-3">
                            <button
                                onClick={resetFilters}
                                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                            >
                                Reset Filter
                            </button>
                            <div className="flex items-center space-x-2 text-sm text-gray-600 bg-gray-50 px-4 py-3 rounded-xl">
                                <span>Menampilkan:</span>
                                <span className="font-bold text-gray-900">{items.length}</span>
                                <span>dari total record</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Attendance Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="inline-flex items-center space-x-2 text-gray-500">
                                <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span className="text-lg">Memuat data kehadiran...</span>
                            </div>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <CalendarDaysIcon className="h-8 w-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Tidak ada data kehadiran</h3>
                            <p className="text-gray-500 mb-6">
                                {from || to ? 'Tidak ada data dalam rentang waktu yang dipilih. Coba ubah filter atau reset untuk melihat semua data.' : 'Belum ada record kehadiran untuk kelas ini.'}
                            </p>
                            {(from || to) && (
                                <button
                                    onClick={resetFilters}
                                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-200"
                                >
                                    Reset Filter
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table View */}
                            <div className="hidden lg:block">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                <div className="flex items-center space-x-1">
                                                    <ClockIcon className="h-4 w-4" />
                                                    <span>Waktu</span>
                                                </div>
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                <div className="flex items-center space-x-1">
                                                    <UserGroupIcon className="h-4 w-4" />
                                                    <span>Siswa</span>
                                                </div>
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                Metode
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                Score
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                <div className="flex items-center space-x-1">
                                                    <PhotoIcon className="h-4 w-4" />
                                                    <span>Gambar</span>
                                                </div>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {items.slice(0, showAll ? undefined : 15).map((attendance, index) => (
                                            <tr
                                                key={attendance.id}
                                                className={`hover:bg-gray-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                                                    }`}
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                                            <ClockIcon className="h-5 w-5 text-white" />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-semibold text-gray-900">
                                                                {formatTimestamp(attendance.timestamp)}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                Record #{attendance.id}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                                                            {attendance.student_name.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-semibold text-gray-900">
                                                                {attendance.student_name}
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                ID: {attendance.student_id}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        {attendance.method}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-2">
                                                        <div className="text-sm font-semibold text-gray-900">
                                                            {attendance.score ? attendance.score.toFixed(3) : '-'}
                                                        </div>
                                                        {attendance.score && (
                                                            <div className="w-2 h-2 rounded-full bg-green-400"></div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {attendance.image_path ? (
                                                        <a
                                                            href={`${import.meta.env.VITE_API_URL || ''}/${attendance.image_path}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                                                        >
                                                            <EyeIcon className="h-3.5 w-3.5 mr-1" />
                                                            Lihat Gambar
                                                        </a>
                                                    ) : (
                                                        <span className="text-xs text-gray-500">Tidak ada</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Card View */}
                            <div className="lg:hidden space-y-4 p-4">
                                {items.slice(0, showAll ? undefined : 15).map(attendance => (
                                    <div key={attendance.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                                                    {attendance.student_name.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900">{attendance.student_name}</h3>
                                                    <p className="text-xs text-gray-500">ID: {attendance.student_id}</p>
                                                </div>
                                            </div>
                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                {attendance.method}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <div className="text-gray-500 mb-1">Waktu</div>
                                                <div className="font-medium text-gray-900">{formatTimestamp(attendance.timestamp)}</div>
                                            </div>
                                            <div>
                                                <div className="text-gray-500 mb-1">Score</div>
                                                <div className="font-medium text-gray-900">
                                                    {attendance.score ? attendance.score.toFixed(3) : '-'}
                                                </div>
                                            </div>
                                        </div>

                                        {attendance.image_path && (
                                            <div className="mt-3 pt-3 border-t border-gray-200">
                                                <a
                                                    href={`${import.meta.env.VITE_API_URL || ''}/${attendance.image_path}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                                                >
                                                    <PhotoIcon className="h-4 w-4 mr-1" />
                                                    Lihat Gambar
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Show More Button */}
                    {items.length > 15 && (
                        <div className="p-6 bg-gray-50 border-t border-gray-200">
                            <button
                                onClick={() => setShowAll(s => !s)}
                                className="w-full inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200"
                            >
                                {showAll ? (
                                    <>
                                        <ChevronUpIcon className="h-4 w-4 mr-2" />
                                        Tampilkan Lebih Sedikit
                                    </>
                                ) : (
                                    <>
                                        <ChevronDownIcon className="h-4 w-4 mr-2" />
                                        Lihat Lebih Banyak ({items.length - 15} record lainnya)
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ClassAttendance
