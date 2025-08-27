import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchClasses, createClass, deleteClass } from '../lib/api'

type Kelas = { id: number; name: string }

const ManageClasses: React.FC = () => {
    const [classes, setClasses] = useState<Kelas[]>([])
    const [showModal, setShowModal] = useState(false)
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)

    const load = async () => {
        setLoading(true)
        try {
            const data = await fetchClasses()
            setClasses(Array.isArray(data) ? data : [])
        } finally { setLoading(false) }
    }

    useEffect(() => { load() }, [])

    const open = () => setShowModal(true)
    const close = () => {
        setShowModal(false)
        setName('')
    }

    const add = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!name.trim()) return
        try {
            const created = await createClass(name.trim())
            // backend returns created object with id/name
            setClasses(prev => [...prev, created])
            close()
        } catch (err) {
            console.error('create class failed', err)
        }
    }

    const doDelete = async (id: number) => {
        if (!confirm('Hapus kelas ini? Semua siswa akan tetap tersimpan, tetapi pastikan Anda yakin.')) return
        try {
            await deleteClass(id)
            setClasses(prev => prev.filter(x => x.id !== id))
        } catch (err) {
            console.error('delete failed', err)
        }
    }

    return (
        <div className="mt-3">
            <div className="flex justify-end">
                <button onClick={open} className="bg-green-600 text-white px-3 py-2 rounded">Tambah Kelas</button>
            </div>

            <ul className="mt-3 divide-y">
                {loading && <li className="py-4 text-sm text-gray-500">Loading...</li>}
                {classes.map(c => (
                    <li key={c.id} className="py-2 flex justify-between items-center">
                        <div>{c.name}</div>
                        <div className="flex items-center gap-3">
                            <Link to={`/admin/classes/${c.id}`} className="text-sm text-blue-600">Lihat</Link>
                            <button onClick={() => doDelete(c.id)} className="text-sm text-red-600">Hapus</button>
                        </div>
                    </li>
                ))}
                {classes.length === 0 && !loading && <li className="py-4 text-sm text-gray-500">Belum ada kelas. Tambah kelas untuk mulai.</li>}
            </ul>

            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                    <div className="absolute inset-0 bg-black opacity-30" onClick={close}></div>
                    <div className="bg-white rounded shadow p-6 z-10 w-full max-w-sm">
                        <h4 className="text-lg font-semibold">Tambah Kelas</h4>
                        <form onSubmit={add} className="mt-3">
                            <input value={name} onChange={e => setName(e.target.value)} placeholder="Nama kelas" className="w-full border px-3 py-2 rounded" />
                            <div className="mt-4 flex justify-end gap-2">
                                <button type="button" onClick={close} className="px-3 py-2 rounded border">Batal</button>
                                <button type="submit" className="px-3 py-2 rounded bg-green-600 text-white">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ManageClasses
