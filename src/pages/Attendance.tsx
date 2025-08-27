import React, { useRef, useState } from 'react';
import CameraCapture from '../components/CameraCapture';
import { postVerify } from '../lib/api';
import { useAuth } from '../lib/auth';

const Attendance: React.FC = () => {
    const camRef = useRef<any>(null);
    const [result, setResult] = useState<any>(null);
    const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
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
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">Attendance</h2>
                <div className="text-sm text-gray-500">Capture a photo and verify attendance</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded shadow-sm p-4">
                    <div className="text-sm font-medium mb-2">Camera</div>
                    <div className="border rounded overflow-hidden">
                        <CameraCapture ref={camRef} showControls={false} />
                    </div>

                    <div className="mt-3 flex gap-2">
                        <button onClick={doVerify} className="px-3 py-2 rounded bg-indigo-600 text-white" disabled={loading}>{loading ? 'Checking...' : 'Verify'}</button>
                        <button onClick={() => { setResult(null); if (thumbnailUrl) { URL.revokeObjectURL(thumbnailUrl); setThumbnailUrl(null); } }} className="px-3 py-2 rounded border">Clear</button>
                    </div>

                    {thumbnailUrl && (
                        <div className="mt-3">
                            <div className="text-xs text-gray-500 mb-1">Captured</div>
                            <img src={thumbnailUrl} alt="captured" className="w-full h-40 object-cover rounded" />
                        </div>
                    )}
                </div>

                <div className="bg-white rounded shadow-sm p-4">
                    <div className="text-sm font-medium mb-2">Result</div>
                    {!result ? (
                        <div className="text-sm text-gray-500">No verification yet — take a photo and press Verify.</div>
                    ) : ('error' in result ? (
                        <div className="text-red-600">{result.error}</div>
                    ) : (
                        <div className="space-y-3">
                            <div className="text-sm text-gray-500">Distance: <span className="font-mono">{result.distance}</span> · Score: <span className="font-mono">{result.score}</span></div>

                            {result.matched ? (
                                <div className="p-3 rounded bg-green-50 border border-green-100">
                                    <div className="text-lg font-semibold text-green-700">Present</div>
                                    <div className="text-md font-medium">{result.student_name || ('#' + result.student_id)}</div>
                                    <div className="text-sm text-gray-600">Kelas: {result.kelas_name || '—'}</div>
                                </div>
                            ) : (
                                <div className="p-3 rounded bg-red-50 border border-red-100">
                                    <div className="text-lg font-semibold text-red-600">Not matched</div>
                                    <div className="text-sm text-gray-600">Try another photo or check enrollment.</div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Attendance;
