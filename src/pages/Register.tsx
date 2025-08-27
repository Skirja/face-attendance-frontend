import React, { useRef, useState } from 'react';
import CameraCapture, { type CameraCaptureHandle } from '../components/CameraCapture';
import { postRegister, fetchClasses, fetchStudents } from '../lib/api';
import { useAuth } from '../lib/auth';

const Register: React.FC = () => {
    const camRef = useRef<CameraCaptureHandle | null>(null);
    const [classes, setClasses] = useState<{ id: number, name: string }[]>([])
    const [students, setStudents] = useState<{ id: number, name: string }[]>([])
    const [selectedClass, setSelectedClass] = useState<number | null>(null)
    const [selectedStudent, setSelectedStudent] = useState<number | null>(null)
    const [message, setMessage] = useState<string | null>(null);
    useAuth();

    React.useEffect(() => {
        fetchClasses().then((c: any) => setClasses(c || []))
    }, [])

    React.useEffect(() => {
        if (selectedClass) fetchStudents(selectedClass).then((s: any) => setStudents(s || []))
        else setStudents([])
    }, [selectedClass])

    const doCaptureAndSubmit = async () => {
        const blob = await camRef.current?.capture();
        if (!blob) { setMessage('No image captured'); return; }
        const fd = new FormData();
        if (!selectedClass || !selectedStudent) { setMessage('Pilih kelas dan siswa'); return }
        fd.append('class_id', String(selectedClass));
        fd.append('student_id', String(selectedStudent));
        fd.append('image', blob, 'capture.jpg');
        try {
            const res = await postRegister(fd);
            setMessage(JSON.stringify(res));
        } catch (err: any) {
            setMessage(err?.message || 'Request failed');
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-6">
            <h2 className="text-2xl font-semibold mb-4">Register</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col">
                    <span className="text-sm font-medium mb-1">Kelas</span>
                    <select value={selectedClass ?? ''} onChange={e => setSelectedClass(e.target.value ? Number(e.target.value) : null)} className="px-3 py-2 rounded border">
                        <option value="">Pilih kelas</option>
                        {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </label>

                <label className="flex flex-col">
                    <span className="text-sm font-medium mb-1">Siswa</span>
                    <select value={selectedStudent ?? ''} onChange={e => setSelectedStudent(e.target.value ? Number(e.target.value) : null)} className="px-3 py-2 rounded border">
                        <option value="">Pilih siswa</option>
                        {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </label>
            </div>

            <div className="mt-6">
                <CameraCapture ref={camRef} onCapture={(b) => console.log('preview blob', b)} />
            </div>

            <div className="mt-4 flex items-center gap-3">
                <button
                    onClick={doCaptureAndSubmit}
                    className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    Submit Registration
                </button>

                {message && (
                    <div className="text-sm text-gray-200 bg-black/40 px-3 py-2 rounded">
                        <pre className="whitespace-pre-wrap">{message}</pre>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Register;
