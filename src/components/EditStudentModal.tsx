import React, { useEffect, useState } from 'react'
import { UserIcon, PencilIcon } from '@heroicons/react/24/outline'

type Props = {
    open: boolean
    student: { id: number, name: string } | null
    loading?: boolean
    onSave: (name: string) => void
    onClose: () => void
}

const EditStudentModal: React.FC<Props> = ({ open, student, loading = false, onSave, onClose }) => {
    const [name, setName] = useState('')

    useEffect(() => {
        setName(student?.name ?? '')
    }, [student])

    if (!open) return null

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (name.trim()) {
            onSave(name.trim())
        }
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={onClose}></div>
            <div role="dialog" aria-modal="true" className="bg-white rounded-2xl shadow-2xl z-10 w-full max-w-md transform transition-all duration-300 scale-100">
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                            <PencilIcon className="h-5 w-5 text-indigo-600" />
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900">Edit Siswa</h4>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>

                {/* Student Info */}
                {student && (
                    <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                                {student.name.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <div className="font-medium text-gray-900">Mengedit siswa</div>
                                <div className="text-sm text-gray-500">Student ID: {student.id}</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Modal Body */}
                <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Nama Siswa <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <UserIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Masukkan nama siswa..."
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                                required
                                disabled={loading}
                            />
                        </div>
                        <p className="mt-2 text-xs text-gray-500 flex items-start space-x-1">
                            <svg className="h-3 w-3 text-indigo-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            <span>Nama akan diperbarui untuk semua record yang terkait dengan siswa ini</span>
                        </p>
                    </div>

                    {/* Modal Footer */}
                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors duration-200"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !name.trim() || name.trim() === student?.name}
                            className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                        >
                            {loading ? (
                                <div className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Menyimpan...
                                </div>
                            ) : (
                                'Perbarui Siswa'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default EditStudentModal
