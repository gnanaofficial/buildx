'use client'

import React, { useState, useRef } from 'react'
import * as XLSX from 'xlsx'
import confetti from 'canvas-confetti'
import { Student, RoleType, YearType, SectionType } from '@/types/student'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { UploadCloud, FileSpreadsheet, Download, CheckCircle2, AlertTriangle } from 'lucide-react'

interface ExcelUploaderProps {
  onImportStudents: (newStudents: Student[]) => void
  onClose?: () => void
}

export function ExcelUploader({ onImportStudents, onClose }: ExcelUploaderProps) {
  const [parsedData, setParsedData] = useState<Student[]>([])
  const [fileName, setFileName] = useState<string>('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const normalizeRole = (val: any): RoleType => {
    const str = String(val || '').trim().toLowerCase()
    if (str.includes('ui') || str.includes('ux') || str.includes('design')) {
      return 'UI/UX Designer'
    }
    return 'Web Developer'
  }

  const normalizeYear = (val: any): YearType => {
    const str = String(val || '').trim().toLowerCase()
    if (str.includes('1') || str.includes('first')) return '1st Year'
    if (str.includes('2') || str.includes('second')) return '2nd Year'
    if (str.includes('4') || str.includes('fourth')) return '4th Year'
    return '3rd Year'
  }

  const normalizeSection = (val: any): SectionType => {
    const str = String(val || '').trim().toUpperCase()
    if (str.includes('B')) return 'Section B'
    if (str.includes('C')) return 'Section C'
    if (str.includes('D')) return 'Section D'
    return 'Section A'
  }

  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.slice(0, 2).toUpperCase() || 'ST'
  }

  const handleFileUpload = (file: File) => {
    if (!file) return

    setFileName(file.name)
    setErrorMsg(null)
    setIsProcessing(true)

    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result
        const workbook = XLSX.read(buffer, { type: 'binary' })
        const firstSheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[firstSheetName]
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' })

        if (!rawJson || rawJson.length === 0) {
          setErrorMsg('The uploaded file appears to be empty or missing columns.')
          setIsProcessing(false)
          return
        }

        const formattedStudents: Student[] = rawJson
          .map((row, index) => {
            const keys = Object.keys(row)
            const nameKey = keys.find(k => /name/i.test(k)) || keys[0]
            const roleKey = keys.find(k => /role|position|designation|title/i.test(k))
            const yearKey = keys.find(k => /year|grade|class/i.test(k))
            const sectionKey = keys.find(k => /section|sec/i.test(k))
            const emailKey = keys.find(k => /email/i.test(k))

            const rawName = String(row[nameKey] || '').trim()
            if (!rawName) return null

            const name = rawName
            const role = normalizeRole(row[roleKey || ''])
            const year = normalizeYear(row[yearKey || ''])
            const section = normalizeSection(row[sectionKey || ''])
            const email = emailKey && row[emailKey] ? String(row[emailKey]).trim() : `${name.toLowerCase().replace(/\s+/g, '.')}@buildx.edu`
            const avatarId = (index % 9) + 1
            const avatar = `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${avatarId}.png`

            return {
              id: `imported-${Date.now()}-${index}`,
              name,
              role,
              year,
              section,
              avatar,
              initials: getInitials(name),
              email,
              registrationDate: new Date().toISOString().split('T')[0]
            }
          })
          .filter(Boolean) as Student[]

        if (formattedStudents.length === 0) {
          setErrorMsg('Could not find any valid student rows with names in the sheet.')
        } else {
          setParsedData(formattedStudents)
        }
      } catch (err: any) {
        console.error(err)
        setErrorMsg('Failed to parse Excel file. Please ensure it is a valid .xlsx or .csv document.')
      } finally {
        setIsProcessing(false)
      }
    }

    reader.onerror = () => {
      setErrorMsg('Error reading file from disk.')
      setIsProcessing(false)
    }

    reader.readAsBinaryString(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const handleConfirmImport = () => {
    if (parsedData.length === 0) return
    onImportStudents(parsedData)
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    })
    if (onClose) onClose()
  }

  const handleDownloadSample = () => {
    const sampleRows = [
      { Name: 'Alex Morgan', Role: 'Web Developer', Year: '3rd Year', Section: 'Section A', Email: 'alex.m@buildx.edu' },
      { Name: 'Jessica Taylor', Role: 'UI/UX Designer', Year: '2nd Year', Section: 'Section B', Email: 'jessica.t@buildx.edu' },
      { Name: 'David Miller', Role: 'Web Developer', Year: '4th Year', Section: 'Section C', Email: 'david.m@buildx.edu' },
      { Name: 'Elena Rostova', Role: 'UI/UX Designer', Year: '1st Year', Section: 'Section A', Email: 'elena.r@buildx.edu' }
    ]

    const worksheet = XLSX.utils.json_to_sheet(sampleRows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students')
    XLSX.writeFile(workbook, 'buildx_students_sample_template.xlsx')
  }

  return (
    <div className='space-y-4 text-slate-900'>
      {/* Top Header info */}
      <div className='flex items-center justify-between gap-4'>
        <div>
          <h3 className='text-sm font-semibold text-slate-900 flex items-center gap-2'>
            <FileSpreadsheet className='w-4 h-4 text-slate-900' />
            Import Students from Excel / CSV Sheet
          </h3>
          <p className='text-xs text-slate-500 mt-0.5'>
            Upload `.xlsx`, `.xls`, or `.csv` spreadsheet. Auto-matches Name, Role, Year, and Section.
          </p>
        </div>
        <Button variant='outline' size='sm' onClick={handleDownloadSample} className='gap-1.5 text-xs shrink-0'>
          <Download className='w-3.5 h-3.5 text-slate-700' />
          Download Sample
        </Button>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className='border-2 border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/60 hover:bg-slate-100/60 rounded-xl p-6 text-center cursor-pointer transition-colors flex flex-col items-center justify-center space-y-2 group'
      >
        <input
          ref={fileInputRef}
          type='file'
          accept='.xlsx, .xls, .csv'
          className='hidden'
          onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
        />
        <div className='w-12 h-12 rounded-full bg-white group-hover:bg-slate-100 flex items-center justify-center text-slate-600 group-hover:text-slate-900 transition-colors border border-slate-200 shadow-xs'>
          <UploadCloud className='w-6 h-6' />
        </div>
        <div>
          <p className='text-xs font-medium text-slate-800 group-hover:text-slate-950'>
            Click to browse or drag & drop your Excel sheet here
          </p>
          <p className='text-[11px] text-slate-400 mt-0.5'>
            Supports Excel spreadsheets (.xlsx, .xls) and CSV (.csv)
          </p>
        </div>
      </div>

      {/* Error display */}
      {errorMsg && (
        <div className='flex items-center gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs'>
          <AlertTriangle className='w-4 h-4 shrink-0 text-rose-500' />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Parsed Data Preview */}
      {parsedData.length > 0 && (
        <div className='space-y-2.5 animate-in fade-in-0 duration-200'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <CheckCircle2 className='w-4 h-4 text-emerald-600' />
              <span className='text-xs font-semibold text-emerald-700'>
                Parsed {parsedData.length} records from "{fileName}"
              </span>
            </div>
            <Badge variant='secondary'>{parsedData.length} Students</Badge>
          </div>

          <div className='max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2 space-y-1.5 text-xs'>
            {parsedData.slice(0, 5).map((student, i) => (
              <div key={i} className='flex items-center justify-between text-xs p-2 rounded-md bg-slate-50 border border-slate-100'>
                <div className='flex items-center gap-2'>
                  <span className='font-medium text-slate-900'>{student.name}</span>
                  <span className='text-slate-400'>({student.email})</span>
                </div>
                <div className='flex items-center gap-2'>
                  <Badge variant={student.role === 'UI/UX Designer' ? 'secondary' : 'default'}>
                    {student.role}
                  </Badge>
                  <span className='text-slate-500 font-mono text-[11px]'>{student.year} - {student.section}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className='flex items-center justify-end gap-2 pt-2 border-t border-slate-100'>
        {onClose && (
          <Button variant='ghost' size='sm' onClick={onClose}>
            Cancel
          </Button>
        )}
        <Button
          onClick={handleConfirmImport}
          disabled={parsedData.length === 0 || isProcessing}
          size='sm'
          className='gap-2'
        >
          <CheckCircle2 className='w-4 h-4' />
          Import {parsedData.length > 0 ? `${parsedData.length} Students` : 'Data'}
        </Button>
      </div>
    </div>
  )
}
