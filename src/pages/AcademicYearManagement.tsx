import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
    fetchAcademicYears,
    createAcademicYear,
    updateAcademicYear,
    deleteAcademicYear,
    activateAcademicYear
} from '../lib/api'
import DeleteConfirm from '../components/DeleteConfirm'
import {
    CalendarDaysIcon,
    PlusIcon,
    PencilIcon,
    TrashIcon,
    CheckCircleIcon,
    ArrowLeftIcon,
    XCircleIcon,
    ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

type AcademicYear = {
    id: number
    name: string
    is_active: boolean
    created_at: string
}

const AcademicYearManagement: React.FC = () => {
    const [years, setYears] = useState<AcademicYear[]>([])
    const [loading, setLoading] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [editingYear, setEditingYear] = useState<AcademicYear | null>(null)
    const [name, setName] = useState('')
    const [submitLoading, setSubmitLoading] = useState(false)
    const [deleteId, setDeleteId] = useState<number | null>(null)
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [activateLoading, setActivateLoading] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    const loadYears = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await fetchAcademicYears()
            setYears(Array.isArray(data) ? data : [])
        } catch (err: any) {
            console.error('Failed to load academic years:', err)
            setError('Gagal memuat data tahun akademik')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadYears()
    }, [])

    const openModal = (year?: AcademicYear) => {
        setEditingYear(year || null)
        setName(year?.name || '')
        setShowModal(true)
        setError(null)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingYear(null)
        setName('')
        setError(null)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) {
            setError('Nama tahun akademik tidak boleh kosong')
            return
        }

        setSubmitLoading(true)
        setError(null)
        try {
            if (editingYear) {
                await updateAcademicYear(editingYear.id, name.trim())
            } else {
                await createAcademicYear(name.trim())
            }
            await loadYears()
            closeModal()
        } catch (err: any) {
            console.error('Failed to save academic year:', err)
            setError(err?.message || 'Gagal menyimpan tahun akademik')
        } finally {
            setSubmitLoading(false)
        }
    }

    const handleDelete = async (id?: number) => {
        if (!id) return

        setDeleteLoading(true)
        setError(null)
        try {
            await deleteAcademicYear(id)
            await loadYears()
            setDeleteId(null)
        } catch (err: any) {
            console.error('Failed to delete academic year:', err)
            setError(err?.message || 'Gagal menghapus tahun akademik')
        } finally {
            setDeleteLoading(false)
        }
    }

    const handleActivate = async (year: AcademicYear) => {
        if (year.is_active) return

        setActivateLoading(year.id)
        setError(null)
        try {
            await activateAcademicYear(year.id)
            await loadYears()
        } catch (err: any) {
            console.error('Failed to activate academic year:', err)
            setError(err?.message || 'Gagal mengaktifkan tahun akademik')
        } finally {
            setActivateLoading(null)
        }
    }

    const formatDate = (dateString: string) => {
        try {
            return new Date(dateString).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        } catch {
            return dateString
        }
    }

    return (
        <div className="min-h-screen">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-4">
                        <Link
                            to="/admin"
                            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeftIcon className="h-5 w-5" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Manajemen Tahun Akademik</h1>
                            <p className="text-gray-600 mt-1">Kelola tahun akademik dan tentukan tahun aktif</p>
                        </div>
                    </div>
                    <button
                        onClick={() => openModal()}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <PlusIcon className="h-5 w-5" />
                        <span>Tambah Tahun Akademik</span>
                    </button>
                </div>

                {/* Error Alert */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center space-x-2">
                            <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
                            <span className="text-red-700">{error}</span>
                            <button
                                onClick={() => setError(null)}
                                className="ml-auto text-red-500 hover:text-red-700"
                            >
                                <XCircleIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Academic Years List */}
                <div className="bg-white rounded-lg shadow-lg border border-gray-200">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center space-x-2">
                            <CalendarDaysIcon className="h-6 w-6 text-blue-500" />
                            <h2 className="text-xl font-semibold text-gray-900">Daftar Tahun Akademik</h2>
                        </div>
                    </div>

                    <div className="p-6">
                        {loading ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                                <p className="text-gray-500 mt-2">Memuat data...</p>
                            </div>
                        ) : years.length === 0 ? (
                            <div className="text-center py-12">
                                <CalendarDaysIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">Belum ada tahun akademik</h3>
                                <p className="text-gray-500 mb-4">Tambahkan tahun akademik pertama untuk memulai</p>
                                <button
                                    onClick={() => openModal()}
                                    className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    <PlusIcon className="h-5 w-5" />
                                    <span>Tambah Tahun Akademik</span>
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {years.map((year) => (
                                    <div
                                        key={year.id}
                                        className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${year.is_active
                                                ? 'border-green-200 bg-green-50'
                                                : 'border-gray-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className={`p-2 rounded-lg ${year.is_active ? 'bg-green-100' : 'bg-gray-100'
                                                }`}>
                                                <CalendarDaysIcon className={`h-6 w-6 ${year.is_active ? 'text-green-600' : 'text-gray-600'
                                                    }`} />
                                            </div>
                                            <div>
                                                <h3 className={`text-lg font-semibold ${year.is_active ? 'text-green-900' : 'text-gray-900'
                                                    }`}>
                                                    {year.name}
                                                </h3>
                                                <p className="text-sm text-gray-500">
                                                    Dibuat: {formatDate(year.created_at)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-3">
                                            {year.is_active ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                                    <CheckCircleIcon className="h-4 w-4 mr-1" />
                                                    Aktif
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={() => handleActivate(year)}
                                                    disabled={activateLoading === year.id}
                                                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {activateLoading === year.id ? 'Mengaktifkan...' : 'Aktifkan'}
                                                </button>
                                            )}

                                            <button
                                                onClick={() => openModal(year)}
                                                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <PencilIcon className="h-4 w-4" />
                                            </button>

                                            {!year.is_active && (
                                                <button
                                                    onClick={() => setDeleteId(year.id)}
                                                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <TrashIcon className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Create/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                            <div className="p-6 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {editingYear ? 'Edit Tahun Akademik' : 'Tambah Tahun Akademik'}
                                </h3>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6">
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Nama Tahun Akademik
                                    </label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Contoh: 2024/2025"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        disabled={submitLoading}
                                    />
                                </div>

                                {error && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="text-sm text-red-700">{error}</p>
                                    </div>
                                )}

                                <div className="flex space-x-3">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={submitLoading}
                                        className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitLoading || !name.trim()}
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {submitLoading ? 'Menyimpan...' : (editingYear ? 'Update' : 'Tambah')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation */}
                {deleteId && (
                    <DeleteConfirm
                        open={!!deleteId}
                        onClose={() => setDeleteId(null)}
                        onConfirm={() => handleDelete(deleteId)}
                        loading={deleteLoading}
                        title="Hapus Tahun Akademik"
                        message="Apakah Anda yakin ingin menghapus tahun akademik ini? Tindakan ini tidak dapat dibatalkan."
                    />
                )}
            </div>
        </div>
    )
}

export default AcademicYearManagement
