import React, { useRef, useState } from 'react';
import CameraCapture from '../components/CameraCapture';
import AcademicYearSelector from '../components/AcademicYearSelector';
import { postVerify } from '../lib/api';
import { useAuth } from '../lib/auth';
import {
    CameraIcon,
    CheckCircleIcon,
    XCircleIcon,
    ClockIcon,
    UserIcon,
    AcademicCapIcon,
    TrashIcon,
    PhotoIcon,
    CalendarDaysIcon
} from '@heroicons/react/24/outline';

const Attendance: React.FC = () => {
    const camRef = useRef<any>(null);
    const [result, setResult] = useState<any>(null);
    const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [activeAcademicYear, setActiveAcademicYear] = useState<any>(null);
    useAuth();

    const doVerify = async () => {
        setResult(null);
        setLoading(true);
        const blob: Blob | null = await camRef.current?.capture();
        if (!blob) {
            setLoading(false);
            return setResult({ error: 'no image' });
        }

        // create thumbnail preview
        try {
            if (thumbnailUrl) { URL.revokeObjectURL(thumbnailUrl); setThumbnailUrl(null); }
        } catch { }
        const url = URL.createObjectURL(blob);
        setThumbnailUrl(url);

        const fd = new FormData();
        fd.append('image', blob, 'capture.jpg');
        try {
            const res = await postVerify(fd);
            setResult(res);
        } catch (err: any) {
            setResult({ error: err?.message || 'request failed' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl mb-4">
                        <ClockIcon className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Attendance Verification
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Ambil foto untuk verifikasi kehadiran siswa secara otomatis menggunakan teknologi face recognition.
                    </p>
                </div>

                {/* Academic Year Context */}
                <div className="mb-8">
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <CalendarDaysIcon className="h-6 w-6 text-green-500" />
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Tahun Akademik Aktif</h3>
                                    <p className="text-sm text-gray-600">Kehadiran akan dicatat untuk tahun akademik ini</p>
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
                                    ⚠️ Belum ada tahun akademik aktif. Verifikasi kehadiran tidak dapat dilakukan.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Camera */}
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-3">
                                <CameraIcon className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Live Camera</h3>
                                <p className="text-sm text-gray-600">Posisikan wajah di tengah frame</p>
                            </div>
                        </div>

                        {/* Camera Area */}
                        <div className="relative rounded-2xl border-2 border-gray-200 overflow-hidden mb-6">
                            <CameraCapture ref={camRef} showControls={false} />
                            <div className="absolute inset-0 border-4 border-transparent rounded-2xl pointer-events-none"></div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <button
                                onClick={doVerify}
                                disabled={loading}
                                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Checking...
                                    </>
                                ) : (
                                    <>
                                        <CameraIcon className="h-5 w-5" />
                                        Verify Attendance
                                    </>
                                )}
                            </button>

                            <button
                                onClick={() => {
                                    setResult(null);
                                    if (thumbnailUrl) {
                                        URL.revokeObjectURL(thumbnailUrl);
                                        setThumbnailUrl(null);
                                    }
                                }}
                                className="flex items-center justify-center gap-2 px-4 py-4 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200"
                            >
                                <TrashIcon className="h-5 w-5" />
                                Clear
                            </button>
                        </div>

                        {/* Captured Image Preview */}
                        {thumbnailUrl && (
                            <div className="mt-6">
                                <div className="flex items-center gap-2 mb-3">
                                    <PhotoIcon className="h-5 w-5 text-gray-500" />
                                    <span className="text-sm font-medium text-gray-700">Captured Image</span>
                                </div>
                                <div className="relative bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                                    <img src={thumbnailUrl} alt="captured" className="w-full h-48 object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Result */}
                    <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mr-3">
                                <CheckCircleIcon className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">Verification Result</h3>
                                <p className="text-sm text-gray-600">Status dan detail kehadiran</p>
                            </div>
                        </div>

                        {!result ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <ClockIcon className="h-10 w-10 text-gray-400" />
                                </div>
                                <h4 className="text-lg font-medium text-gray-900 mb-2">Waiting for Verification</h4>
                                <p className="text-gray-600 max-w-xs">
                                    Ambil foto menggunakan kamera dan tekan tombol "Verify Attendance" untuk memulai.
                                </p>
                            </div>
                        ) : ('error' in result ? (
                            <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                        <XCircleIcon className="h-6 w-6 text-red-600" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-semibold text-red-800">Verification Failed</h4>
                                        <p className="text-sm text-red-600">Something went wrong</p>
                                    </div>
                                </div>
                                <div className="bg-red-100 rounded-xl p-4">
                                    <p className="text-red-800 font-medium">{result.error}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Verification Metrics */}
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Verification Metrics</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="text-center">
                                            <div className="text-xs text-gray-500 mb-1">Distance</div>
                                            <div className="font-mono text-lg font-bold text-gray-900">{result.distance}</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-xs text-gray-500 mb-1">Score</div>
                                            <div className="font-mono text-lg font-bold text-gray-900">{result.score}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Match Result */}
                                {result.matched ? (
                                    <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                                <CheckCircleIcon className="h-7 w-7 text-green-600" />
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-bold text-green-800">Attendance Confirmed</h4>
                                                <p className="text-sm text-green-600">Student successfully verified</p>
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-xl p-4 border border-green-200">
                                            <div className="flex items-center gap-4">
                                                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                                                    {result.student_name ? result.student_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('') : 'ST'}
                                                </div>
                                                <div className="flex-1">
                                                    <h5 className="text-lg font-semibold text-gray-900">
                                                        {result.student_name || `Student #${result.student_id}`}
                                                    </h5>
                                                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                                                        {result.student_id && (
                                                            <div className="flex items-center gap-1">
                                                                <UserIcon className="h-4 w-4" />
                                                                ID: {result.student_id}
                                                            </div>
                                                        )}
                                                        {result.kelas_name && (
                                                            <div className="flex items-center gap-1">
                                                                <AcademicCapIcon className="h-4 w-4" />
                                                                {result.kelas_name}
                                                            </div>
                                                        )}
                                                        {activeAcademicYear && (
                                                            <div className="flex items-center gap-1">
                                                                <CalendarDaysIcon className="h-4 w-4" />
                                                                {activeAcademicYear.name}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 text-center">
                                            <div className="text-xs text-green-600 font-medium">
                                                Verified at {new Date().toLocaleTimeString('id-ID')}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                                <XCircleIcon className="h-7 w-7 text-red-600" />
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-bold text-red-800">No Match Found</h4>
                                                <p className="text-sm text-red-600">Student not recognized</p>
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-xl p-4 border border-red-200">
                                            <h5 className="font-semibold text-gray-900 mb-2">Possible Solutions:</h5>
                                            <ul className="text-sm text-gray-600 space-y-1">
                                                <li>• Pastikan pencahayaan cukup baik</li>
                                                <li>• Posisikan wajah tepat di tengah frame</li>
                                                <li>• Periksa apakah siswa sudah terdaftar</li>
                                                <li>• Coba ambil foto lagi dengan angle berbeda</li>
                                            </ul>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Attendance;
