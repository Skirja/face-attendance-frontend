import React, { useRef, useState } from 'react';
import CameraCapture from '../components/CameraCapture';
import { postVerify } from '../lib/api';
import { useAuth } from '../lib/auth';

const Attendance: React.FC = () => {
    const camRef = useRef<any>(null);
    const [result, setResult] = useState<any>(null);
    const { token } = useAuth();

    const doVerify = async () => {
        const blob: Blob | null = await camRef.current?.capture();
        if (!blob) return setResult({ error: 'no image' });
        const fd = new FormData();
        fd.append('image', blob, 'capture.jpg');
        try {
            const res = await postVerify(fd, token ?? undefined);
            setResult(res);
        } catch (err: any) {
            setResult({ error: err?.message || 'request failed' });
        }
    };

    return (
        <div>
            <h2>Attendance</h2>
            <CameraCapture ref={camRef} />
            <div style={{ marginTop: 8 }}>
                <button onClick={doVerify}>Verify</button>
            </div>
            {result && <pre>{JSON.stringify(result, null, 2)}</pre>}
        </div>
    );
};

export default Attendance;
