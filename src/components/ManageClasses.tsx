import React, { useEffect, useState } from 'react'
import { fetchClasses, fetchStudents, createClass, deleteClass, updateClass, fetchAcademicYears } from '../lib/api'
import { Link } from 'react-router-dom'
import DeleteConfirm from './DeleteConfirm'
import {
    PlusIcon,
    MagnifyingGlassIcon,
    EyeIcon,
    PencilIcon,
    TrashIcon,
    AcademicCapIcon,
    UserGroupIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    CalendarDaysIcon
} from '@heroicons/react/24/outline'

type Kelas = { id: number; name: string }
type KelasWithCount = Kelas & { studentCount?: number; activeStudentCount?: number }

interface AcademicYear {
    id: number
    name: string
    is_active: boolean
}

const ManageClasses: React.FC = () => {
    const [classes, setClasses] = useState<KelasWithCount[]>([])
    const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
    const [selectedAcademicYear, setSelectedAcademicYear] = useState<number | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [name, setName] = useState('')
    const [editingId, setEditingId] = useState<number | null>(null)
    const [loading, setLoading] = useState(false)
    const [deleteId, setDeleteId] = useState<number | null>(null)
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [query, setQuery] = useState('')
    const [showAll, setShowAll] = useState(false)

    const load = async () => {
        setLoading(true)
        try {
            const [classesData, academicYearsData] = await Promise.all([
                fetchClasses(),
                fetchAcademicYears()
            ])

            const cls: KelasWithCount[] = Array.isArray(classesData) ? classesData : []
            setAcademicYears(academicYearsData || [])

            // Set default academic year to active one
            const activeYear = academicYearsData?.find((year: AcademicYear) => year.is_active)
            if (activeYear && !selectedAcademicYear) {
                setSelectedAcademicYear(activeYear.id)
            }

            // Get student counts for current academic year
            await Promise.all(cls.map(async (c) => {
                try {
                    const students = await fetchStudents(c.id)
                    c.studentCount = Array.isArray(students) ? students.length : 0

                    // TODO: Implement API to get enrolled students count for specific academic year
                    // For now, using total count as active count
                    c.activeStudentCount = c.studentCount
                } catch {
                    c.studentCount = 0
                    c.activeStudentCount = 0
                }
            }))
            setClasses(cls)
        } finally { setLoading(false) }
    }

    useEffect(() => { load() }, [])

    const open = (c?: Kelas) => {
        if (c) {
            setEditingId(c.id)
            setName(c.name)
        } else {
            setEditingId(null)
            setName('')
        }
        setShowModal(true)
    }
    const close = () => {
        setShowModal(false)
        setName('')
        setEditingId(null)
    }

    const add = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!name.trim()) return
        try {
            if (editingId) {
                await updateClass(editingId, name.trim())
            } else {
                await createClass(name.trim())
            }
            // refresh list (including student counts)
            await load()
            close()
        } catch (err) {
            console.error('create/update class failed', err)
        }
    }

    const doDelete = async (id?: number) => {
        if (!id) return
        setDeleteLoading(true)
        try {
            await deleteClass(id)
            // refresh list
            await load()
            setDeleteId(null)
        } catch (err) {
            console.error('delete failed', err)
        } finally {
            setDeleteLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <AcademicCapIcon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="text-xl font-bold text-gray-900">Daftar Kelas</h4>
                        <p className="text-sm text-gray-500">Kelola kelas dan siswa dalam sistem</p>
                    </div>
                </div>
                <button
                    onClick={() => open()}
                    className="inline-flex items-center px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-sm font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Tambah Kelas
                </button>
            </div>

            {/* Academic Year Selector */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <CalendarDaysIcon className="h-5 w-5 text-blue-600" />
                        <span className="text-sm font-medium text-gray-700">Tahun Akademik:</span>
                    </div>
                    <select
                        value={selectedAcademicYear || ''}
                        onChange={(e) => setSelectedAcademicYear(Number(e.target.value) || null)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">Semua Tahun</option>
                        {academicYears.map(year => (
                            <option key={year.id} value={year.id}>
                                {year.name} {year.is_active ? '(Aktif)' : ''}
                            </option>
                        ))}
                    </select>
                    {selectedAcademicYear && (
                        <span className="text-xs text-gray-500">
                            Menampilkan siswa aktif untuk tahun akademik terpilih
                        </span>
                    )}
                </div>
            </div>

            {/* Search and Stats Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Cari nama kelas atau ID..."
                            className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                        />
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-2 text-gray-600">
                            <AcademicCapIcon className="h-4 w-4" />
                            <span className="font-medium">{classes.length} Kelas</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600">
                            <UserGroupIcon className="h-4 w-4" />
                            <span className="font-medium">
                                {selectedAcademicYear
                                    ? classes.reduce((total, c) => total + (c.activeStudentCount || 0), 0)
                                    : classes.reduce((total, c) => total + (c.studentCount || 0), 0)
                                } Siswa {selectedAcademicYear ? 'Aktif' : 'Total'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Classes Grid/Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center">
                        <div className="inline-flex items-center space-x-2 text-gray-500">
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Memuat kelas...</span>
                        </div>
                    </div>
                ) : classes.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <AcademicCapIcon className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Belum ada kelas</h3>
                        <p className="text-gray-500 mb-6">Mulai dengan membuat kelas pertama untuk mengelola siswa</p>
                        <button
                            onClick={() => open()}
                            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105"
                        >
                            <PlusIcon className="h-5 w-5 mr-2" />
                            Tambah Kelas Pertama
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table View */}
                        <div className="hidden md:block">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            Kelas
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            {selectedAcademicYear ? 'Siswa Aktif' : 'Total Siswa'}
                                        </th>
                                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {classes
                                        .filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()) || String(c.id) === query.trim())
                                        .slice(0, showAll ? undefined : 7)
                                        .map((c, index) => (
                                            <tr key={c.id} className={`hover:bg-gray-50 transition-colors duration-150 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                                            <span className="text-white font-bold text-sm">{c.name.charAt(0).toUpperCase()}</span>
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-semibold text-gray-900">{c.name}</div>
                                                            <div className="text-xs text-gray-500">ID: {c.id}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center space-x-2">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full">
                                                            <UserGroupIcon className="h-4 w-4 text-green-600" />
                                                        </div>
                                                        <span className="text-sm font-medium text-gray-900">
                                                            {selectedAcademicYear ? (c.activeStudentCount ?? '—') : (c.studentCount ?? '—')}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            {selectedAcademicYear ? 'aktif' : 'siswa'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <Link
                                                            to={`/admin/classes/${c.id}`}
                                                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                                                        >
                                                            <EyeIcon className="h-3.5 w-3.5 mr-1" />
                                                            Detail
                                                        </Link>
                                                        <button
                                                            onClick={() => open(c)}
                                                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors duration-200"
                                                        >
                                                            <PencilIcon className="h-3.5 w-3.5 mr-1" />
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => setDeleteId(c.id)}
                                                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200"
                                                        >
                                                            <TrashIcon className="h-3.5 w-3.5 mr-1" />
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="md:hidden space-y-3 p-4">
                            {classes
                                .filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()) || String(c.id) === query.trim())
                                .slice(0, showAll ? undefined : 7)
                                .map(c => (
                                    <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow duration-200">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                                                    <span className="text-white font-bold">{c.name.charAt(0).toUpperCase()}</span>
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900">{c.name}</h3>
                                                    <p className="text-xs text-gray-500">ID: {c.id}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-2 text-sm">
                                                <UserGroupIcon className="h-4 w-4 text-green-600" />
                                                <span className="font-medium text-gray-900">
                                                    {selectedAcademicYear ? (c.activeStudentCount ?? '—') : (c.studentCount ?? '—')}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {selectedAcademicYear ? 'aktif' : 'siswa'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex space-x-2">
                                            <Link
                                                to={`/admin/classes/${c.id}`}
                                                className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                                            >
                                                <EyeIcon className="h-3.5 w-3.5 mr-1" />
                                                Detail
                                            </Link>
                                            <button
                                                onClick={() => open(c)}
                                                className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors duration-200"
                                            >
                                                <PencilIcon className="h-3.5 w-3.5 mr-1" />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => setDeleteId(c.id)}
                                                className="inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200"
                                            >
                                                <TrashIcon className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </>
                )}
            </div>

            {/* Show More/Less Button */}
            {classes.filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()) || String(c.id) === query.trim()).length > 7 && (
                <div className="text-center">
                    <button
                        onClick={() => setShowAll(s => !s)}
                        className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200"
                    >
                        {showAll ? (
                            <>
                                <ChevronUpIcon className="h-4 w-4 mr-1" />
                                Tampilkan Lebih Sedikit
                            </>
                        ) : (
                            <>
                                <ChevronDownIcon className="h-4 w-4 mr-1" />
                                Tampilkan Semua ({classes.filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()) || String(c.id) === query.trim()).length} kelas)
                            </>
                        )}
                    </button>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <DeleteConfirm
                open={!!deleteId}
                title="Hapus Kelas"
                message="Apakah Anda yakin ingin menghapus kelas ini? Semua siswa akan tetap tersimpan, tetapi pastikan Anda yakin dengan keputusan ini."
                loading={deleteLoading}
                onConfirm={() => doDelete(deleteId ?? undefined)}
                onClose={() => setDeleteId(null)}
            />

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                    <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={close}></div>
                    <div role="dialog" aria-modal="true" className="bg-white rounded-2xl shadow-2xl z-10 w-full max-w-lg transform transition-all duration-300 scale-100">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <AcademicCapIcon className="h-5 w-5 text-blue-600" />
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900">
                                    {editingId ? 'Edit Kelas' : 'Tambah Kelas Baru'}
                                </h4>
                            </div>
                            <button
                                onClick={close}
                                aria-label="Close"
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={add} className="px-6 py-6 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Nama Kelas <span className="text-red-500">*</span>
                                </label>
                                <input
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Contoh: 10 IPA 1, XI-A, Kelas 7B"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                                    required
                                />
                                <p className="mt-2 text-xs text-gray-500 flex items-start space-x-1">
                                    <svg className="h-3 w-3 text-blue-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                    <span>Nama kelas akan ditampilkan pada halaman pendaftaran dan daftar siswa</span>
                                </p>
                            </div>

                            {/* Modal Footer */}
                            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={close}
                                    className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-xl transition-colors duration-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={!name.trim()}
                                    className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                                >
                                    {editingId ? 'Perbarui Kelas' : 'Tambah Kelas'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ManageClasses
