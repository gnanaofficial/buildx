'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import confetti from 'canvas-confetti'
import * as XLSX from 'xlsx'
import { Student, RoleType, YearType, SectionType, SelectionStatus } from '@/types/student'
import { INITIAL_STUDENTS } from '@/lib/initial-students'
import { checkAdminSession } from '@/lib/auth'
import { Navbar } from '@/components/navbar'
import { ListUsers } from '@/components/ui/list-users'
import { ExcelUploader } from '@/components/excel-uploader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Users,
  Code,
  Palette,
  FileSpreadsheet,
  Plus,
  Search,
  Download,
  RotateCcw,
  LayoutList,
  Table as TableIcon,
  Filter,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Award,
  X
} from 'lucide-react'

export default function RegisteredStudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [isInitialized, setIsInitialized] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'All' | RoleType>('All')
  const [yearFilter, setYearFilter] = useState<'All' | YearType>('All')
  const [sectionFilter, setSectionFilter] = useState<'All' | SectionType>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | SelectionStatus>('All')
  const [viewMode, setViewMode] = useState<'list' | 'table'>('list')

  // Modals
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)

  // New Student Form State
  const [newStudent, setNewStudent] = useState<{
    name: string
    role: RoleType
    year: YearType
    section: SectionType
    status: SelectionStatus
    email: string
  }>({
    name: '',
    role: 'Web Developer',
    year: '3rd Year',
    section: 'Section A',
    status: 'Registered',
    email: ''
  })

  useEffect(() => {
    setIsAdmin(checkAdminSession())
  }, [])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('buildx_students')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setStudents(parsed)
        } else {
          setStudents(INITIAL_STUDENTS)
        }
      } else {
        setStudents(INITIAL_STUDENTS)
      }
    } catch (err) {
      console.error(err)
      setStudents(INITIAL_STUDENTS)
    } finally {
      setIsInitialized(true)
    }
  }, [])

  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('buildx_students', JSON.stringify(students))
    }
  }, [students, isInitialized])

  const stats = useMemo(() => {
    const total = students.length
    const selectedCount = students.filter((s) => s.status === 'Selected').length
    const shortlistedCount = students.filter((s) => s.status === 'Shortlisted').length
    const uiuxCount = students.filter((s) => s.role === 'UI/UX Designer').length
    const webDevCount = students.filter((s) => s.role === 'Web Developer').length

    const yearBreakdown = {
      '1st Year': students.filter((s) => s.year === '1st Year').length,
      '2nd Year': students.filter((s) => s.year === '2nd Year').length,
      '3rd Year': students.filter((s) => s.year === '3rd Year').length,
      '4th Year': students.filter((s) => s.year === '4th Year').length
    }

    return { total, selectedCount, shortlistedCount, uiuxCount, webDevCount, yearBreakdown }
  }, [students])

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.year.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.section.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (student.email && student.email.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesRole = roleFilter === 'All' || student.role === roleFilter
      const matchesYear = yearFilter === 'All' || student.year === yearFilter
      const matchesSection = sectionFilter === 'All' || student.section === sectionFilter
      const matchesStatus = statusFilter === 'All' || (student.status || 'Registered') === statusFilter

      return matchesSearch && matchesRole && matchesYear && matchesSection && matchesStatus
    })
  }, [students, searchQuery, roleFilter, yearFilter, sectionFilter, statusFilter])

  const handleImportStudents = (newStudents: Student[]) => {
    setStudents((prev) => [...newStudents, ...prev])
    setShowUploadModal(false)
  }

  const handleDeleteStudent = (id: string) => {
    if (!isAdmin) return
    setStudents((prev) => prev.filter((s) => s.id !== id))
  }

  const handleToggleSelectionStatus = (id: string, currentStatus: SelectionStatus) => {
    if (!isAdmin) return
    const nextStatus: Record<SelectionStatus, SelectionStatus> = {
      Registered: 'Shortlisted',
      Shortlisted: 'Selected',
      Selected: 'Registered'
    }
    const updatedStatus = nextStatus[currentStatus] || 'Selected'

    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: updatedStatus } : s))
    )
  }

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStudent.name.trim()) return

    const parts = newStudent.name.trim().split(/\s+/)
    const initials =
      parts.length >= 2
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : newStudent.name.slice(0, 2).toUpperCase()

    const avatarId = Math.floor(Math.random() * 9) + 1
    const created: Student = {
      id: `manual-${Date.now()}`,
      name: newStudent.name.trim(),
      role: newStudent.role,
      year: newStudent.year,
      section: newStudent.section,
      status: newStudent.status,
      avatar: `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${avatarId}.png`,
      initials,
      email: newStudent.email.trim() || `${newStudent.name.toLowerCase().replace(/\s+/g, '.')}@buildx.edu`,
      registrationDate: new Date().toISOString().split('T')[0]
    }

    setStudents((prev) => [created, ...prev])
    setNewStudent({
      name: '',
      role: 'Web Developer',
      year: '3rd Year',
      section: 'Section A',
      status: 'Registered',
      email: ''
    })
    setShowAddModal(false)

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 }
    })
  }

  const handleResetDefaults = () => {
    if (!isAdmin) return
    if (confirm('Reset student records to default sample data?')) {
      setStudents(INITIAL_STUDENTS)
      localStorage.setItem('buildx_students', JSON.stringify(INITIAL_STUDENTS))
    }
  }

  const handleExportExcel = () => {
    const exportData = filteredStudents.map((s) => ({
      ID: s.id,
      Name: s.name,
      Role: s.role,
      Year: s.year,
      Section: s.section,
      Status: s.status || 'Registered',
      Email: s.email || '',
      RegistrationDate: s.registrationDate || ''
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Registered_Students')
    XLSX.writeFile(workbook, `buildx_registered_students_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  return (
    <div className='min-h-screen bg-slate-50/50 text-slate-900 bg-grid-pattern-light relative flex flex-col'>
      {/* Navbar Header */}
      <Navbar studentCount={students.length} />

      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 z-10'>
        {/* Admin vs Student Notice Bar */}
        <div className='flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 shadow-2xs text-xs'>
          <div className='flex items-center gap-2'>
            {isAdmin ? (
              <>
                <span className='flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse'></span>
                <span className='font-semibold text-emerald-900 flex items-center gap-1'>
                  <ShieldCheck className='w-4 h-4 text-emerald-600' />
                  Admin Control Mode:
                </span>
                <span className='text-slate-600 hidden sm:inline'>
                  You have full permissions to add, edit, toggle selection status, and upload sheets.
                </span>
              </>
            ) : (
              <>
                <span className='font-medium text-slate-600 flex items-center gap-1.5'>
                  <Users className='w-4 h-4 text-slate-700' />
                  Student View Mode:
                </span>
                <span className='text-slate-500 hidden sm:inline'>
                  Search your name, filter by track/selection status. Admin login required to modify roster.
                </span>
              </>
            )}
          </div>

          {!isAdmin && (
            <Link href='/admin/login'>
              <Button size='sm' variant='outline' className='h-7 text-xs gap-1.5'>
                <Lock className='w-3 h-3' />
                Admin Sign In
              </Button>
            </Link>
          )}
        </div>

        {/* Page Header Title & Actions */}
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5'>
          <div>
            <div className='flex items-center gap-2'>
              <span className='px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200 text-xs font-mono font-semibold uppercase'>
                Directory Roster
              </span>
              <span className='text-xs text-slate-500'>buildX Ecosystem</span>
            </div>
            <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1'>
              Registered Students Roster
            </h1>
            <p className='text-xs sm:text-sm text-slate-500 mt-1'>
              Overview of registered students across UI/UX Designer and Web Developer tracks.
            </p>
          </div>

          <div className='flex items-center gap-2 flex-wrap'>
            {isAdmin && (
              <>
                <Button
                  onClick={() => setShowUploadModal(true)}
                  className='gap-2 text-xs font-medium shadow-xs'
                >
                  <FileSpreadsheet className='w-4 h-4' />
                  Upload Excel Sheet
                </Button>
                <Button
                  variant='outline'
                  onClick={() => setShowAddModal(true)}
                  className='gap-1.5 text-xs'
                >
                  <Plus className='w-4 h-4 text-slate-700' />
                  Add Student
                </Button>
              </>
            )}
            {isAdmin && (
              <Button
                variant='secondary'
                onClick={handleExportExcel}
                className='gap-1.5 text-xs'
                title='Export list to Excel'
              >
                <Download className='w-3.5 h-3.5 text-slate-700' />
                Export
              </Button>
            )}
          </div>
        </div>

        {/* Dynamic Metric Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4'>
          {/* Total Registered */}
          <Card className='p-4 border-slate-200 bg-white text-slate-950 shadow-xs'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-xs font-semibold text-slate-500 uppercase tracking-wider'>
                  Total Registered
                </p>
                <h3 className='text-2xl font-extrabold text-slate-900 mt-1'>
                  {stats.total}
                </h3>
              </div>
              <div className='w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900'>
                <Users className='w-4.5 h-4.5' />
              </div>
            </div>
            <p className='text-[11px] text-slate-500 mt-2'>Enrolled students</p>
          </Card>

          {/* Selected Students (Lime Highlight Accent Card) */}
          <Card className='p-4 border-lime-300 bg-lime-200/70 text-slate-950 shadow-xs'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-xs font-semibold text-slate-800 uppercase tracking-wider'>
                  Selected Students
                </p>
                <h3 className='text-2xl font-extrabold text-slate-950 mt-1'>
                  +{stats.selectedCount}
                </h3>
              </div>
              <div className='w-9 h-9 rounded-lg bg-lime-300 border border-lime-400 flex items-center justify-center text-slate-950'>
                <CheckCircle2 className='w-4.5 h-4.5' />
              </div>
            </div>
            <p className='text-[11px] text-slate-800 font-medium mt-2'>Final selection list</p>
          </Card>

          {/* Shortlisted Count */}
          <Card className='p-4 border-slate-200 bg-white text-slate-950 shadow-xs'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-xs font-semibold text-slate-500 uppercase tracking-wider'>
                  Shortlisted
                </p>
                <h3 className='text-2xl font-extrabold text-slate-900 mt-1'>
                  {stats.shortlistedCount}
                </h3>
              </div>
              <div className='w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900'>
                <Award className='w-4.5 h-4.5' />
              </div>
            </div>
            <p className='text-[11px] text-slate-500 mt-2'>Pending final review</p>
          </Card>

          {/* Web Developers Count */}
          <Card className='p-4 border-slate-200 bg-white text-slate-950 shadow-xs'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-xs font-semibold text-slate-500 uppercase tracking-wider'>
                  Web Developers
                </p>
                <h3 className='text-2xl font-extrabold text-slate-900 mt-1'>
                  {stats.webDevCount}
                </h3>
              </div>
              <div className='w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900'>
                <Code className='w-4.5 h-4.5' />
              </div>
            </div>
            <p className='text-[11px] text-slate-500 mt-2'>Web track</p>
          </Card>

          {/* UI/UX Designers Count */}
          <Card className='p-4 border-slate-200 bg-white text-slate-950 shadow-xs'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-xs font-semibold text-slate-500 uppercase tracking-wider'>
                  UI/UX Designers
                </p>
                <h3 className='text-2xl font-extrabold text-slate-900 mt-1'>
                  {stats.uiuxCount}
                </h3>
              </div>
              <div className='w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900'>
                <Palette className='w-4.5 h-4.5' />
              </div>
            </div>
            <p className='text-[11px] text-slate-500 mt-2'>Design track</p>
          </Card>
        </div>

        {/* Filter & Controls Toolbar */}
        <div className='p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3'>
          {/* Search Box */}
          <div className='relative flex-1 max-w-md'>
            <Search className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400' />
            <Input
              type='text'
              placeholder='Search by student name, email, year, section...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-9 bg-white border-slate-200 text-xs'
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900'
              >
                <X className='w-3.5 h-3.5' />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className='flex items-center gap-2 flex-wrap text-xs'>
            {/* Status Filter */}
            <div className='w-full sm:w-auto min-w-[140px]'>
              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as 'All' | SelectionStatus)}
              >
                <SelectTrigger className='h-9 bg-slate-50 border-slate-200'>
                  <div className='flex items-center gap-1.5 truncate'>
                    <Filter className='w-3.5 h-3.5 text-slate-500 shrink-0' />
                    <span className='text-slate-500 font-normal'>Status:</span>
                    <SelectValue placeholder='Status' />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='All'>All Statuses</SelectItem>
                  <SelectItem value='Selected'>Selected Only</SelectItem>
                  <SelectItem value='Shortlisted'>Shortlisted</SelectItem>
                  <SelectItem value='Registered'>Registered</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Role Filter */}
            <div className='w-full sm:w-auto min-w-[150px]'>
              <Select
                value={roleFilter}
                onValueChange={(value) => setRoleFilter(value as 'All' | RoleType)}
              >
                <SelectTrigger className='h-9 bg-slate-50 border-slate-200'>
                  <div className='flex items-center gap-1.5 truncate'>
                    <span className='text-slate-500 font-normal'>Role:</span>
                    <SelectValue placeholder='Role' />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='All'>All Roles</SelectItem>
                  <SelectItem value='UI/UX Designer'>UI/UX Designer</SelectItem>
                  <SelectItem value='Web Developer'>Web Developer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Year Filter */}
            <div className='w-full sm:w-auto min-w-[130px]'>
              <Select
                value={yearFilter}
                onValueChange={(value) => setYearFilter(value as 'All' | YearType)}
              >
                <SelectTrigger className='h-9 bg-slate-50 border-slate-200'>
                  <div className='flex items-center gap-1.5 truncate'>
                    <span className='text-slate-500 font-normal'>Year:</span>
                    <SelectValue placeholder='Year' />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='All'>All Years</SelectItem>
                  <SelectItem value='1st Year'>1st Year</SelectItem>
                  <SelectItem value='2nd Year'>2nd Year</SelectItem>
                  <SelectItem value='3rd Year'>3rd Year</SelectItem>
                  <SelectItem value='4th Year'>4th Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* View Mode Toggle */}
            <div className='flex items-center rounded-md bg-slate-100 p-1 border border-slate-200 ml-auto md:ml-0'>
              <button
                onClick={() => setViewMode('list')}
                title='List View'
                className={`p-1.5 rounded-xs transition-colors ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <LayoutList className='w-4 h-4' />
              </button>
              <button
                onClick={() => setViewMode('table')}
                title='Table View'
                className={`p-1.5 rounded-xs transition-colors ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <TableIcon className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>

        {/* Roster Main Content Area */}
        <div className='space-y-3'>
          <div className='flex items-center justify-between px-1'>
            <span className='text-xs font-semibold text-slate-500 uppercase tracking-wider'>
              Showing {filteredStudents.length} of {students.length} Student Records
            </span>
            {isAdmin && (
              <button
                onClick={handleResetDefaults}
                className='text-xs text-slate-400 hover:text-slate-900 flex items-center gap-1 transition-colors'
              >
                <RotateCcw className='w-3 h-3' />
                Reset Sample Data
              </button>
            )}
          </div>

          {/* VIEW MODE 1: Adapted ListUsers Component */}
          {viewMode === 'list' && (
            <Card className='p-4 sm:p-6 bg-white border-slate-200 shadow-2xs'>
              <ListUsers
                students={filteredStudents}
                isAdmin={isAdmin}
                onDeleteStudent={handleDeleteStudent}
                onToggleStatus={handleToggleSelectionStatus}
              />
            </Card>
          )}

          {/* VIEW MODE 2: Detailed Table View */}
          {viewMode === 'table' && (
            <div className='rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs'>
              <div className='overflow-x-auto'>
                <table className='w-full text-left text-xs text-slate-800'>
                  <thead className='bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200'>
                    <tr>
                      <th className='py-3 px-4'>Student Name</th>
                      <th className='py-3 px-4'>Role / Position</th>
                      <th className='py-3 px-4'>Year</th>
                      <th className='py-3 px-4'>Section</th>
                      <th className='py-3 px-4'>Selection Status</th>
                      <th className='py-3 px-4'>Email</th>
                      {isAdmin && <th className='py-3 px-4 text-right'>Action</th>}
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-slate-100'>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className='py-8 text-center text-slate-400 italic'>
                          No matching student records found.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => (
                        <tr key={student.id} className='hover:bg-slate-50/80 transition-colors'>
                          <td className='py-3 px-4 font-semibold text-slate-900 flex items-center gap-3 min-w-[180px]'>
                            <Avatar className='h-8 w-8 ring-1 ring-slate-200 shrink-0'>
                              <AvatarImage src={student.avatar} alt={student.name} />
                              <AvatarFallback className='text-[10px] bg-slate-100 text-slate-800 font-bold'>
                                {student.initials}
                              </AvatarFallback>
                            </Avatar>
                            <span className='truncate' title={student.name}>{student.name}</span>
                          </td>
                          <td className='py-3 px-4'>
                            <Badge
                              variant={student.role === 'UI/UX Designer' ? 'secondary' : 'default'}
                              className='font-medium'
                            >
                              {student.role}
                            </Badge>
                          </td>
                          <td className='py-3 px-4 font-medium text-slate-700'>{student.year}</td>
                          <td className='py-3 px-4 font-medium text-slate-700'>{student.section}</td>
                          <td className='py-3 px-4'>
                            <button
                              type='button'
                              disabled={!isAdmin}
                              onClick={() => handleToggleSelectionStatus(student.id, student.status || 'Registered')}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                                student.status === 'Selected'
                                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                  : student.status === 'Shortlisted'
                                  ? 'bg-blue-100 text-blue-900 border-blue-300'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              } ${isAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                            >
                              {student.status || 'Registered'}
                            </button>
                          </td>
                          <td className='py-3 px-4 font-mono text-slate-500 max-w-[200px] truncate' title={student.email}>
                            {student.email || '-'}
                          </td>
                          {isAdmin && (
                            <td className='py-3 px-4 text-right'>
                              <Button
                                variant='ghost'
                                size='sm'
                                onClick={() => handleDeleteStudent(student.id)}
                                className='text-slate-400 hover:text-rose-600 hover:bg-rose-50 h-7 text-xs'
                              >
                                Remove
                              </Button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Excel Uploader Modal (Admin only) */}
      {isAdmin && (
        <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
          <DialogHeader>
            <DialogTitle>Import Student Records from Excel</DialogTitle>
            <DialogDescription>
              Select an Excel (`.xlsx`, `.xls`) or CSV (`.csv`) spreadsheet to add student data.
            </DialogDescription>
          </DialogHeader>
          <ExcelUploader
            onImportStudents={handleImportStudents}
            onClose={() => setShowUploadModal(false)}
          />
        </Dialog>
      )}

      {/* Add Student Modal (Admin only) */}
      {isAdmin && (
        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogHeader>
            <DialogTitle>Add New Student Record</DialogTitle>
            <DialogDescription>
              Fill in student details below to add to the buildX roster.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddStudentSubmit} className='space-y-4 pt-1'>
            <div className='space-y-1'>
              <label className='text-xs font-semibold text-slate-700'>Full Name *</label>
              <Input
                required
                placeholder='e.g. Alex Morgan'
                value={newStudent.name}
                onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
              />
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1'>
                <label className='text-xs font-semibold text-slate-700'>Position / Role *</label>
                <Select
                  value={newStudent.role}
                  onValueChange={(val) => setNewStudent({ ...newStudent, role: val as RoleType })}
                >
                  <SelectTrigger className='h-9 bg-white border-slate-200'>
                    <SelectValue placeholder='Select Role' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='UI/UX Designer'>UI/UX Designer</SelectItem>
                    <SelectItem value='Web Developer'>Web Developer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-1'>
                <label className='text-xs font-semibold text-slate-700'>Selection Status *</label>
                <Select
                  value={newStudent.status}
                  onValueChange={(val) => setNewStudent({ ...newStudent, status: val as SelectionStatus })}
                >
                  <SelectTrigger className='h-9 bg-white border-slate-200'>
                    <SelectValue placeholder='Select Status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='Registered'>Registered</SelectItem>
                    <SelectItem value='Shortlisted'>Shortlisted</SelectItem>
                    <SelectItem value='Selected'>Selected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1'>
                <label className='text-xs font-semibold text-slate-700'>Year *</label>
                <Select
                  value={newStudent.year}
                  onValueChange={(val) => setNewStudent({ ...newStudent, year: val as YearType })}
                >
                  <SelectTrigger className='h-9 bg-white border-slate-200'>
                    <SelectValue placeholder='Select Year' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='1st Year'>1st Year</SelectItem>
                    <SelectItem value='2nd Year'>2nd Year</SelectItem>
                    <SelectItem value='3rd Year'>3rd Year</SelectItem>
                    <SelectItem value='4th Year'>4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-1'>
                <label className='text-xs font-semibold text-slate-700'>Section *</label>
                <Select
                  value={newStudent.section}
                  onValueChange={(val) => setNewStudent({ ...newStudent, section: val as SectionType })}
                >
                  <SelectTrigger className='h-9 bg-white border-slate-200'>
                    <SelectValue placeholder='Select Section' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='Section A'>Section A</SelectItem>
                    <SelectItem value='Section B'>Section B</SelectItem>
                    <SelectItem value='Section C'>Section C</SelectItem>
                    <SelectItem value='Section D'>Section D</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='space-y-1'>
              <label className='text-xs font-semibold text-slate-700'>Email Address</label>
              <Input
                type='email'
                placeholder='alex@buildx.edu'
                value={newStudent.email}
                onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type='button' variant='ghost' onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type='submit' className='gap-1.5'>
                <Plus className='w-4 h-4' />
                Save Record
              </Button>
            </DialogFooter>
          </form>
        </Dialog>
      )}
    </div>
  )
}
