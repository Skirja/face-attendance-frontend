import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import {
    fetchAttendanceReport,
    fetchAcademicYears,
    fetchClasses,
    fetchStudents
} from '../lib/api'
import {
    ArrowLeftIcon,
    DocumentChartBarIcon,
    CalendarDaysIcon,
    UserGroupIcon,
    AcademicCapIcon,
    CloudArrowDownIcon,
    MagnifyingGlassIcon,
    FunnelIcon,
    ChartBarIcon
} from '@heroicons/react/24/outline'

interface AcademicYear {
    id: number
    name: string
    is_active: boolean
}

interface Class {
    id: number
    name: string
}

interface Student {
    id: number
    name: string
}

interface AttendanceRecord {
    id: number
    student_name: string
    student_id: number
    kelas_name: string
    timestamp: string
    academic_year: string
    date: string
}

interface AttendanceSummary {
    total_students: number
    total_records: number
    attendance_by_date: Record<string, number>
    attendance_by_class: Record<string, number>
    top_students: Array<{ name: string; count: number; rate: number }>
}

const AttendanceReportsPage: React.FC = () => {
    useAuth()

    const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
    const [classes, setClasses] = useState<Class[]>([])
    const [students, setStudents] = useState<Student[]>([])
    const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([])
    const [summary, setSummary] = useState<AttendanceSummary | null>(null)

    // Filters
    const [selectedAcademicYear, setSelectedAcademicYear] = useState<number | null>(null)
    const [selectedClass, setSelectedClass] = useState<number | null>(null)
    const [selectedStudent, setSelectedStudent] = useState<number | null>(null)
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [searchQuery, setSearchQuery] = useState('')

    // UI State
    const [loading, setLoading] = useState(false)
    const [showFilters, setShowFilters] = useState(true)
    const [reportType, setReportType] = useState<'detailed' | 'summary'>('summary')

    useEffect(() => {
        loadInitialData()
    }, [])

    useEffect(() => {
        if (selectedClass) {
            loadStudentsForClass()
        } else {
            setStudents([])
            setSelectedStudent(null)
        }
    }, [selectedClass])

    const loadInitialData = async () => {
        try {
            const [academicYearsData, classesData] = await Promise.all([
                fetchAcademicYears(),
                fetchClasses()
            ])

            setAcademicYears(academicYearsData || [])
            setClasses(classesData || [])

            // Set default academic year to active one
            const activeYear = academicYearsData?.find((year: AcademicYear) => year.is_active)
            if (activeYear) {
                setSelectedAcademicYear(activeYear.id)
            }
        } catch (error) {
            console.error('Failed to load initial data:', error)
        }
    }

    const loadStudentsForClass = async () => {
        if (!selectedClass) return

        try {
            const studentsData = await fetchStudents(selectedClass)
            setStudents(studentsData || [])
        } catch (error) {
            console.error('Failed to load students:', error)
        }
    }

    const loadAttendanceReport = async () => {
        setLoading(true)
        try {
            const params: any = {}
            if (selectedAcademicYear) params.academicYearId = selectedAcademicYear
            if (selectedClass) params.classId = selectedClass
            if (selectedStudent) params.studentId = selectedStudent
            if (startDate) params.startDate = startDate
            if (endDate) params.endDate = endDate

            const data = await fetchAttendanceReport(params)
            setAttendanceData(data.records || [])
            setSummary(data.summary || null)
        } catch (error) {
            console.error('Failed to load attendance report:', error)
        } finally {
            setLoading(false)
        }
    }

    const exportToCSV = () => {
        if (!attendanceData.length) return

        const headers = ['Tanggal', 'Siswa', 'Kelas', 'Tahun Akademik', 'Waktu']
        const csvContent = [
            headers.join(','),
            ...attendanceData.map(record => [
                record.date,
                `"${record.student_name}"`,
                `"${record.kelas_name}"`,
                `"${record.academic_year}"`,
                record.timestamp
            ].join(','))
        ].join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
    }

    const clearFilters = () => {
        setSelectedClass(null)
        setSelectedStudent(null)
        setStartDate('')
        setEndDate('')
        setSearchQuery('')
    }

    // Filter attendance data based on search query
    const filteredAttendanceData = attendanceData.filter(record =>
        record.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.kelas_name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const formatDate = (dateString: string) => {
        try {
            return new Date(dateString).toLocaleDateString('id-ID')
        } catch {
            return dateString
        }
    }

    const formatTime = (timestamp: string) => {
        try {
            return new Date(timestamp).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit'
            })
        } catch {
            return timestamp
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-4">
                        <Link
                            to="/admin"
                            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            <ArrowLeftIcon className="h-5 w-5 mr-2" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Laporan Kehadiran</h1>
                            <p className="text-gray-600 mt-1">Analisis dan ekspor data kehadiran siswa</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center"
                        >
                            <FunnelIcon className="h-5 w-5 mr-2" />
                            {showFilters ? 'Sembunyikan' : 'Tampilkan'} Filter
                        </button>
                        <button
                            onClick={exportToCSV}
                            disabled={!attendanceData.length}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                        >
                            <CloudArrowDownIcon className="h-5 w-5 mr-2" />
                            Ekspor CSV
                        </button>
                    </div>
                </div>

                {/* Filters Section */}
                {showFilters && (
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Laporan</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                            {/* Academic Year */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tahun Akademik
                                </label>
                                <select
                                    value={selectedAcademicYear || ''}
                                    onChange={(e) => setSelectedAcademicYear(Number(e.target.value) || null)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Semua Tahun</option>
                                    {academicYears.map(year => (
                                        <option key={year.id} value={year.id}>
                                            {year.name} {year.is_active ? '(Aktif)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Class */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Kelas
                                </label>
                                <select
                                    value={selectedClass || ''}
                                    onChange={(e) => setSelectedClass(Number(e.target.value) || null)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Semua Kelas</option>
                                    {classes.map(cls => (
                                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Student */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Siswa
                                </label>
                                <select
                                    value={selectedStudent || ''}
                                    onChange={(e) => setSelectedStudent(Number(e.target.value) || null)}
                                    disabled={!selectedClass}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                                >
                                    <option value="">Semua Siswa</option>
                                    {students.map(student => (
                                        <option key={student.id} value={student.id}>{student.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Start Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tanggal Mulai
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            {/* End Date */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tanggal Akhir
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            {/* Report Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Jenis Laporan
                                </label>
                                <select
                                    value={reportType}
                                    onChange={(e) => setReportType(e.target.value as 'detailed' | 'summary')}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="summary">Ringkasan</option>
                                    <option value="detailed">Detail</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            <button
                                onClick={loadAttendanceReport}
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                            >
                                <DocumentChartBarIcon className="h-5 w-5 mr-2" />
                                Buat Laporan
                            </button>
                            <button
                                onClick={clearFilters}
                                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                            >
                                Bersihkan Filter
                            </button>
                        </div>
                    </div>
                )}

                {/* Search */}
                <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                    <div className="relative">
                        <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Cari siswa atau kelas..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>

                {/* Summary Cards */}
                {summary && reportType === 'summary' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <UserGroupIcon className="h-8 w-8 text-blue-600 mr-3" />
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Siswa</p>
                                    <p className="text-2xl font-bold text-gray-900">{summary.total_students}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <CalendarDaysIcon className="h-8 w-8 text-green-600 mr-3" />
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Kehadiran</p>
                                    <p className="text-2xl font-bold text-gray-900">{summary.total_records}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <ChartBarIcon className="h-8 w-8 text-purple-600 mr-3" />
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Kelas Aktif</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {Object.keys(summary.attendance_by_class || {}).length}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <AcademicCapIcon className="h-8 w-8 text-orange-600 mr-3" />
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Rata-rata Harian</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {summary.total_records > 0
                                            ? Math.round(summary.total_records / Math.max(Object.keys(summary.attendance_by_date || {}).length, 1))
                                            : 0}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Memuat laporan kehadiran...</p>
                    </div>
                ) : (
                    /* Results */
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {reportType === 'summary' ? 'Ringkasan Kehadiran' : 'Detail Kehadiran'}
                                </h3>
                                <span className="text-sm text-gray-600">
                                    {filteredAttendanceData.length} dari {attendanceData.length} record
                                </span>
                            </div>
                        </div>

                        {filteredAttendanceData.length === 0 ? (
                            <div className="p-12 text-center">
                                <DocumentChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    Tidak Ada Data
                                </h3>
                                <p className="text-gray-600">
                                    Tidak ada data kehadiran yang sesuai dengan filter yang dipilih.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Tanggal
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Siswa
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Kelas
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Tahun Akademik
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Waktu
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredAttendanceData.map((record) => (
                                            <tr key={record.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {formatDate(record.date)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-8 w-8">
                                                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                                                <span className="text-xs font-medium text-blue-600">
                                                                    {record.student_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="ml-3">
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {record.student_name}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {record.kelas_name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {record.academic_year}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {formatTime(record.timestamp)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default AttendanceReportsPage
