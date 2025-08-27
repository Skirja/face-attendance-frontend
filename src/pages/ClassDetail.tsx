import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchStudents, createStudent, deleteStudent } from '../lib/api'

const ClassDetail: React.FC = () => {
    const { id } = useParams()
    const classId = Number(id)
    const [students, setStudents] = useState<{ id: number, name: string }[]>([])
    const [loading, setLoading] = useState(false)
    const [newName, setNewName] = useState('')

    const load = async () => {
        if (!classId) return
        setLoading(true)
        try {
            const data = await fetchStudents(classId)
            setStudents(Array.isArray(data) ? data : [])
        } finally { setLoading(false) }
    }

    useEffect(() => { load() }, [classId])

    const addStudent = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!newName.trim() || !classId) return
        try {
            const created = await createStudent(classId, newName.trim())
            setStudents(prev => [...prev, created])
            setNewName('')
        } catch (err) { console.error(err) }
    }

    const doDelete = async (studentId: number) => {
        if (!confirm('Hapus siswa ini?')) return
        try {
            await deleteStudent(classId, studentId)
            setStudents(prev => prev.filter(s => s.id !== studentId))
        } catch (err) { console.error(err) }
    }

    return (
        <div>
            <h2 className="text-2xl font-semibold">Detail Kelas #{id}</h2>
            <div className="mt-4 bg-white shadow rounded p-4">
                <h3 className="font-medium">Daftar Siswa</h3>

                <form onSubmit={addStudent} className="mt-3 flex gap-2">
                    <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nama siswa baru" className="border px-3 py-2 rounded flex-1" />
                    <button type="submit" className="px-3 py-2 rounded bg-green-600 text-white">Tambah</button>
                </form>

                <div className="mt-3 overflow-x-auto">
                    <table className="w-full table-auto">
                        <thead>
                            <tr className="text-left border-b">
                                <th className="py-2">#</th>
                                <th className="py-2">Nama</th>
                                <th className="py-2">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && <tr><td colSpan={3} className="py-4 text-sm text-gray-500">Loading...</td></tr>}
                            {students.map(s => (
                                <tr key={s.id} className="border-b">
                                    <td className="py-2">{s.id}</td>
                                    <td className="py-2">{s.name}</td>
                                    <td className="py-2"><button onClick={() => doDelete(s.id)} className="text-red-600 text-sm">Hapus</button></td>
                                </tr>
                            ))}
                            {!loading && students.length === 0 && <tr><td colSpan={3} className="py-4 text-sm text-gray-500">Belum ada siswa.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default ClassDetail
