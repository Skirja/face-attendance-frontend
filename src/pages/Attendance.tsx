import React, { useRef, useState } from 'react';
import CameraCapture from '../components/CameraCapture';
import { postVerify } from '../lib/api';
import { useAuth } from '../lib/auth';

const Attendance: React.FC = () => {
    const camRef = useRef<any>(null);
    const [result, setResult] = useState<any>(null);
    useAuth();

    const doVerify = async () => {
        const blob: Blob | null = await camRef.current?.capture();
        if (!blob) return setResult({ error: 'no image' });
        const fd = new FormData();
        fd.append('image', blob, 'capture.jpg');
        try {
            const res = await postVerify(fd);
            setResult(res);
        } catch (err: any) {
            setResult({ error: err?.message || 'request failed' });
        }
    };

    return (
        <div>
            <h2 className="text-2xl font-semibold mb-4">Attendance</h2>
            <CameraCapture ref={camRef} />
            <div className="mt-3">
                <button onClick={doVerify} className="px-3 py-2 rounded bg-indigo-600 text-white">Verify</button>
            </div>

            {result && (
                <div className="mt-6 bg-white p-4 rounded shadow">
                    {'error' in result ? (
                        <div className="text-red-600">{result.error}</div>
                    ) : (
                        <div>
                            <div className="text-sm text-gray-500">Distance: {result.distance} · Score: {result.score}</div>
                            {result.matched ? (
                                <div className="mt-2">
                                    <div className="text-lg font-semibold text-green-700">Present — {result.student_name || ('#' + result.student_id)}</div>
                                    <div className="text-sm text-gray-600">Kelas: {result.kelas_name || '—'}</div>
                                </div>
                            ) : (
                                <div className="mt-2 text-lg font-semibold text-red-600">Not matched</div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Attendance;
