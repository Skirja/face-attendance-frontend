import React, { useEffect, useState } from 'react'
import { fetchStudentHistory } from '../lib/api'
import {
    XMarkIcon,
    AcademicCapIcon,
    CalendarDaysIcon,
    ChartBarIcon,
    ClockIcon,
    UserIcon,
    ArrowRightIcon
} from '@heroicons/react/24/outline'

interface StudentHistoryModalProps {
    isOpen: boolean
    onClose: () => void
    studentId: number | null
    studentName?: string
}

interface EnrollmentHistory {
    id: number
    kelas_name: string
    academic_year_name: string
    status: string
    enrolled_at: string
    end_date?: string
}

interface AttendanceStats {
    total_days: number
    present_days: number
    absent_days: number
    attendance_rate: number
}

interface StudentHistoryData {
    student: {
        id: number
        name: string
    }
    enrollment_history: EnrollmentHistory[]
    attendance_stats: AttendanceStats[]
    total_attendance_rate: number
}

const StudentHistoryModal: React.FC<StudentHistoryModalProps> = ({
    isOpen,
    onClose,
    studentId,
    studentName
}) => {
    const [history, setHistory] = useState<StudentHistoryData | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (isOpen && studentId) {
            loadStudentHistory()
        }
    }, [isOpen, studentId])

    const loadStudentHistory = async () => {
        if (!studentId) return

        setLoading(true)
        setError(null)
        try {
            const data = await fetchStudentHistory(studentId)
            setHistory(data)
        } catch (err: any) {
            console.error('Failed to load student history:', err)
            setError(err?.message || 'Gagal memuat riwayat siswa')
        } finally {
            setLoading(false)
        }
    }

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString)
            return new Intl.DateTimeFormat('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }).format(date)
        } catch {
            return dateString
        }
    }

    const getStatusBadge = (status: string) => {
        const statusMap = {
            active: { bg: 'bg-green-100', text: 'text-green-800', label: 'Aktif' },
            completed: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Selesai' },
            transferred: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pindah' },
            graduated: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Lulus' }
        }

        const style = statusMap[status as keyof typeof statusMap] || statusMap.active
        return (
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${style.bg} ${style.text}`}>
                {style.label}
            </span>
        )
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                {/* Background overlay */}
                <div
                    className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
                    onClick={onClose}
                ></div>

                {/* Modal */}
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                    {/* Header */}
                    <div className="bg-white px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <UserIcon className="h-6 w-6 text-blue-600 mr-3" />
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Riwayat Siswa
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        {studentName || history?.student?.name || `Siswa ID: ${studentId}`}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors"
                            >
                                <XMarkIcon className="h-5 w-5 text-gray-600" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="bg-white px-6 py-6 max-h-96 overflow-y-auto">
                        {loading ? (
                            <div className="text-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-gray-600">Memuat riwayat siswa...</p>
                            </div>
                        ) : error ? (
                            <div className="text-center py-12">
                                <div className="bg-red-100 rounded-full p-3 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                                    <XMarkIcon className="h-8 w-8 text-red-600" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
                                <p className="text-gray-600">{error}</p>
                                <button
                                    onClick={loadStudentHistory}
                                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Coba Lagi
                                </button>
                            </div>
                        ) : history ? (
                            <div className="space-y-6">
                                {/* Overall Stats */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="bg-blue-50 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <AcademicCapIcon className="h-8 w-8 text-blue-600 mr-3" />
                                            <div>
                                                <p className="text-sm font-medium text-blue-600">Total Kelas</p>
                                                <p className="text-2xl font-bold text-blue-900">
                                                    {history.enrollment_history.length}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-green-50 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <ChartBarIcon className="h-8 w-8 text-green-600 mr-3" />
                                            <div>
                                                <p className="text-sm font-medium text-green-600">Tingkat Kehadiran</p>
                                                <p className="text-2xl font-bold text-green-900">
                                                    {(history.total_attendance_rate * 100).toFixed(1)}%
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-purple-50 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <CalendarDaysIcon className="h-8 w-8 text-purple-600 mr-3" />
                                            <div>
                                                <p className="text-sm font-medium text-purple-600">Tahun Aktif</p>
                                                <p className="text-2xl font-bold text-purple-900">
                                                    {new Set(history.enrollment_history.map(e => e.academic_year_name)).size}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Enrollment History Timeline */}
                                <div>
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <ClockIcon className="h-5 w-5 mr-2 text-gray-600" />
                                        Riwayat Pendaftaran
                                    </h4>
                                    <div className="space-y-4">
                                        {history.enrollment_history.map((enrollment, index) => (
                                            <div key={enrollment.id} className="relative">
                                                {/* Timeline line */}
                                                {index < history.enrollment_history.length - 1 && (
                                                    <div className="absolute left-4 top-12 w-0.5 h-8 bg-gray-300"></div>
                                                )}

                                                <div className="flex items-start space-x-4">
                                                    <div className="flex-shrink-0">
                                                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                            <span className="text-sm font-semibold text-blue-600">
                                                                {index + 1}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 bg-gray-50 rounded-lg p-4">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="flex items-center space-x-3">
                                                                <h5 className="font-semibold text-gray-900">
                                                                    {enrollment.kelas_name}
                                                                </h5>
                                                                <ArrowRightIcon className="h-4 w-4 text-gray-400" />
                                                                <span className="text-sm text-gray-600">
                                                                    {enrollment.academic_year_name}
                                                                </span>
                                                            </div>
                                                            {getStatusBadge(enrollment.status)}
                                                        </div>
                                                        <div className="flex items-center text-sm text-gray-600 space-x-4">
                                                            <span>
                                                                Mulai: {formatDate(enrollment.enrolled_at)}
                                                            </span>
                                                            {enrollment.end_date && (
                                                                <span>
                                                                    Selesai: {formatDate(enrollment.end_date)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Attendance Statistics per Academic Year */}
                                {history.attendance_stats.length > 0 && (
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                            <ChartBarIcon className="h-5 w-5 mr-2 text-gray-600" />
                                            Statistik Kehadiran
                                        </h4>
                                        <div className="space-y-3">
                                            {history.attendance_stats.map((stats, index) => (
                                                <div key={index} className="bg-gray-50 rounded-lg p-4">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <h5 className="font-medium text-gray-900">
                                                            Tahun Akademik {index + 1}
                                                        </h5>
                                                        <span className="text-sm font-semibold text-blue-600">
                                                            {(stats.attendance_rate * 100).toFixed(1)}%
                                                        </span>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-4 text-sm">
                                                        <div className="text-center">
                                                            <p className="font-medium text-gray-900">{stats.total_days}</p>
                                                            <p className="text-gray-600">Total Hari</p>
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="font-medium text-green-700">{stats.present_days}</p>
                                                            <p className="text-gray-600">Hadir</p>
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="font-medium text-red-700">{stats.absent_days}</p>
                                                            <p className="text-gray-600">Tidak Hadir</p>
                                                        </div>
                                                    </div>
                                                    {/* Progress bar */}
                                                    <div className="mt-3">
                                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                                            <div
                                                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                                                style={{ width: `${stats.attendance_rate * 100}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <UserIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    Tidak Ada Data
                                </h3>
                                <p className="text-gray-600">
                                    Tidak ada riwayat yang tersedia untuk siswa ini.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="bg-gray-50 px-6 py-4 flex justify-end">
                        <button
                            onClick={onClose}
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StudentHistoryModal
