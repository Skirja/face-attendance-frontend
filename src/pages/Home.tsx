import React from 'react'
import { Link } from 'react-router-dom'
import {
    UserGroupIcon,
    CameraIcon,
    ClockIcon,
    ShieldCheckIcon,
    ChartBarIcon,
    ArrowRightIcon,
    SparklesIcon,
    AcademicCapIcon
} from '@heroicons/react/24/outline'

const Home: React.FC = () => {
    const features = [
        {
            icon: CameraIcon,
            title: 'Pengenalan Wajah',
            description: 'Teknologi AI canggih untuk mendeteksi dan mengenali wajah siswa secara akurat'
        },
        {
            icon: ClockIcon,
            title: 'Absensi Real-time',
            description: 'Pencatatan kehadiran otomatis dalam hitungan detik tanpa perlu kartu atau sidik jari'
        },
        {
            icon: UserGroupIcon,
            title: 'Manajemen Siswa',
            description: 'Kelola data siswa dan kelas dengan mudah melalui dashboard admin yang intuitif'
        },
        {
            icon: ChartBarIcon,
            title: 'Laporan Lengkap',
            description: 'Export data kehadiran ke CSV dan analisis pola kehadiran siswa'
        },
        {
            icon: ShieldCheckIcon,
            title: 'Keamanan Tinggi',
            description: 'Data biometrik terenkripsi dan sistem authentication yang aman'
        },
        {
            icon: SparklesIcon,
            title: 'Mudah Digunakan',
            description: 'Interface yang user-friendly dan tidak memerlukan training khusus'
        }
    ]

    const steps = [
        {
            number: '01',
            title: 'Registrasi Siswa',
            description: 'Admin mendaftarkan siswa baru dengan foto wajah untuk membuat profil biometrik'
        },
        {
            number: '02',
            title: 'Verifikasi Kehadiran',
            description: 'Siswa menggunakan kamera untuk verifikasi wajah saat masuk sekolah'
        },
        {
            number: '03',
            title: 'Pencatatan Otomatis',
            description: 'Sistem mencatat kehadiran secara otomatis dengan timestamp yang akurat'
        },
        {
            number: '04',
            title: 'Laporan & Analisis',
            description: 'Admin dapat melihat laporan kehadiran dan mengeksport data untuk arsip'
        }
    ]

    return (
        <div className="space-y-16">
            {/* Hero Section */}
            <section className="text-center space-y-8">
                <div className="space-y-4">
                    <div className="flex items-center justify-center space-x-2 text-blue-600 mb-4">
                        <AcademicCapIcon className="w-8 h-8" />
                        <span className="text-sm font-semibold uppercase tracking-wide">Smart School Solution</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
                        Sistem Absensi
                        <span className="text-blue-600 block">Berbasis Wajah</span>
                    </h1>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                        Revolusi cara absensi sekolah dengan teknologi pengenalan wajah yang canggih,
                        aman, dan mudah digunakan. Tidak perlu kartu, tidak perlu sidik jari.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <Link
                        to="/register"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold transition-colors duration-200 flex items-center space-x-2 text-lg"
                    >
                        <span>Coba Registrasi</span>
                        <ArrowRightIcon className="w-5 h-5" />
                    </Link>
                    <Link
                        to="/attendance"
                        className="border-2 border-gray-300 hover:border-gray-400 text-gray-700 px-8 py-4 rounded-lg font-semibold transition-colors duration-200 text-lg"
                    >
                        Test Absensi
                    </Link>
                </div>

                {/* Demo Badge */}
                <div className="inline-flex items-center space-x-2 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2 rounded-full text-sm">
                    <SparklesIcon className="w-4 h-4" />
                    <span className="font-medium">Demo Version - Proof of Concept</span>
                </div>
            </section>

            {/* Features Grid */}
            <section className="space-y-12">
                <div className="text-center space-y-4">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                        Mengapa Pilih Sistem Kami?
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Solusi komprehensif untuk modernisasi sistem absensi sekolah dengan teknologi terdepan
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div key={index} className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow duration-200">
                            <div className="flex items-center space-x-4 mb-4">
                                <div className="bg-blue-100 p-3 rounded-lg">
                                    <feature.icon className="w-6 h-6 text-blue-600" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900">{feature.title}</h3>
                            </div>
                            <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* How It Works */}
            <section className="space-y-12">
                <div className="text-center space-y-4">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                        Cara Kerja Sistem
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Proses sederhana dalam 4 langkah untuk mengimplementasikan absensi modern
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step, index) => (
                        <div key={index} className="text-center space-y-4">
                            <div className="mx-auto w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                                {step.number}
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900">{step.title}</h3>
                            <p className="text-gray-600 leading-relaxed">{step.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 md:p-12 text-center text-white space-y-6">
                <h2 className="text-3xl md:text-4xl font-bold">
                    Siap Mencoba Sistem Absensi Masa Depan?
                </h2>
                <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                    Bergabunglah dengan revolusi teknologi pendidikan dan rasakan kemudahan absensi otomatis
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <Link
                        to="/admin"
                        className="bg-white text-blue-600 hover:bg-gray-50 px-8 py-4 rounded-lg font-semibold transition-colors duration-200 flex items-center space-x-2"
                    >
                        <span>Akses Admin</span>
                        <ArrowRightIcon className="w-5 h-5" />
                    </Link>
                    <Link
                        to="/attendance"
                        className="border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-4 rounded-lg font-semibold transition-colors duration-200"
                    >
                        Demo Absensi
                    </Link>
                </div>
            </section>

            {/* Stats/Info Bar */}
            <section className="bg-gray-50 rounded-xl p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div className="space-y-2">
                        <div className="text-3xl font-bold text-blue-600">&lt; 2 Detik</div>
                        <div className="text-gray-600">Waktu Verifikasi</div>
                    </div>
                    <div className="space-y-2">
                        <div className="text-3xl font-bold text-blue-600">99.5%</div>
                        <div className="text-gray-600">Akurasi Pengenalan</div>
                    </div>
                    <div className="space-y-2">
                        <div className="text-3xl font-bold text-blue-600">24/7</div>
                        <div className="text-gray-600">Sistem Tersedia</div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Home