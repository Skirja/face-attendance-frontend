const API_URL = import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || '';
const FRONTEND_TOKEN = import.meta.env.VITE_FRONTEND_TOKEN || import.meta.env.REACT_APP_FRONTEND_TOKEN || '';
const JWT_KEY = import.meta.env.VITE_JWT_STORAGE_KEY || 'jwt_token';

function buildHeaders(extra?: Record<string, string>) {
    const headers: Record<string, string> = { ...(extra || {}) };
    if (FRONTEND_TOKEN) headers['X-FRONTEND-TOKEN'] = FRONTEND_TOKEN;
    try {
        const jwt = localStorage.getItem(JWT_KEY);
        if (jwt) headers['Authorization'] = `Bearer ${jwt}`;
    } catch {
        // ignore
    }
    return headers;
}

export async function postRegister(formData: FormData) {
    const res = await fetch(`${API_URL}/api/users/register`, {
        method: 'POST',
        headers: buildHeaders(),
        body: formData,
    });
    return res.json();
}

export async function postVerify(formData: FormData) {
    const res = await fetch(`${API_URL}/api/attendance/verify`, {
        method: 'POST',
        headers: buildHeaders(),
        body: formData,
    });
    return res.json();
}

export async function fetchUsers() {
    const res = await fetch(`${API_URL}/api/users`, {
        headers: buildHeaders(),
    });
    return res.json();
}

export async function fetchClasses() {
    const res = await fetch(`${API_URL}/api/users/classes`, { headers: buildHeaders() })
    return res.json()
}

export async function fetchStudents(classId: number) {
    const res = await fetch(`${API_URL}/api/users/classes/${classId}/students`, { headers: buildHeaders() })
    return res.json()
}

export async function fetchStudentAttendance(classId: number, studentId: number) {
    const res = await fetch(`${API_URL}/api/users/classes/${classId}/students/${studentId}/attendance`, { headers: buildHeaders() })
    return res.json()
}

export async function createClass(name: string) {
    const res = await fetch(`${API_URL}/api/users/classes`, {
        method: 'POST',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify({ name }),
    })
    return res.json()
}

export async function deleteClass(classId: number) {
    const res = await fetch(`${API_URL}/api/users/classes/${classId}`, {
        method: 'DELETE',
        headers: buildHeaders(),
    })
    return res.json()
}

export async function updateClass(classId: number, name: string) {
    const res = await fetch(`${API_URL}/api/users/classes/${classId}`, {
        method: 'PUT',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify({ name }),
    })
    return res.json()
}

export async function createStudent(classId: number, name: string) {
    const res = await fetch(`${API_URL}/api/users/classes/${classId}/students`, {
        method: 'POST',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify({ name }),
    })
    return res.json()
}

export async function deleteStudent(classId: number, studentId: number) {
    const res = await fetch(`${API_URL}/api/users/classes/${classId}/students/${studentId}`, {
        method: 'DELETE',
        headers: buildHeaders(),
    })
    return res.json()
}

export async function updateStudent(classId: number, studentId: number, name: string) {
    const res = await fetch(`${API_URL}/api/users/classes/${classId}/students/${studentId}`, {
        method: 'PUT',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify({ name }),
    })
    return res.json()
}

export async function postLogout() {
    const res = await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: buildHeaders(),
    })
    return res.json()
}

export default { postRegister, postVerify, fetchUsers, fetchClasses, fetchStudents, fetchStudentAttendance, createClass, deleteClass, updateClass, createStudent, deleteStudent, updateStudent };
