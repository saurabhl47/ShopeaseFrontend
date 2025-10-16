import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
const [token, setToken] = useState(() => localStorage.getItem('token') || null);
const [user, setUser] = useState(() => {
try { return JSON.parse(localStorage.getItem('user') || 'null'); }
catch { return null; }
});

useEffect(() => {
if (token) localStorage.setItem('token', token);
else localStorage.removeItem('token');
}, [token]);

useEffect(() => {
if (user) localStorage.setItem('user', JSON.stringify(user));
else localStorage.removeItem('user');
}, [user]);

const login = (jwt, profile) => {
setToken(jwt);
setUser(profile || null);
};

const logout = () => {
setToken(null);
setUser(null);
};

const value = useMemo(() => ({ token, user, login, logout, setUser }), [token, user]);

return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
const ctx = useContext(AuthContext);
if (!ctx) throw new Error('useAuth must be used within AuthProvider');
return ctx;
}
