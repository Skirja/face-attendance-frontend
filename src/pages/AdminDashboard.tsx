import React from 'react'
import ManageClasses from '../components/ManageClasses'

const AdminDashboard: React.FC = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-semibold">Admin Dashboard</h2>

            <section className="bg-white shadow rounded p-4">
                <h3 className="text-lg font-medium">Kelola Kelas</h3>
                <ManageClasses />
            </section>

            {/* Removed AttendanceTable: class list is handled by ManageClasses; details available on class detail page */}
        </div>
    )
}

export default AdminDashboard
