import React, { useRef, useState } from 'react';
import CameraCapture, { type CameraCaptureHandle } from '../components/CameraCapture';
import { postRegister } from '../lib/api';
import { useAuth } from '../lib/auth';

const Register: React.FC = () => {
    const camRef = useRef<CameraCaptureHandle | null>(null);
    const [name, setName] = useState('');
    const [employeeId, setEmployeeId] = useState('');
    const [message, setMessage] = useState<string | null>(null);
    const { token } = useAuth();

    const doCaptureAndSubmit = async () => {
        const blob = await camRef.current?.capture();
        if (!blob) { setMessage('No image captured'); return; }
        const fd = new FormData();
        fd.append('name', name);
        fd.append('employee_id', employeeId);
        fd.append('image', blob, 'capture.jpg');
        try {
            const res = await postRegister(fd, token ?? undefined);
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
                    <span className="text-sm font-medium mb-1">Name</span>
                    <input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="px-3 py-2 rounded border bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Full name"
                    />
                </label>

                <label className="flex flex-col">
                    <span className="text-sm font-medium mb-1">Employee ID</span>
                    <input
                        value={employeeId}
                        onChange={e => setEmployeeId(e.target.value)}
                        className="px-3 py-2 rounded border bg-white/5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="e.g. EMP12345"
                    />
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
