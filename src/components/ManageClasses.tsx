import React, { useEffect, useState } from 'react'
import { fetchClasses, fetchStudents, createClass, deleteClass, updateClass } from '../lib/api'
import { Link } from 'react-router-dom'
import DeleteConfirm from './DeleteConfirm'

type Kelas = { id: number; name: string }
type KelasWithCount = Kelas & { studentCount?: number }

const ManageClasses: React.FC = () => {
    const [classes, setClasses] = useState<KelasWithCount[]>([])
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
            const data = await fetchClasses()
            const cls: KelasWithCount[] = Array.isArray(data) ? data : []
            await Promise.all(cls.map(async (c) => {
                try {
                    const students = await fetchStudents(c.id)
                    c.studentCount = Array.isArray(students) ? students.length : 0
                } catch {
                    c.studentCount = 0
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
        <div className="mt-3">
            <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-medium text-gray-900">Daftar Kelas</h4>
                <div>
                    <button onClick={() => open()} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md shadow-sm hover:bg-blue-700">Tambah Kelas</button>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg overflow-x-auto">
                <div className="px-6 py-3 flex items-center justify-between">
                    <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari kelas..." className="border rounded px-3 py-1 text-sm w-1/2" />
                    <div className="text-sm text-gray-500">Menampilkan {Math.min(classes.length, 7)} dari {classes.length} kelas</div>
                </div>
                <table className="min-w-full divide-y">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Kelas</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah Siswa</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y">
                        {loading && (
                            <tr><td colSpan={3} className="px-6 py-4 text-sm text-gray-500">Loading...</td></tr>
                        )}
                        {classes.filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()) || String(c.id) === query.trim()).slice(0, showAll ? undefined : 7).map(c => (
                            <tr key={c.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-800">{c.name}</div>
                                    <div className="text-xs text-gray-500">ID: {c.id}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{c.studentCount ?? '—'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <Link to={`/admin/classes/${c.id}`} className="text-sm text-blue-600 hover:underline mr-4">Detail</Link>
                                    <button onClick={() => open(c)} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                                    <button onClick={() => setDeleteId(c.id)} className="text-red-600 hover:text-red-900">Hapus</button>
                                </td>
                            </tr>
                        ))}
                        {classes.length === 0 && !loading && (
                            <tr><td colSpan={3} className="px-6 py-6 text-sm text-gray-500">Belum ada kelas. Klik "Tambah Kelas" untuk membuat kelas pertama.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            {classes.filter(c => c.name.toLowerCase().includes(query.trim().toLowerCase()) || String(c.id) === query.trim()).length > 7 && (
                <div className="mt-3 text-center">
                    <button onClick={() => setShowAll(s => !s)} className="text-sm text-blue-600 hover:underline">{showAll ? 'See less' : 'See more'}</button>
                </div>
            )}
            <DeleteConfirm open={!!deleteId} title="Hapus Kelas" message="Hapus kelas ini? Semua siswa akan tetap tersimpan, tetapi pastikan Anda yakin." loading={deleteLoading} onConfirm={() => doDelete(deleteId ?? undefined)} onClose={() => setDeleteId(null)} />
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                    <div className="absolute inset-0 bg-black opacity-30" onClick={close}></div>
                    <div role="dialog" aria-modal="true" className="bg-white rounded-lg shadow-xl z-10 w-full max-w-lg mx-4">
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h4 className="text-lg font-semibold text-gray-900">{editingId ? 'Edit Kelas' : 'Tambah Kelas'}</h4>
                            <button onClick={close} aria-label="Close" className="text-gray-400 hover:text-gray-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                            </button>
                        </div>
                        <form onSubmit={add} className="px-6 py-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Nama kelas</label>
                                <input value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: 10 IPA 1" className="mt-2 w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
                                <p className="mt-2 text-xs text-gray-500">Nama kelas akan ditampilkan pada halaman pendaftaran dan daftar siswa.</p>
                            </div>
                            <div className="mt-6 flex justify-end gap-3">
                                <button type="button" onClick={close} className="px-4 py-2 rounded-md border text-sm text-gray-700 bg-white hover:bg-gray-50">Batal</button>
                                <button type="submit" className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ManageClasses
