const API_URL = import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || '';

export async function postRegister(formData: FormData, token?: string) {
    const res = await fetch(`${API_URL}/api/users/register`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
    });
    return res.json();
}

export async function postVerify(formData: FormData, token?: string) {
    const res = await fetch(`${API_URL}/api/attendance/verify`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
    });
    return res.json();
}

export async function fetchUsers(token?: string) {
    const res = await fetch(`${API_URL}/api/users`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return res.json();
}

export default { postRegister, postVerify, fetchUsers };
