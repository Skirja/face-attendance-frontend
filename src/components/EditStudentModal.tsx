import React, { useEffect, useState } from 'react'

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

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="absolute inset-0 bg-black opacity-30" onClick={onClose}></div>
            <div role="dialog" aria-modal="true" className="bg-white rounded-lg shadow-xl z-10 w-full max-w-md mx-4">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-gray-900">Edit Siswa</h4>
                    <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600">✕</button>
                </div>
                <div className="px-6 py-6">
                    <label className="block text-sm text-gray-700">Nama</label>
                    <input value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full border rounded px-3 py-2" />
                    <div className="mt-6 flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 rounded-md border text-sm text-gray-700 bg-white hover:bg-gray-50">Batal</button>
                        <button onClick={() => onSave(name)} disabled={loading || !name.trim()} className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-60">{loading ? 'Menyimpan...' : 'Simpan'}</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default EditStudentModal
