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

// Academic Year API Functions
export async function fetchAcademicYears() {
    const res = await fetch(`${API_URL}/api/academic/academic-years`, {
        headers: buildHeaders(),
    })
    return res.json()
}

export async function createAcademicYear(name: string) {
    // Auto-generate start_date and end_date from name (e.g., "2025/2026")
    const [startYear, endYear] = name.split('/').map(y => parseInt(y))
    const start_date = `${startYear}-07-01` // July 1st start
    const end_date = `${endYear}-06-30`     // June 30th end

    const res = await fetch(`${API_URL}/api/academic/academic-years`, {
        method: 'POST',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify({ name, start_date, end_date }),
    })
    return res.json()
}

export async function updateAcademicYear(id: number, name: string) {
    const res = await fetch(`${API_URL}/api/academic/academic-years/${id}`, {
        method: 'PUT',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify({ name }),
    })
    return res.json()
}

export async function deleteAcademicYear(id: number) {
    const res = await fetch(`${API_URL}/api/academic/academic-years/${id}`, {
        method: 'DELETE',
        headers: buildHeaders(),
    })
    return res.json()
}

export async function activateAcademicYear(id: number) {
    const res = await fetch(`${API_URL}/api/academic/academic-years/${id}/activate`, {
        method: 'POST',
        headers: buildHeaders(),
    })
    return res.json()
}

// Promotion API Functions
export async function fetchPromotionCandidates(academicYearId?: number) {
    const url = academicYearId
        ? `${API_URL}/api/promotion/candidates?academic_year_id=${academicYearId}`
        : `${API_URL}/api/promotion/candidates`
    const res = await fetch(url, {
        headers: buildHeaders(),
    })
    return res.json()
}

export async function promoteStudent(studentId: number, targetClassId: number, academicYearId?: number) {
    const body: any = { target_class_id: targetClassId }
    if (academicYearId) body.academic_year_id = academicYearId

    const res = await fetch(`${API_URL}/api/promotion/promote/${studentId}`, {
        method: 'POST',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify(body),
    })
    return res.json()
}

export async function bulkPromoteClass(sourceClassId: number, targetClassId: number, academicYearId?: number) {
    const body: any = { source_class_id: sourceClassId, target_class_id: targetClassId }
    if (academicYearId) body.academic_year_id = academicYearId

    const res = await fetch(`${API_URL}/api/promotion/bulk-promote`, {
        method: 'POST',
        headers: { ...buildHeaders({ 'Content-Type': 'application/json' }) },
        body: JSON.stringify(body),
    })
    return res.json()
}

// Reports API Functions
export async function fetchStudentHistory(studentId: number) {
    const res = await fetch(`${API_URL}/api/reports/students/${studentId}/attendance-history`, {
        headers: buildHeaders(),
    })
    return res.json()
}

export async function fetchClassSummary(classId: number, academicYearId?: number) {
    const url = academicYearId
        ? `${API_URL}/api/reports/class/${classId}/summary?academic_year_id=${academicYearId}`
        : `${API_URL}/api/reports/class/${classId}/summary`
    const res = await fetch(url, {
        headers: buildHeaders(),
    })
    return res.json()
}

export async function fetchAttendanceReport(params: {
    academicYearId?: number,
    classId?: number,
    studentId?: number,
    startDate?: string,
    endDate?: string
}) {
    const searchParams = new URLSearchParams()
    if (params.academicYearId) searchParams.append('academic_year_id', params.academicYearId.toString())
    if (params.classId) searchParams.append('class_id', params.classId.toString())
    if (params.studentId) searchParams.append('student_id', params.studentId.toString())
    if (params.startDate) searchParams.append('start_date', params.startDate)
    if (params.endDate) searchParams.append('end_date', params.endDate)

    const res = await fetch(`${API_URL}/api/reports/attendance?${searchParams.toString()}`, {
        headers: buildHeaders(),
    })
    return res.json()
}

export async function fetchEnrollmentTimeline() {
    const res = await fetch(`${API_URL}/api/reports/enrollment-timeline`, {
        headers: buildHeaders(),
    })
    return res.json()
}

export default {
    postRegister, postVerify, fetchUsers, fetchClasses, fetchStudents, fetchStudentAttendance,
    createClass, deleteClass, updateClass, createStudent, deleteStudent, updateStudent,
    fetchAcademicYears, createAcademicYear, updateAcademicYear, deleteAcademicYear, activateAcademicYear,
    fetchPromotionCandidates, promoteStudent, bulkPromoteClass,
    fetchStudentHistory, fetchClassSummary, fetchAttendanceReport, fetchEnrollmentTimeline
};
