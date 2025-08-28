import React, { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchStudents, fetchStudentAttendance, createStudent, deleteStudent, updateStudent } from '../lib/api'
import DeleteConfirm from '../components/DeleteConfirm'
import EditStudentModal from '../components/EditStudentModal'

type Student = { id: number, name: string }

const initials = (name = '') => name.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase()

const ClassDetail: React.FC = () => {
    const { id } = useParams()
    const classId = Number(id)
    const [students, setStudents] = useState<Student[]>([])
    const [loading, setLoading] = useState(false)
    const [newName, setNewName] = useState('')
    const [query, setQuery] = useState('')
    const [selected, setSelected] = useState<Student | null>(null)
    const [deleteId, setDeleteId] = useState<number | null>(null)
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [editing, setEditing] = useState<Student | null>(null)
    const [editLoading, setEditLoading] = useState(false)
    const [showAllStudents, setShowAllStudents] = useState(false)
    const [attendance, setAttendance] = useState<any[]>([])
    const [attendanceLoading, setAttendanceLoading] = useState(false)

    const formatTimestamp = (ts?: string | null) => {
        if (!ts) return '-'
        let s = ts
        if (!/[zZ]|[+\-]\d{2}(:\d{2})?$/.test(s)) s = s + 'Z'
        const d = new Date(s)
        try {
            return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', hour12: false, timeZone: 'Asia/Jakarta' }).format(d)
        } catch (e) { return d.toLocaleString('id-ID') }
    }

    const load = async () => {
        if (!classId) return
        setLoading(true)
        try {
            const data = await fetchStudents(classId)
            setStudents(Array.isArray(data) ? data : [])
            // keep selected in sync if exists
            // (try to preserve selection by id)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { load() }, [classId])

    useEffect(() => {
        // keep selected in sync if exists
        if (selected) {
            const still = students.find(s => s.id === selected.id) || null
            setSelected(still)
        }
    }, [students])

    // load attendance when selection changes
    useEffect(() => {
        if (!selected) {
            setAttendance([])
            return
        }
        let cancelled = false
            ; (async () => {
                setAttendanceLoading(true)
                try {
                    const data = await fetchStudentAttendance(classId, selected.id)
                    if (!cancelled) setAttendance(Array.isArray(data) ? data : [])
                } catch (err) {
                    console.error(err)
                    if (!cancelled) setAttendance([])
                } finally {
                    if (!cancelled) setAttendanceLoading(false)
                }
            })()
        return () => { cancelled = true }
    }, [selected])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return students
        return students.filter(s => s.name.toLowerCase().includes(q) || String(s.id) === q)
    }, [students, query])

    const addStudent = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!newName.trim() || !classId) return
        try {
            const created = await createStudent(classId, newName.trim())
            setStudents(prev => [...prev, created])
            setNewName('')
            setSelected(created)
        } catch (err) { console.error(err) }
    }

    const doDelete = async (studentId?: number) => {
        if (!studentId || !classId) return
        setDeleteLoading(true)
        try {
            await deleteStudent(classId, studentId)
            setStudents(prev => prev.filter(s => s.id !== studentId))
            if (selected?.id === studentId) setSelected(null)
            setDeleteId(null)
        } catch (err) { console.error(err) } finally { setDeleteLoading(false) }
    }

    return (
        <div>
            <div className="flex items-center justify-between">
                <nav className="text-sm text-gray-500">
                    <Link to="/admin/classes" className="hover:underline">Kelas</Link>
                    <span className="mx-2">/</span>
                    <span className="font-medium text-gray-800">Detail #{id}</span>
                </nav>
                <div className="text-sm text-gray-500">Total siswa: <span className="font-semibold text-gray-800">{students.length}</span></div>
            </div>

            <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left: list and controls */}
                <div className="lg:col-span-2 bg-white shadow rounded p-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium">Daftar Siswa</h3>
                        <div className="hidden sm:flex items-center gap-2">
                            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari nama atau id" className="border rounded px-3 py-1 text-sm" />
                        </div>
                    </div>

                    <form onSubmit={addStudent} className="mt-4 flex flex-col sm:flex-row gap-2">
                        <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nama siswa baru" className="border px-3 py-2 rounded flex-1" />
                        <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white shadow">Tambahkan</button>
                    </form>

                    <div className="mt-4">
                        <div className="divide-y">
                            {loading && <div className="py-6 text-center text-sm text-gray-500">Memuat siswa...</div>}
                            {!loading && filtered.length === 0 && <div className="py-6 text-center text-sm text-gray-500">Belum ada siswa yang cocok.</div>}
                            {filtered.slice(0, showAllStudents ? undefined : 10).map(s => (
                                <button key={s.id} onClick={() => setSelected(s)} className={`w-full text-left py-3 px-3 rounded hover:bg-gray-50 flex items-center gap-3 ${selected?.id === s.id ? 'bg-gray-100 ring-1 ring-blue-200' : ''}`}>
                                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold">{initials(s.name)}</div>
                                    <div className="flex-1">
                                        <div className="font-medium text-sm text-gray-900">{s.name}</div>
                                        <div className="text-xs text-gray-500">ID: {s.id}</div>
                                    </div>
                                    <div className="text-sm text-gray-400">›</div>
                                </button>
                            ))}
                        </div>
                        {filtered.length > 10 && (
                            <div className="py-3 text-center">
                                <button onClick={() => setShowAllStudents(s => !s)} className="text-sm text-blue-600 hover:underline">{showAllStudents ? 'See less' : 'See more'}</button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: selected student detail */}
                <div className="bg-white shadow rounded p-4">
                    {!selected && (
                        <div className="py-8 text-center text-gray-500">
                            <div className="text-2xl">Pilih siswa</div>
                            <div className="mt-2 text-sm">Klik salah satu siswa di daftar untuk melihat detailnya di sini.</div>
                        </div>
                    )}
                    {selected && (
                        <div>
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xl font-bold">{initials(selected.name)}</div>
                                <div>
                                    <div className="text-lg font-semibold">{selected.name}</div>
                                    <div className="text-sm text-gray-500">ID: {selected.id}</div>
                                </div>
                            </div>

                            <div className="mt-6 space-y-3">
                                <button onClick={() => setEditing(selected)} className="w-full text-left px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Edit Siswa</button>
                                <button onClick={() => setDeleteId(selected.id)} className="w-full text-left px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700">Hapus Siswa</button>
                                <Link to="/admin/classes" className="block text-center text-sm text-gray-600 hover:underline">Kembali ke daftar kelas</Link>
                            </div>

                            <div className="mt-6">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-sm font-medium text-gray-700">Rekap Kehadiran</h4>
                                    <Link to={`/admin/classes/${classId}/attendance?student=${selected?.id}`} className="text-sm text-blue-600 hover:underline">Lihat semua rekap</Link>
                                </div>
                                {attendanceLoading && <div className="text-sm text-gray-500 py-2">Memuat rekap...</div>}
                                {!attendanceLoading && attendance.length === 0 && <div className="text-sm text-gray-500 py-2">Belum ada record kehadiran.</div>}
                                {!attendanceLoading && attendance.length > 0 && (
                                    <>
                                        <ul className="mt-2 divide-y">
                                            {attendance.slice(0, 3).map(a => (
                                                <li key={a.id} className="py-2 flex items-center justify-between text-sm">
                                                    <div>
                                                        <div className="font-medium text-gray-800">{formatTimestamp(a.timestamp)}</div>
                                                        <div className="text-gray-500">Metode: {a.method} • Score: {a.score ? a.score.toFixed(3) : '-'}</div>
                                                    </div>
                                                    {a.image_path && <a href={`${import.meta.env.VITE_API_URL || ''}/${a.image_path}`} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">Lihat</a>}
                                                </li>
                                            ))}
                                        </ul>
                                        {attendance.length > 3 && (
                                            <div className="pt-2 text-right">
                                                <Link to={`/admin/classes/${classId}/attendance?student=${selected?.id}`} className="text-sm text-blue-600 hover:underline">Lihat semua rekap</Link>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <DeleteConfirm open={!!deleteId} title="Hapus Siswa" message="Hapus siswa ini dari kelas?" loading={deleteLoading} onConfirm={() => doDelete(deleteId ?? undefined)} onClose={() => setDeleteId(null)} />
            <EditStudentModal open={!!editing} student={editing} loading={editLoading} onSave={async (name) => {
                if (!editing) return
                setEditLoading(true)
                try {
                    const updated = await updateStudent(classId, editing.id, name)
                    setStudents(prev => prev.map(s => s.id === editing.id ? updated : s))
                    setSelected(updated)
                    setEditing(null)
                } catch (err) { console.error(err) } finally { setEditLoading(false) }
            }} onClose={() => setEditing(null)} />
        </div>
    )
}

export default ClassDetail
