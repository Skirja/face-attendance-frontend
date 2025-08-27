import React from 'react'

type Props = {
    open: boolean
    title?: string
    message?: string
    loading?: boolean
    onConfirm: () => void
    onClose: () => void
}

const DeleteConfirm: React.FC<Props> = ({ open, title = 'Konfirmasi Hapus', message = 'Apakah Anda yakin ingin menghapus item ini?', loading = false, onConfirm, onClose }) => {
    if (!open) return null
    return (
        <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="absolute inset-0 bg-black opacity-30" onClick={onClose}></div>
            <div role="dialog" aria-modal="true" className="bg-white rounded-lg shadow-xl z-10 w-full max-w-md mx-4">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-gray-900">{title}</h4>
                    <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </button>
                </div>
                <div className="px-6 py-6">
                    <p className="text-sm text-gray-700">{message}</p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 rounded-md border text-sm text-gray-700 bg-white hover:bg-gray-50">Batal</button>
                        <button onClick={onConfirm} disabled={loading} className="px-4 py-2 rounded-md bg-red-600 text-white text-sm hover:bg-red-700 disabled:opacity-60">{loading ? 'Menghapus...' : 'Hapus'}</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DeleteConfirm
