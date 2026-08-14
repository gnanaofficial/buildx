'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { Users, Layers, ShieldCheck, LogOut, Lock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { checkAdminSession, setAdminSession } from '@/lib/auth'

interface NavbarProps {
  studentCount?: number
}

export function Navbar({ studentCount = 0 }: NavbarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    setIsAdmin(checkAdminSession())
  }, [pathname])

  const handleLogout = () => {
    setAdminSession(false)
    setIsAdmin(false)
    router.refresh()
  }

  return (
    <header className='sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md shadow-xs'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between'>
        {/* Brand Logo — uses the real bb.2.svg */}
        <Link href='/' className='flex items-center gap-2.5 group cursor-pointer'>
          <div className='h-9 flex items-center justify-center group-hover:opacity-85 transition-opacity'>
            <Image
              src='/buildx-logo.svg'
              alt='buildX Builders logo'
              width={120}
              height={32}
              priority
              className='h-8 w-auto object-contain'
            />
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className='flex items-center gap-1 sm:gap-2'>
          <Link
            href='/'
            className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
              pathname === '/'
                ? 'bg-slate-100 text-slate-900 font-semibold border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Layers className='w-4 h-4' />
            <span>Home</span>
          </Link>

          <Link
            href='/registered-students'
            className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
              pathname === '/registered-students'
                ? 'bg-slate-100 text-slate-900 font-semibold border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Users className='w-4 h-4 text-slate-900' />
            <span>Students Roster</span>
            {studentCount > 0 && (
              <Badge variant='secondary' className='ml-1 px-1.5 py-0.2 text-[10px] font-bold'>
                {studentCount}
              </Badge>
            )}
          </Link>

          {/* Admin Authentication Action Link */}
          {isAdmin ? (
            <button
              onClick={handleLogout}
              className='px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors flex items-center gap-1.5'
              title='Logged in as Admin (Click to logout)'
            >
              <ShieldCheck className='w-4 h-4 text-emerald-600' />
              <span className='hidden sm:inline'>Admin Active</span>
              <LogOut className='w-3.5 h-3.5 text-slate-500' />
            </button>
          ) : (
            <Link
              href='/admin/login'
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                pathname === '/admin/login'
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Lock className='w-3.5 h-3.5' />
              <span>Admin Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
