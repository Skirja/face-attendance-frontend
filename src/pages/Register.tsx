import React, { useRef, useState, useEffect } from 'react';
import CameraCapture, { type CameraCaptureHandle } from '../components/CameraCapture';
import { postRegister, fetchClasses, fetchStudents } from '../lib/api';
import { useAuth } from '../lib/auth';

const Register: React.FC = () => {
    useAuth();
    const camRef = useRef<CameraCaptureHandle | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [classes, setClasses] = useState<{ id: number, name: string }[]>([]);
    const [students, setStudents] = useState<{ id: number, name: string }[]>([]);
    const [selectedClass, setSelectedClass] = useState<number | string>('');
    const [selectedStudent, setSelectedStudent] = useState<number | string>('');

    const [previewFile, setPreviewFile] = useState<Blob | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        fetchClasses().then((c: any) => setClasses(c || [])).catch(() => setClasses([]));
    }, []);

    useEffect(() => {
        if (selectedClass) {
            const classId = Number(selectedClass);
            fetchStudents(classId).then((s: any) => setStudents(s || [])).catch(() => setStudents([]));
        } else {
            setStudents([]);
            setSelectedStudent('');
        }
    }, [selectedClass]);

    // Cleanup preview URL
    useEffect(() => {
        return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
    }, [previewUrl]);

    const handleCapturePreview = async () => {
        setMessage(null);
        const blob = await camRef.current?.capture();
        if (!blob) { setMessage('Gagal mengambil gambar dari kamera'); return; }
        setPreviewFile(blob);
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMessage(null);
        const f = e.target.files?.[0];
        if (!f) return;
        setPreviewFile(f);
        const url = URL.createObjectURL(f);
        setPreviewUrl(url);
    };

    const handleRetake = () => {
        setPreviewFile(null);
        if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }
        // Optionally restart camera UI by calling start on CameraCapture if implemented
    };

    const doSubmit = async () => {
        setMessage(null);
        if (!selectedClass) { setMessage('Pilih kelas terlebih dahulu'); return; }
        if (!selectedStudent) { setMessage('Pilih siswa terlebih dahulu'); return; }
        if (!previewFile) { setMessage('Ambil atau unggah foto siswa terlebih dahulu'); return; }

        setLoading(true);
        const fd = new FormData();
        fd.append('class_id', String(selectedClass));
        fd.append('student_id', String(selectedStudent));

        // Ensure we append a File instance - create one if we have a plain Blob
        let fileToSend: File;
        if ((previewFile as File).name) {
            fileToSend = previewFile as File;
        } else {
            const blob = previewFile as Blob;
            const type = blob.type || 'image/jpeg';
            fileToSend = new File([blob], 'capture.jpg', { type });
        }

        fd.append('image', fileToSend);

        try {
            const res = await postRegister(fd);
            setMessage('Registrasi berhasil: ' + (res?.user_id ? `user_id=${res.user_id}` : JSON.stringify(res)));
            // clear preview so user can register another
            handleRetake();
        } catch (err: any) {
            setMessage(err?.message || 'Request failed');
        } finally {
            setLoading(false);
        }
    };

    const selectedStudentName = students.find(s => String(s.id) === String(selectedStudent))?.name || '';

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-semibold">Register</h2>
                    <p className="text-sm text-gray-500">Daftarkan foto siswa untuk enrollment wajah — gunakan kamera atau unggah foto.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left: Camera / Preview */}
                <div className="bg-white rounded shadow-sm p-4 flex flex-col">
                    <div className="mb-3 text-sm font-medium">Preview Foto</div>
                    <div className="border rounded bg-gray-50 h-64 flex items-center justify-center overflow-hidden">
                        {previewUrl ? (
                            <img src={previewUrl} alt="preview" className="object-cover w-full h-full" />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                                <CameraCapture ref={camRef} onCapture={() => { /* noop */ }} showControls={false} />
                            </div>
                        )}
                    </div>

                    <div className="mt-3 flex gap-2">
                        <button
                            type="button"
                            onClick={handleCapturePreview}
                            className="flex-1 px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
                            disabled={loading}
                        >
                            Ambil Foto (Camera)
                        </button>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-3 py-2 rounded border"
                            disabled={loading}
                        >
                            Unggah
                        </button>

                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </div>

                    {previewUrl && (
                        <div className="mt-3 flex gap-2">
                            <button onClick={handleRetake} className="px-3 py-2 rounded border">Retake / Ganti</button>
                            <button onClick={() => { navigator.clipboard?.writeText(previewUrl || ''); }} className="px-3 py-2 rounded border text-sm">Copy URL</button>
                        </div>
                    )}
                </div>

                {/* Right: Form */}
                <div className="bg-white rounded shadow-sm p-4 flex flex-col">
                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Kelas</label>
                        <select value={selectedClass} onChange={e => setSelectedClass(e.target.value ? Number(e.target.value) : '')} className="w-full px-3 py-2 rounded border">
                            <option value="">Pilih kelas</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium mb-1">Siswa</label>
                        <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value ? Number(e.target.value) : '')} className="w-full px-3 py-2 rounded border">
                            <option value="">Pilih siswa</option>
                            {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>

                    <div className="mb-4">
                        <div className="text-sm font-medium mb-1">Selected</div>
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold">{selectedStudentName ? selectedStudentName.split(' ').map(n => n[0]).slice(0, 2).join('') : '—'}</div>
                            <div>
                                <div className="text-sm font-medium">{selectedStudentName || '- Belum memilih -'}</div>
                                <div className="text-xs text-gray-500">ID: {selectedStudent || '-'}</div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-auto">
                        <button
                            onClick={doSubmit}
                            disabled={loading}
                            className="w-full px-4 py-3 rounded bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {loading ? 'Mendaftarkan...' : 'Submit Registration'}
                        </button>

                        {message && (
                            <div className="mt-3 text-sm text-gray-700 bg-gray-100 p-2 rounded">
                                <pre className="whitespace-pre-wrap">{message}</pre>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
