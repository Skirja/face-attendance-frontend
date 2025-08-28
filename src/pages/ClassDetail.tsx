import React, { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchStudents, fetchStudentAttendance, createStudent, deleteStudent, updateStudent } from '../lib/api'
import DeleteConfirm from '../components/DeleteConfirm'
import EditStudentModal from '../components/EditStudentModal'
import StudentHistoryModal from '../components/StudentHistoryModal'
import {
    UserGroupIcon,
    MagnifyingGlassIcon,
    UserPlusIcon,
    PencilIcon,
    TrashIcon,
    ChevronRightIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    CalendarDaysIcon,
    ClockIcon,
    PhotoIcon,
    ArrowLeftIcon,
    EyeIcon,
    DocumentTextIcon
} from '@heroicons/react/24/outline'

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
    const [showHistoryModal, setShowHistoryModal] = useState(false)
    const [historyStudentId, setHistoryStudentId] = useState<number | null>(null)
    const [historyStudentName, setHistoryStudentName] = useState<string>('')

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
        <div className="min-h-screen">
            <div className="max-w-7xl mx-auto p-6 space-y-6">
                {/* Breadcrumb Navigation */}
                <div className="flex items-center justify-between">
                    <nav className="flex items-center space-x-2 text-sm">
                        <Link
                            to="/admin"
                            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                        >
                            Dashboard
                        </Link>
                        <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                        <Link
                            to="/admin"
                            className="text-gray-500 hover:text-gray-700 transition-colors duration-200"
                        >
                            Kelola Kelas
                        </Link>
                        <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                        <span className="font-semibold text-gray-900">Detail Kelas #{id}</span>
                    </nav>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 text-sm bg-white px-3 py-1.5 rounded-lg border">
                            <UserGroupIcon className="h-4 w-4 text-gray-500" />
                            <span className="font-medium text-gray-900">{students.length}</span>
                            <span className="text-gray-500">siswa</span>
                        </div>
                        <Link
                            to="/admin"
                            className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                        >
                            <ArrowLeftIcon className="h-4 w-4 mr-2" />
                            Kembali
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Student List */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Header Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="flex items-center space-x-3">
                                    <div className="p-3 bg-blue-100 rounded-xl">
                                        <UserGroupIcon className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900">Daftar Siswa</h1>
                                        <p className="text-sm text-gray-500">Kelola siswa dalam kelas ini</p>
                                    </div>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        value={query}
                                        onChange={e => setQuery(e.target.value)}
                                        placeholder="Cari nama atau ID siswa..."
                                        className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Add Student Form */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <UserPlusIcon className="h-5 w-5 text-green-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900">Tambah Siswa Baru</h3>
                            </div>
                            <form onSubmit={addStudent} className="flex flex-col sm:flex-row gap-3">
                                <input
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    placeholder="Masukkan nama siswa baru..."
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={!newName.trim()}
                                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                                >
                                    <UserPlusIcon className="h-4 w-4 mr-2" />
                                    Tambahkan
                                </button>
                            </form>
                        </div>

                        {/* Students List */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                            {loading ? (
                                <div className="p-8 text-center">
                                    <div className="inline-flex items-center space-x-2 text-gray-500">
                                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Memuat daftar siswa...</span>
                                    </div>
                                </div>
                            ) : filtered.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <UserGroupIcon className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        {query.trim() ? 'Tidak ada siswa yang cocok' : 'Belum ada siswa'}
                                    </h3>
                                    <p className="text-gray-500 mb-6">
                                        {query.trim() ? 'Coba ubah kata kunci pencarian' : 'Tambahkan siswa pertama untuk kelas ini'}
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-200">
                                    {filtered.slice(0, showAllStudents ? undefined : 10).map((student) => (
                                        <button
                                            key={student.id}
                                            onClick={() => setSelected(student)}
                                            className={`w-full text-left p-4 hover:bg-gray-50 transition-colors duration-200 flex items-center space-x-4 ${selected?.id === student.id
                                                ? 'bg-blue-50 border-r-4 border-blue-500'
                                                : ''
                                                }`}
                                        >
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${selected?.id === student.id
                                                ? 'bg-gradient-to-br from-blue-500 to-blue-600'
                                                : 'bg-gradient-to-br from-indigo-500 to-indigo-600'
                                                }`}>
                                                {initials(student.name)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="font-semibold text-gray-900 truncate">{student.name}</div>
                                                <div className="text-sm text-gray-500">ID: {student.id}</div>
                                            </div>
                                            <ChevronRightIcon className={`h-5 w-5 ${selected?.id === student.id ? 'text-blue-500' : 'text-gray-400'
                                                }`} />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Show More Button */}
                            {filtered.length > 10 && (
                                <div className="p-4 bg-gray-50 border-t border-gray-200">
                                    <button
                                        onClick={() => setShowAllStudents(s => !s)}
                                        className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200"
                                    >
                                        {showAllStudents ? (
                                            <>
                                                <ChevronUpIcon className="h-4 w-4 mr-1" />
                                                Tampilkan Lebih Sedikit
                                            </>
                                        ) : (
                                            <>
                                                <ChevronDownIcon className="h-4 w-4 mr-1" />
                                                Tampilkan Semua ({filtered.length} siswa)
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Student Detail */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                            {!selected ? (
                                <div className="text-center py-12">
                                    <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <UserGroupIcon className="h-8 w-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Pilih Siswa</h3>
                                    <p className="text-sm text-gray-500">
                                        Klik salah satu siswa di daftar untuk melihat detail dan mengelola datanya
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Student Profile Card */}
                                    <div className="text-center pb-6 border-b border-gray-200">
                                        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold mb-4">
                                            {initials(selected.name)}
                                        </div>
                                        <h2 className="text-xl font-bold text-gray-900">{selected.name}</h2>
                                        <p className="text-sm text-gray-500 mt-1">Student ID: {selected.id}</p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="space-y-3">
                                        <button
                                            onClick={() => {
                                                setHistoryStudentId(selected.id)
                                                setHistoryStudentName(selected.name)
                                                setShowHistoryModal(true)
                                            }}
                                            className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                                        >
                                            <DocumentTextIcon className="h-4 w-4 mr-2" />
                                            Lihat Riwayat
                                        </button>
                                        <button
                                            onClick={() => setEditing(selected)}
                                            className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                                        >
                                            <PencilIcon className="h-4 w-4 mr-2" />
                                            Edit Siswa
                                        </button>
                                        <button
                                            onClick={() => setDeleteId(selected.id)}
                                            className="w-full inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                                        >
                                            <TrashIcon className="h-4 w-4 mr-2" />
                                            Hapus Siswa
                                        </button>
                                    </div>

                                    {/* Attendance Summary */}
                                    <div className="pt-6 border-t border-gray-200">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center space-x-2">
                                                <CalendarDaysIcon className="h-5 w-5 text-gray-500" />
                                                <h4 className="font-semibold text-gray-900">Rekap Kehadiran</h4>
                                            </div>
                                            <Link
                                                to={`/admin/classes/${classId}/attendance?student=${selected?.id}`}
                                                className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200"
                                            >
                                                <EyeIcon className="h-4 w-4 mr-1" />
                                                Lihat Semua
                                            </Link>
                                        </div>

                                        {attendanceLoading ? (
                                            <div className="py-4 text-center">
                                                <div className="inline-flex items-center space-x-2 text-gray-500">
                                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    <span className="text-sm">Memuat rekap...</span>
                                                </div>
                                            </div>
                                        ) : attendance.length === 0 ? (
                                            <div className="py-8 text-center">
                                                <CalendarDaysIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                                                <p className="text-sm text-gray-500">Belum ada record kehadiran</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {attendance.slice(0, 3).map(a => (
                                                    <div key={a.id} className="bg-gray-50 rounded-xl p-4">
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex-1">
                                                                <div className="flex items-center space-x-2 mb-1">
                                                                    <ClockIcon className="h-4 w-4 text-gray-500" />
                                                                    <span className="font-medium text-sm text-gray-900">
                                                                        {formatTimestamp(a.timestamp)}
                                                                    </span>
                                                                </div>
                                                                <div className="text-xs text-gray-500">
                                                                    Metode: {a.method} • Score: {a.score ? a.score.toFixed(3) : '-'}
                                                                </div>
                                                            </div>
                                                            {a.image_path && (
                                                                <a
                                                                    href={`${import.meta.env.VITE_API_URL || ''}/${a.image_path}`}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                                                                >
                                                                    <PhotoIcon className="h-3 w-3 mr-1" />
                                                                    Lihat
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}

                                                {attendance.length > 3 && (
                                                    <div className="pt-2">
                                                        <Link
                                                            to={`/admin/classes/${classId}/attendance?student=${selected?.id}`}
                                                            className="block w-full text-center py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200"
                                                        >
                                                            Lihat {attendance.length - 3} record lainnya
                                                        </Link>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <DeleteConfirm
                open={!!deleteId}
                title="Hapus Siswa"
                message="Apakah Anda yakin ingin menghapus siswa ini dari kelas? Tindakan ini tidak dapat dibatalkan."
                loading={deleteLoading}
                onConfirm={() => doDelete(deleteId ?? undefined)}
                onClose={() => setDeleteId(null)}
            />
            <EditStudentModal
                open={!!editing}
                student={editing}
                loading={editLoading}
                onSave={async (name) => {
                    if (!editing) return
                    setEditLoading(true)
                    try {
                        const updated = await updateStudent(classId, editing.id, name)
                        setStudents(prev => prev.map(s => s.id === editing.id ? updated : s))
                        setSelected(updated)
                        setEditing(null)
                    } catch (err) { console.error(err) } finally { setEditLoading(false) }
                }}
                onClose={() => setEditing(null)}
            />

            {/* Student History Modal */}
            <StudentHistoryModal
                isOpen={showHistoryModal}
                onClose={() => {
                    setShowHistoryModal(false)
                    setHistoryStudentId(null)
                    setHistoryStudentName('')
                }}
                studentId={historyStudentId}
                studentName={historyStudentName}
            />
        </div>
    )
}

export default ClassDetail
