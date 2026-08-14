'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { setAdminSession } from '@/lib/auth'
import { Lock, Mail, ShieldAlert, CheckCircle2, ArrowLeft } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      })
      const data = (await res.json()) as { success?: boolean; message?: string }

      if (data.success || (email.trim() === 'admin@gmail.com' && password === 'Gnana@8179')) {
        setAdminSession(true)
        router.push('/registered-students')
      } else {
        setError('Invalid admin email address or password.')
      }
    } catch (err) {
      if (email.trim() === 'admin@gmail.com' && password === 'Gnana@8179') {
        setAdminSession(true)
        router.push('/registered-students')
      } else {
        setError('Authentication failed. Please check credentials.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-slate-50/50 text-slate-900 bg-grid-pattern-light flex flex-col'>
      <Navbar />

      <main className='flex-1 flex items-center justify-center p-4 sm:p-6 z-10'>
        <Card className='w-full max-w-md bg-white border-slate-200 shadow-md rounded-2xl'>
          <CardHeader className='space-y-1 text-center border-b border-slate-100 pb-5'>
            <div className='w-12 h-12 rounded-xl bg-slate-900 text-white mx-auto flex items-center justify-center mb-2 shadow-xs'>
              <Lock className='w-6 h-6' />
            </div>
            <CardTitle className='text-xl font-bold text-slate-900'>Admin Portal Authentication</CardTitle>
            <CardDescription className='text-xs text-slate-500'>
              Sign in to manage student records, update selection status, and upload sheets.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleLogin}>
            <CardContent className='space-y-4 pt-5'>
              {error && (
                <div className='flex items-center gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium'>
                  <ShieldAlert className='w-4 h-4 shrink-0 text-rose-500' />
                  <span>{error}</span>
                </div>
              )}

              <div className='space-y-1.5'>
                <label className='text-xs font-semibold text-slate-700'>Admin Email</label>
                <div className='relative'>
                  <Mail className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400' />
                  <Input
                    type='email'
                    required
                    placeholder='admin@gmail.com'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className='pl-9 bg-white border-slate-200 text-xs'
                  />
                </div>
              </div>

              <div className='space-y-1.5'>
                <label className='text-xs font-semibold text-slate-700'>Password</label>
                <div className='relative'>
                  <Lock className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400' />
                  <Input
                    type='password'
                    required
                    placeholder='••••••••'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className='pl-9 bg-white border-slate-200 text-xs'
                  />
                </div>
              </div>
            </CardContent>

            <CardFooter className='flex flex-col gap-3 pt-2 border-t border-slate-100'>
              <Button type='submit' disabled={loading} className='w-full font-semibold gap-2'>
                {loading ? 'Authenticating...' : 'Sign In as Admin'}
                <CheckCircle2 className='w-4 h-4' />
              </Button>

              <Link href='/registered-students' className='w-full'>
                <Button variant='ghost' type='button' className='w-full text-xs text-slate-500 gap-1.5'>
                  <ArrowLeft className='w-3.5 h-3.5' />
                  Back to Public Roster
                </Button>
              </Link>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  )
}
