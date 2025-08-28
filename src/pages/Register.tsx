import React, { useRef, useState, useEffect } from 'react';
import CameraCapture, { type CameraCaptureHandle } from '../components/CameraCapture';
import AcademicYearSelector from '../components/AcademicYearSelector';
import { postRegister, fetchClasses, fetchStudents } from '../lib/api';
import { useAuth } from '../lib/auth';
import {
    CameraIcon,
    PhotoIcon,
    ArrowPathIcon,
    CheckCircleIcon,
    UserCircleIcon,
    AcademicCapIcon,
    ClipboardDocumentIcon,
    CalendarDaysIcon
} from '@heroicons/react/24/outline';

const Register: React.FC = () => {
    useAuth();
    const camRef = useRef<CameraCaptureHandle | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [classes, setClasses] = useState<{ id: number, name: string }[]>([]);
    const [students, setStudents] = useState<{ id: number, name: string }[]>([]);
    const [selectedClass, setSelectedClass] = useState<number | string>('');
    const [selectedStudent, setSelectedStudent] = useState<number | string>('');
    const [activeAcademicYear, setActiveAcademicYear] = useState<any>(null);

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
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl mb-4">
                        <UserCircleIcon className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Student Registration
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Daftarkan foto siswa untuk enrollment wajah. Gunakan kamera atau unggah foto dengan kualitas yang baik.
                    </p>
                </div>

                {/* Academic Year Context */}
                <div className="mb-8">
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <CalendarDaysIcon className="h-6 w-6 text-blue-500" />
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Tahun Akademik Aktif</h3>
                                    <p className="text-sm text-gray-600">Siswa akan didaftarkan untuk tahun akademik ini</p>
                                </div>
                            </div>
                            <div className="max-w-md">
                                <AcademicYearSelector
                                    compact={true}
                                    onYearChange={setActiveAcademicYear}
                                    className="text-right"
                                />
                            </div>
                        </div>
                        {!activeAcademicYear && (
                            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <p className="text-sm text-yellow-800">
                                    ⚠️ Belum ada tahun akademik aktif. Silakan hubungi administrator untuk mengaktifkan tahun akademik.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Camera / Preview */}
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mr-3">
                                <CameraIcon className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Foto Siswa</h3>
                                <p className="text-sm text-gray-600">Ambil atau unggah foto yang jelas</p>
                            </div>
                        </div>

                        {/* Photo Preview Area */}
                        <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-300 h-80 flex items-center justify-center overflow-hidden group hover:border-blue-400 transition-colors duration-200">
                            {previewUrl ? (
                                <div className="relative w-full h-full">
                                    <img src={previewUrl} alt="preview" className="object-cover w-full h-full rounded-2xl" />
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                                        <button
                                            onClick={handleRetake}
                                            className="px-4 py-2 bg-white/90 text-gray-800 rounded-xl font-medium hover:bg-white transition-colors duration-200 flex items-center gap-2"
                                        >
                                            <ArrowPathIcon className="h-4 w-4" />
                                            Ganti Foto
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
                                    <div className="mb-4">
                                        <CameraCapture ref={camRef} onCapture={() => { /* noop */ }} showControls={false} />
                                    </div>
                                    <div className="text-center">
                                        <PhotoIcon className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                        <p className="text-lg font-medium text-gray-600 mb-1">Belum ada foto</p>
                                        <p className="text-sm text-gray-500">Gunakan tombol di bawah untuk mengambil foto</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={handleCapturePreview}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                <CameraIcon className="h-5 w-5" />
                                Ambil Foto
                            </button>

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={loading}
                                className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-medium hover:from-purple-600 hover:to-pink-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                <PhotoIcon className="h-5 w-5" />
                                Unggah Foto
                            </button>
                        </div>

                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

                        {previewUrl && (
                            <div className="mt-4 flex gap-3">
                                <button
                                    onClick={handleRetake}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200"
                                >
                                    <ArrowPathIcon className="h-4 w-4" />
                                    Retake
                                </button>
                                <button
                                    onClick={() => { navigator.clipboard?.writeText(previewUrl || ''); }}
                                    className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200"
                                >
                                    <ClipboardDocumentIcon className="h-4 w-4" />
                                    Copy
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Right: Form */}
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center mr-3">
                                <AcademicCapIcon className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Informasi Siswa</h3>
                                <p className="text-sm text-gray-600">Pilih kelas dan siswa yang akan didaftarkan</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Class Selection */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Kelas
                                </label>
                                <select
                                    value={selectedClass}
                                    onChange={e => setSelectedClass(e.target.value ? Number(e.target.value) : '')}
                                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-900"
                                >
                                    <option value="">Pilih kelas</option>
                                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>

                            {/* Student Selection */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Siswa
                                </label>
                                <select
                                    value={selectedStudent}
                                    onChange={e => setSelectedStudent(e.target.value ? Number(e.target.value) : '')}
                                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-900"
                                    disabled={!selectedClass}
                                >
                                    <option value="">Pilih siswa</option>
                                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                {!selectedClass && (
                                    <p className="mt-2 text-sm text-gray-500">Pilih kelas terlebih dahulu</p>
                                )}
                            </div>

                            {/* Selected Student Preview */}
                            {selectedStudentName && (
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                                            {selectedStudentName.split(' ').map(n => n[0]).slice(0, 2).join('')}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-lg font-semibold text-gray-900">{selectedStudentName}</h4>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <span>ID: {selectedStudent}</span>
                                                <span>Kelas: {classes.find(c => c.id === Number(selectedClass))?.name}</span>
                                            </div>
                                        </div>
                                        <CheckCircleIcon className="h-8 w-8 text-green-500" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="mt-8">
                            <button
                                onClick={doSubmit}
                                disabled={loading || !selectedClass || !selectedStudent || !previewFile}
                                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold text-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Mendaftarkan...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircleIcon className="h-6 w-6" />
                                        Submit Registration
                                    </>
                                )}
                            </button>

                            {/* Message Display */}
                            {message && (
                                <div className={`mt-4 p-4 rounded-xl border ${message.includes('berhasil')
                                    ? 'bg-green-50 border-green-200 text-green-800'
                                    : 'bg-red-50 border-red-200 text-red-800'
                                    }`}>
                                    <div className="flex items-start gap-3">
                                        {message.includes('berhasil') ? (
                                            <CheckCircleIcon className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                                        ) : (
                                            <div className="w-5 h-5 rounded-full bg-red-500 flex-shrink-0 mt-0.5"></div>
                                        )}
                                        <pre className="whitespace-pre-wrap text-sm font-medium">{message}</pre>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
