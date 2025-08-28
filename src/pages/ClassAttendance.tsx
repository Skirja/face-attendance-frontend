import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'

type Attendance = { id: number, student_id: number, student_name: string, timestamp: string, method: string, score: number, image_path?: string }

const ClassAttendance: React.FC = () => {
    const { id } = useParams()
    const classId = Number(id)
    const [searchParams] = useSearchParams()
    const student = searchParams.get('student')
    const [items, setItems] = useState<Attendance[]>([])
    const [loading, setLoading] = useState(false)
    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')

    const load = async () => {
        if (!classId) return
        setLoading(true)
        try {
            const qs = new URLSearchParams()
            if (student) qs.set('student', student)
            // convert local datetime-local values to UTC-naive ISO (backend stores UTC-naive datetimes)
            const localToUtcIsoNoZ = (local?: string) => {
                if (!local) return ''
                const d = new Date(local)
                const yyyy = d.getUTCFullYear()
                const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
                const dd = String(d.getUTCDate()).padStart(2, '0')
                const hh = String(d.getUTCHours()).padStart(2, '0')
                const min = String(d.getUTCMinutes()).padStart(2, '0')
                const sec = String(d.getUTCSeconds()).padStart(2, '0')
                return `${yyyy}-${mm}-${dd}T${hh}:${min}:${sec}`
            }

            if (from) qs.set('from', localToUtcIsoNoZ(from))
            if (to) qs.set('to', localToUtcIsoNoZ(to))
            const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/users/classes/${classId}/attendance?${qs.toString()}`, { headers: { 'X-FRONTEND-TOKEN': (import.meta.env.VITE_FRONTEND_TOKEN || '') } })
            const data = await res.json()
            setItems(Array.isArray(data) ? data : [])
        } catch (err) { console.error(err) } finally { setLoading(false) }
    }

    useEffect(() => { load() }, [classId, student, from, to])

    const resetFilters = () => {
        setFrom('')
        setTo('')
    }

    const exportCSV = () => {
        if (!items || items.length === 0) return
        const rows = items.map(it => ({
            timestamp: it.timestamp,
            student_id: it.student_id,
            student_name: it.student_name,
            method: it.method,
            score: it.score ?? '',
            image_url: it.image_path ? `${import.meta.env.VITE_API_URL || ''}/${it.image_path}` : '',
        }))
        const header = ['timestamp', 'student_id', 'student_name', 'method', 'score', 'image_url']
        const csv = [header.join(',')].concat(rows.map(r => header.map(h => {
            const v = (r as any)[h]
            return `"${String(v ?? '').replace(/"/g, '""')}"`
        }).join(','))).join('\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `class_${classId}_attendance.csv`
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
    }

    const formatTimestamp = (ts?: string | null) => {
        if (!ts) return '-'
        let s = ts
        // if timestamp has no timezone info (naive ISO), treat it as UTC by appending 'Z'
        // this matches backend using datetime.utcnow().isoformat() (no tz)
        if (!/[zZ]|[+\-]\d{2}(:\d{2})?$/.test(s)) {
            s = s + 'Z'
        }
        const d = new Date(s)
        try {
            return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', hour12: false, timeZone: 'Asia/Jakarta' }).format(d)
        } catch (e) {
            // fallback
            const parts = d.toLocaleString('id-ID')
            return parts
        }
    }

    return (
        <div>
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold">Rekap Kehadiran — Kelas #{id}</h2>
                    <div className="text-sm text-gray-500">Tampilkan rekap per sesi atau per siswa. Gunakan filter tanggal untuk menyesuaikan rentang.</div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={exportCSV} className="px-3 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700">Export CSV</button>
                    <Link to={`/admin/classes/${id}`} className="px-3 py-2 text-gray-700 border rounded hover:bg-gray-50">Kembali</Link>
                </div>
            </div>

            <div className="mt-4 bg-white shadow rounded p-4">
                <div className="flex flex-col sm:flex-row gap-3 items-center">
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600">Dari</label>
                        <input type="datetime-local" value={from} onChange={e => setFrom(e.target.value)} className="border px-2 py-1 rounded" />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600">Sampai</label>
                        <input type="datetime-local" value={to} onChange={e => setTo(e.target.value)} className="border px-2 py-1 rounded" />
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        <div className="text-sm text-gray-700">Total: <span className="font-semibold">{items.length}</span></div>
                        <button onClick={resetFilters} className="px-3 py-2 rounded bg-blue-600 text-white">Reset</button>
                    </div>
                </div>

                <div className="mt-4">
                    {loading && <div className="text-sm text-gray-500">Memuat...</div>}
                    {!loading && items.length === 0 && <div className="text-sm text-gray-500">Tidak ada data.</div>}
                    {!loading && items.length > 0 && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm table-auto">
                                <thead>
                                    <tr className="text-left text-gray-600 bg-gray-50">
                                        <th className="p-3">Waktu</th>
                                        <th className="p-3">Siswa</th>
                                        <th className="p-3">Metode</th>
                                        <th className="p-3">Score</th>
                                        <th className="p-3">Gambar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((it, idx) => (
                                        <tr key={it.id} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                                            <td className="p-3 align-top">{formatTimestamp(it.timestamp)}</td>
                                            <td className="p-3 align-top">{it.student_name} <div className="text-xs text-gray-500">#{it.student_id}</div></td>
                                            <td className="p-3 align-top">{it.method}</td>
                                            <td className="p-3 align-top">{it.score ? it.score.toFixed(3) : '-'}</td>
                                            <td className="p-3 align-top">{it.image_path ? <a href={`${import.meta.env.VITE_API_URL || ''}/${it.image_path}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Lihat</a> : '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ClassAttendance
