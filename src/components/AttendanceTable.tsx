import React from 'react'

type Row = {
    id: number
    name: string
    className: string
    time: string
}

const sample: Row[] = [
    { id: 1, name: 'Budi', className: 'X IPA 1', time: '2025-08-27 08:00' },
    { id: 2, name: 'Siti', className: 'X IPA 1', time: '2025-08-27 08:02' },
]

const AttendanceTable: React.FC = () => {
    return (
        <div className="mt-3 overflow-x-auto">
            <table className="w-full table-auto border-collapse">
                <thead>
                    <tr className="text-left border-b">
                        <th className="py-2">#</th>
                        <th className="py-2">Nama</th>
                        <th className="py-2">Kelas</th>
                        <th className="py-2">Waktu</th>
                    </tr>
                </thead>
                <tbody>
                    {sample.map(r => (
                        <tr key={r.id} className="border-b">
                            <td className="py-2">{r.id}</td>
                            <td className="py-2">{r.name}</td>
                            <td className="py-2">{r.className}</td>
                            <td className="py-2">{r.time}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default AttendanceTable
