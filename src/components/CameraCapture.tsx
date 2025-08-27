import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

export type CameraCaptureHandle = {
    capture: () => Promise<Blob | null>;
    start: () => Promise<void>;
    stop: () => void;
};

export type CameraCaptureProps = {
    onCapture?: (b: Blob) => void;
    width?: number;
    height?: number;
    fpsLimit?: number; // not fully implemented auto-scan here
    frontFacingPreferred?: boolean;
    // When false the built-in control buttons (Take/Stop/Start) are hidden.
    showControls?: boolean;
};

/**
 * CameraCapture
 * - shows a video preview using getUserMedia
 * - exposes start/stop/capture via ref
 * - capture() returns a compressed JPEG Blob (default 640x480, q=0.75)
 * - provides a file upload fallback when camera unavailable
 */
const CameraCapture = forwardRef<CameraCaptureHandle, CameraCaptureProps>((props, ref) => {
    const { onCapture, width = 640, height = 480, frontFacingPreferred = true, showControls = true } = props;
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [facingMode] = useState(frontFacingPreferred ? 'user' : 'environment');

    const start = useCallback(async () => {
        try {
            setError(null);
            const constraints: MediaStreamConstraints = { video: { width, height, facingMode } };
            const s = await navigator.mediaDevices.getUserMedia(constraints);
            streamRef.current = s;
            if (videoRef.current) videoRef.current.srcObject = s;
            // Play returns a promise that may be rejected when the element is removed
            // from the document (for example if stop() runs during play). Do not
            // allow an unhandled rejection to escape — handle it safely instead.
            const v = videoRef.current;
            if (v) {
                const p = v.play();
                if (p && typeof p.then === 'function') {
                    p.catch((err) => {
                        // Common benign case: "The play() request was interrupted because the media was removed from the document.".
                        // Ignore this specific DOMException, but log others for debugging.
                        if (err && err.message && err.message.includes('media was removed')) {
                            // ignore
                        } else {
                            // still log unexpectedly errors to aid debugging
                            // eslint-disable-next-line no-console
                            console.debug('video play failed', err);
                        }
                    });
                }
            }
        } catch (err: any) {
            setError(err?.message || 'Camera access denied');
            streamRef.current = null;
        }
    }, [width, height, facingMode]);

    const stop = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.pause();
            // @ts-ignore
            videoRef.current.srcObject = null;
        }
    }, []);

    const capture = useCallback(async (): Promise<Blob | null> => {
        if (!videoRef.current) return null;
        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        return await new Promise<Blob | null>((resolve) => {
            canvas.toBlob(b => {
                if (b && onCapture) onCapture(b);
                resolve(b);
            }, 'image/jpeg', 0.75);
        });
    }, [onCapture, width, height]);

    useImperativeHandle(ref, () => ({ capture, start, stop }), [capture, start, stop]);

    useEffect(() => {
        // attempt auto-start but don't fail hard
        start();
        return () => stop();
    }, [start, stop]);

    const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        // optionally convert to blob/jpeg if needed
        const blob = f.type === 'image/jpeg' ? f : new Blob([await f.arrayBuffer()], { type: 'image/jpeg' });
        onCapture && onCapture(blob);
    };

    return (
        <div className="camera-capture">
            {error ? (
                <div className="p-4 bg-red-600/10 rounded">
                    <p className="text-sm text-red-200">Camera error: {error}</p>
                    <label className="mt-2 inline-flex items-center gap-2 text-sm">
                        <span>Upload file instead</span>
                        <input className="ml-2" type="file" accept="image/*" onChange={onFileChange} />
                    </label>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    <video ref={videoRef} width={width} height={height} playsInline muted className="bg-black rounded shadow-sm" />
                    {showControls && (
                        <div className="flex gap-2">
                            <button
                                onClick={() => capture()}
                                className="px-3 py-2 rounded bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                Take photo
                            </button>
                            <button onClick={() => stop()} className="px-3 py-2 rounded bg-gray-700 text-white">Stop</button>
                            <button onClick={() => start()} className="px-3 py-2 rounded bg-blue-600 text-white">Start</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
});

export default CameraCapture;
