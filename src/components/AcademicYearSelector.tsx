import React, { useEffect, useState } from 'react'
import { fetchAcademicYears, activateAcademicYear } from '../lib/api'
import {
    CalendarDaysIcon,
    ChevronDownIcon,
    CheckCircleIcon,
    PlusIcon
} from '@heroicons/react/24/outline'

type AcademicYear = {
    id: number
    name: string
    is_active: boolean
    created_at: string
}

interface AcademicYearSelectorProps {
    onYearChange?: (year: AcademicYear | null) => void
    showCreateButton?: boolean
    onCreateClick?: () => void
    compact?: boolean
    className?: string
}

const AcademicYearSelector: React.FC<AcademicYearSelectorProps> = ({
    onYearChange,
    showCreateButton = false,
    onCreateClick,
    compact = false,
    className = ''
}) => {
    const [years, setYears] = useState<AcademicYear[]>([])
    const [activeYear, setActiveYear] = useState<AcademicYear | null>(null)
    const [loading, setLoading] = useState(false)
    const [showDropdown, setShowDropdown] = useState(false)
    const [switching, setSwitching] = useState(false)

    const loadYears = async () => {
        setLoading(true)
        try {
            const data = await fetchAcademicYears()
            const yearsList: AcademicYear[] = Array.isArray(data) ? data : []
            setYears(yearsList)

            const active = yearsList.find(y => y.is_active) || null
            setActiveYear(active)
            onYearChange?.(active)
        } catch (err) {
            console.error('Failed to load academic years:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadYears()
    }, [])

    const handleActivateYear = async (year: AcademicYear) => {
        if (year.is_active) return

        setSwitching(true)
        try {
            await activateAcademicYear(year.id)
            await loadYears() // Reload to get updated active status
            setShowDropdown(false)
        } catch (err) {
            console.error('Failed to activate academic year:', err)
        } finally {
            setSwitching(false)
        }
    }

    if (loading) {
        return (
            <div className={`${compact ? 'py-1' : 'py-2'} ${className}`}>
                <div className="flex items-center space-x-2">
                    <CalendarDaysIcon className={`${compact ? 'h-4 w-4' : 'h-5 w-5'} text-gray-400 animate-pulse`} />
                    <span className={`${compact ? 'text-sm' : 'text-base'} text-gray-400`}>
                        Memuat tahun akademik...
                    </span>
                </div>
            </div>
        )
    }

    if (!activeYear && years.length === 0) {
        return (
            <div className={`${compact ? 'py-1' : 'py-2'} ${className}`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <CalendarDaysIcon className={`${compact ? 'h-4 w-4' : 'h-5 w-5'} text-gray-400`} />
                        <span className={`${compact ? 'text-sm' : 'text-base'} text-gray-500`}>
                            Belum ada tahun akademik
                        </span>
                    </div>
                    {showCreateButton && (
                        <button
                            onClick={onCreateClick}
                            className="flex items-center space-x-1 px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                        >
                            <PlusIcon className="h-4 w-4" />
                            <span>Buat</span>
                        </button>
                    )}
                </div>
            </div>
        )
    }

    if (compact && activeYear) {
        return (
            <div className={`flex items-center space-x-2 ${className}`}>
                <CalendarDaysIcon className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium text-gray-700">
                    {activeYear.name}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Aktif
                </span>
            </div>
        )
    }

    return (
        <div className={`relative ${className}`}>
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center justify-between w-full px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                disabled={switching}
            >
                <div className="flex items-center space-x-3">
                    <CalendarDaysIcon className="h-5 w-5 text-blue-500" />
                    <div className="text-left">
                        <p className="text-sm font-medium text-gray-900">
                            {activeYear ? activeYear.name : 'Pilih Tahun Akademik'}
                        </p>
                        {activeYear && (
                            <p className="text-xs text-gray-500">
                                Tahun akademik aktif
                            </p>
                        )}
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    {activeYear && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircleIcon className="h-3 w-3 mr-1" />
                            Aktif
                        </span>
                    )}
                    <ChevronDownIcon className={`h-4 w-4 text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
                </div>
            </button>

            {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-50">
                    <div className="py-1">
                        {years.map((year) => (
                            <button
                                key={year.id}
                                onClick={() => handleActivateYear(year)}
                                disabled={switching}
                                className={`w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors ${year.is_active ? 'bg-blue-50' : ''
                                    } ${switching ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className={`text-sm ${year.is_active ? 'font-medium text-blue-900' : 'text-gray-700'}`}>
                                        {year.name}
                                    </span>
                                    {year.is_active && (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            <CheckCircleIcon className="h-3 w-3 mr-1" />
                                            Aktif
                                        </span>
                                    )}
                                </div>
                            </button>
                        ))}

                        {showCreateButton && (
                            <div className="border-t border-gray-100 mt-1 pt-1">
                                <button
                                    onClick={() => {
                                        setShowDropdown(false)
                                        onCreateClick?.()
                                    }}
                                    className="w-full px-4 py-2 text-left text-sm text-blue-600 hover:bg-blue-50 transition-colors flex items-center space-x-2"
                                >
                                    <PlusIcon className="h-4 w-4" />
                                    <span>Buat Tahun Akademik Baru</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {switching && (
                <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-lg">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                </div>
            )}
        </div>
    )
}

export default AcademicYearSelector
