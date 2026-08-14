'use client'

import { Student, SelectionStatus } from '@/types/student'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, Edit3, Sparkles, Code, Palette, CheckCircle, Award } from 'lucide-react'

interface ListUsersProps {
  students: Student[]
  isAdmin?: boolean
  onDeleteStudent?: (id: string) => void
  onEditStudent?: (student: Student) => void
  onToggleStatus?: (id: string, currentStatus: SelectionStatus) => void
}

export const ListUsers = ({
  students,
  isAdmin = false,
  onDeleteStudent,
  onEditStudent,
  onToggleStatus
}: ListUsersProps) => {
  if (students.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center p-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50'>
        <div className='w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3 border border-slate-200'>
          <Sparkles className='w-6 h-6 text-slate-700' />
        </div>
        <h3 className='text-sm font-semibold text-slate-900'>No student records found</h3>
        <p className='text-xs text-slate-500 max-w-sm mt-1'>
          Try adjusting your search query or status filter.
        </p>
      </div>
    )
  }

  return (
    <div className='w-full space-y-2.5'>
      {students.map((item, idx) => {
        const isUIUX = item.role === 'UI/UX Designer'
        const status = item.status || 'Registered'

        return (
          <div key={item.id} className='space-y-2.5 group'>
            {/*
              Grid layout — fixed column widths prevent any column
              from jumping because of short/long email addresses.
              Columns: [avatar+name+email] [role] [year] [section] [status] [admin actions]
            */}
            <div
              className='grid items-center gap-3 p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200
                         hover:border-slate-300 hover:bg-slate-50/50 transition-all duration-150 shadow-2xs w-full'
              style={{
                gridTemplateColumns: isAdmin
                  ? 'minmax(0,1fr) 160px 90px 100px 120px 72px'
                  : 'minmax(0,1fr) 160px 90px 100px 120px',
              }}
            >
              {/* ── Col 1: Avatar + Name + Email ── */}
              <div className='flex items-center gap-3 min-w-0'>
                <Avatar className='ring-1 ring-slate-200 h-10 w-10 shrink-0'>
                  <AvatarImage src={item.avatar} alt={item.name} />
                  <AvatarFallback className='text-xs font-bold bg-slate-100 text-slate-800'>
                    {item.initials}
                  </AvatarFallback>
                </Avatar>
                <div className='min-w-0 flex-1'>
                  <h4 className='text-sm font-semibold text-slate-900 truncate' title={item.name}>
                    {item.name}
                  </h4>
                  {item.email ? (
                    <p
                      className='text-xs text-slate-500 font-mono mt-0.5 truncate'
                      title={item.email}
                    >
                      {item.email}
                    </p>
                  ) : (
                    <p className='text-xs text-slate-400 mt-0.5'>ID: {item.id}</p>
                  )}
                </div>
              </div>

              {/* ── Col 2: Role badge ── */}
              <div className='flex items-center'>
                <Badge
                  variant={isUIUX ? 'secondary' : 'default'}
                  className='px-2.5 py-1 text-xs font-medium gap-1.5 shadow-2xs whitespace-nowrap'
                >
                  {isUIUX ? (
                    <Palette className='w-3.5 h-3.5 text-slate-700' />
                  ) : (
                    <Code className='w-3.5 h-3.5 text-white' />
                  )}
                  {item.role}
                </Badge>
              </div>

              {/* ── Col 3: Year ── */}
              <div className='flex items-center'>
                <div className='px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap'>
                  <span className='w-1.5 h-1.5 rounded-full bg-slate-900 shrink-0' />
                  <span>{item.year}</span>
                </div>
              </div>

              {/* ── Col 4: Section ── */}
              <div className='flex items-center'>
                <div className='px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap'>
                  <span className='w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0' />
                  <span>{item.section}</span>
                </div>
              </div>

              {/* ── Col 5: Selection Status ── */}
              <div className='flex items-center'>
                <button
                  type='button'
                  disabled={!isAdmin || !onToggleStatus}
                  onClick={() => onToggleStatus && onToggleStatus(item.id, status)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all whitespace-nowrap ${
                    status === 'Selected'
                      ? 'bg-emerald-100 text-emerald-900 border-emerald-300 shadow-2xs'
                      : status === 'Shortlisted'
                      ? 'bg-blue-100 text-blue-900 border-blue-300'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  } ${isAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                  title={isAdmin ? 'Click to toggle selection status' : 'Selection Status'}
                >
                  {status === 'Selected' && <CheckCircle className='w-3.5 h-3.5 text-emerald-700' />}
                  {status === 'Shortlisted' && <Award className='w-3.5 h-3.5 text-blue-700' />}
                  <span>{status}</span>
                </button>
              </div>

              {/* ── Col 6 (admin only): Action buttons ── */}
              {isAdmin && (
                <div className='flex items-center gap-1.5 justify-end'>
                  {onEditStudent && (
                    <Button
                      variant='ghost'
                      size='icon'
                      onClick={() => onEditStudent(item)}
                      title='Edit student'
                      className='h-8 w-8 text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                    >
                      <Edit3 className='w-3.5 h-3.5' />
                    </Button>
                  )}
                  {onDeleteStudent && (
                    <Button
                      variant='ghost'
                      size='icon'
                      onClick={() => onDeleteStudent(item.id)}
                      title='Remove record'
                      className='h-8 w-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                    >
                      <Trash2 className='w-3.5 h-3.5' />
                    </Button>
                  )}
                </div>
              )}
            </div>

            {idx < students.length - 1 && <Separator className='bg-slate-100' />}
          </div>
        )
      })}
    </div>
  )
}

export default ListUsers
