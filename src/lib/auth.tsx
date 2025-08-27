import React, { createContext, useContext, useMemo, useState } from 'react';

type AuthContext = {
    token: string | null;
    setToken: (t: string | null) => void;
};

const KEY = import.meta.env.VITE_JWT_STORAGE_KEY || 'jwt_token';

const ctx = createContext<AuthContext>({ token: null, setToken: () => { } });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [token, setTokenState] = useState<string | null>(() => {
        try {
            return localStorage.getItem(KEY);
        } catch {
            return null;
        }
    });

    const setToken = (t: string | null) => {
        try {
            if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY);
        } catch { }
        setTokenState(t);
    };

    const value = useMemo(() => ({ token, setToken }), [token]);
    return <ctx.Provider value={value}>{children}</ctx.Provider>;
};

export const useAuth = () => useContext(ctx);
