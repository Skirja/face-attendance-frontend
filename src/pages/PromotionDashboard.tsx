import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import {
    fetchPromotionCandidates,
    promoteStudent,
    bulkPromoteClass,
    fetchClasses,
    fetchAcademicYears
} from '../lib/api'
import {
    ArrowLeftIcon,
    UserGroupIcon,
    AcademicCapIcon,
    ArrowUpIcon,
    ExclamationTriangleIcon,
    MagnifyingGlassIcon
} from '@heroicons/react/24/outline'

interface Student {
    enrollment_id: number
    student_id: number
    student_name: string
    current_kelas_id: number
    current_kelas_name: string
    attendance_count: number
    enrollment_date: string
    can_promote: boolean
    notes?: string
}

interface Class {
    id: number
    name: string
}

interface AcademicYear {
    id: number
    name: string
    is_active: boolean
}

const PromotionDashboard: React.FC = () => {
    useAuth()

    const [candidates, setCandidates] = useState<Student[]>([])
    const [classes, setClasses] = useState<Class[]>([])
    const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
    const [selectedAcademicYear, setSelectedAcademicYear] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)
    const [promotionLoading, setPromotionLoading] = useState<Record<number, boolean>>({})
    const [bulkLoading, setBulkLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedClass, setSelectedClass] = useState<number | null>(null)
    const [targetClass, setTargetClass] = useState<number | null>(null)
    const [showBulkPromotion, setShowBulkPromotion] = useState(false)

    const loadData = async () => {
        setLoading(true)
        try {
            const [candidatesData, classesData, academicYearsData] = await Promise.all([
                fetchPromotionCandidates(selectedAcademicYear || undefined),
                fetchClasses(),
                fetchAcademicYears()
            ])

            setCandidates(candidatesData.candidates || [])
            setClasses(classesData || [])
            setAcademicYears(academicYearsData || [])

            // Set default academic year to active one
            if (!selectedAcademicYear && academicYearsData?.length > 0) {
                const activeYear = academicYearsData.find((year: AcademicYear) => year.is_active)
                if (activeYear) {
                    setSelectedAcademicYear(activeYear.id)
                }
            }
        } catch (error) {
            console.error('Failed to load promotion data:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [selectedAcademicYear])

    const handlePromoteStudent = async (studentId: number, targetClassId: number) => {
        setPromotionLoading(prev => ({ ...prev, [studentId]: true }))
        try {
            await promoteStudent(studentId, targetClassId, selectedAcademicYear || undefined)
            await loadData() // Reload candidates
        } catch (error) {
            console.error('Failed to promote student:', error)
        } finally {
            setPromotionLoading(prev => ({ ...prev, [studentId]: false }))
        }
    }

    const handleBulkPromote = async () => {
        if (!selectedClass || !targetClass) return

        setBulkLoading(true)
        try {
            await bulkPromoteClass(selectedClass, targetClass, selectedAcademicYear || undefined)
            await loadData() // Reload candidates
            setShowBulkPromotion(false)
            setSelectedClass(null)
            setTargetClass(null)
        } catch (error) {
            console.error('Failed to bulk promote class:', error)
        } finally {
            setBulkLoading(false)
        }
    }

    // Filter candidates based on search query
    const filteredCandidates = candidates.filter(student =>
        (student.student_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (student.current_kelas_name || '').toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Group candidates by current class
    const candidatesByClass = filteredCandidates.reduce((acc, student) => {
        const className = student.current_kelas_name
        if (!acc[className]) {
            acc[className] = []
        }
        acc[className].push(student)
        return acc
    }, {} as Record<string, Student[]>)

    const getNextClassOptions = (currentClassId: number) => {
        // Simple logic: next class is typically +1 grade level
        // In a real system, you'd have more sophisticated logic
        return classes.filter(cls => cls.id !== currentClassId)
    }

    return (
        <div className="min-h-screen">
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
                            <h1 className="text-3xl font-bold text-gray-900">Dashboard Promosi Siswa</h1>
                            <p className="text-gray-600 mt-1">Kelola kenaikan kelas dan promosi siswa</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowBulkPromotion(!showBulkPromotion)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                    >
                        <UserGroupIcon className="h-5 w-5 mr-2" />
                        Promosi Massal
                    </button>
                </div>

                {/* Academic Year Selector */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Tahun Akademik</h3>
                    <select
                        value={selectedAcademicYear || ''}
                        onChange={(e) => setSelectedAcademicYear(Number(e.target.value))}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">Pilih Tahun Akademik</option>
                        {academicYears.map(year => (
                            <option key={year.id} value={year.id}>
                                {year.name} {year.is_active ? '(Aktif)' : ''}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Bulk Promotion Section */}
                {showBulkPromotion && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                        <h3 className="text-lg font-semibold text-yellow-800 mb-4 flex items-center">
                            <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
                            Promosi Massal Kelas
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Kelas Asal
                                </label>
                                <select
                                    value={selectedClass || ''}
                                    onChange={(e) => setSelectedClass(Number(e.target.value))}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Pilih Kelas Asal</option>
                                    {classes.map(cls => (
                                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Kelas Tujuan
                                </label>
                                <select
                                    value={targetClass || ''}
                                    onChange={(e) => setTargetClass(Number(e.target.value))}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">Pilih Kelas Tujuan</option>
                                    {classes.filter(cls => cls.id !== selectedClass).map(cls => (
                                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="flex space-x-3">
                            <button
                                onClick={handleBulkPromote}
                                disabled={!selectedClass || !targetClass || bulkLoading}
                                className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                            >
                                {bulkLoading ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                ) : (
                                    <ArrowUpIcon className="h-4 w-4 mr-2" />
                                )}
                                {bulkLoading ? 'Memproses...' : 'Promosikan Semua'}
                            </button>
                            <button
                                onClick={() => setShowBulkPromotion(false)}
                                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                )}

                {/* Search */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex items-center space-x-4">
                        <div className="flex-1 relative">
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
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Memuat kandidat promosi...</p>
                    </div>
                ) : (
                    /* Candidates by Class */
                    <div className="space-y-6">
                        {Object.keys(candidatesByClass).length === 0 ? (
                            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                                <AcademicCapIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    Tidak Ada Kandidat Promosi
                                </h3>
                                <p className="text-gray-600">
                                    Tidak ada siswa yang dapat dipromosikan untuk tahun akademik yang dipilih.
                                </p>
                            </div>
                        ) : (
                            Object.entries(candidatesByClass).map(([className, students]) => (
                                <div key={className} className="bg-white rounded-lg shadow-sm overflow-hidden">
                                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                                            <AcademicCapIcon className="h-5 w-5 mr-2 text-blue-600" />
                                            {className}
                                            <span className="ml-2 text-sm font-normal text-gray-600">
                                                ({students.length} siswa)
                                            </span>
                                        </h3>
                                    </div>
                                    <div className="p-6">
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Nama Siswa
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Status Promosi
                                                        </th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Kehadiran
                                                        </th>
                                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Aksi
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {students.map((student) => (
                                                        <tr key={student.student_id} className="hover:bg-gray-50">
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="flex items-center">
                                                                    <div className="flex-shrink-0 h-10 w-10">
                                                                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                                            <span className="text-sm font-medium text-blue-600">
                                                                                {student.student_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="ml-4">
                                                                        <div className="text-sm font-medium text-gray-900">
                                                                            {student.student_name}
                                                                        </div>
                                                                        <div className="text-sm text-gray-500">
                                                                            ID: {student.student_id}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${student.can_promote
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : 'bg-yellow-100 text-yellow-800'
                                                                    }`}>
                                                                    {student.can_promote ? 'Siap Promosi' : 'Belum Siap'}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                                {student.attendance_count} kehadiran
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                                <div className="flex items-center justify-end space-x-2">
                                                                    <select
                                                                        onChange={(e) => {
                                                                            const targetClassId = Number(e.target.value)
                                                                            if (targetClassId) {
                                                                                handlePromoteStudent(student.student_id, targetClassId)
                                                                            }
                                                                        }}
                                                                        value=""
                                                                        disabled={promotionLoading[student.student_id]}
                                                                        className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                                                    >
                                                                        <option value="">Promosikan ke...</option>
                                                                        {getNextClassOptions(student.current_kelas_id).map(cls => (
                                                                            <option key={cls.id} value={cls.id}>
                                                                                {cls.name}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                    {promotionLoading[student.student_id] && (
                                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default PromotionDashboard
