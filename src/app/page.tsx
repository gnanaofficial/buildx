'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Dynamic3DCanvas from '@/components/three/Construction3DCanvas'
import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import {
  Hammer,
  Code2,
  Palette,
  Bell,
  CheckCircle2,
  ShieldCheck,
  Flame,
  Rocket
} from 'lucide-react'

export default function Home() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [studentCount, setStudentCount] = useState(8)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('buildx_students')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setStudentCount(parsed.length)
      }
    } catch (e) {
      console.error(e)
    }
  }, [])

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setTimeout(() => {
      setEmail('')
    }, 2000)
  }

  return (
    <div className='min-h-screen bg-slate-50/50 text-slate-900 bg-grid-pattern-light relative flex flex-col'>
      {/* Global Header Navigation */}
      <Navbar studentCount={studentCount} />

      {/* Main Hero Container */}
      <main className='flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-10 z-10 w-full'>
        {/* Top Banner Tagline */}
        <div className='flex items-center justify-center'>
          <div className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs text-xs font-semibold text-slate-800'>
            <Flame className='w-4 h-4 text-slate-900' />
            <span>Pardon the Dust! We're Cooking Something Big</span>
            <span className='w-1.5 h-1.5 rounded-full bg-slate-400'></span>
            <span className='text-slate-500 font-normal hidden sm:inline'>buildX Builders Portal</span>
          </div>
        </div>

        {/* Hero Section Split: Pixar-inspired Left Content & 3D Right Animation */}
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center'>
          {/* Left Pixar-Style Under Construction Banner */}
          <div className='lg:col-span-6 space-y-6 text-center lg:text-left'>
            <div className='inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-xs font-mono uppercase tracking-wider font-semibold'>
              <Hammer className='w-3.5 h-3.5 text-slate-900' />
              SITE UNDER CONSTRUCTION
            </div>

            <h1 className='text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]'>
              Awww... Don't Cry! <br />
              <span className='text-slate-900 underline decoration-slate-300 decoration-wavy decoration-2'>
                We're Cooking Something
              </span>{' '}
              with buildX Builders.
            </h1>

            <p className='text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal'>
              The official portal for buildX Builders is currently under active construction. Our team of UI/UX Designers and Web Developers is crafting an interactive ecosystem for students and builders.
            </p>

            {/* Newsletter Notify Form */}
            <div className='pt-2 space-y-2.5'>
              <span className='text-xs font-semibold text-slate-600 flex items-center justify-center lg:justify-start gap-1.5'>
                <Bell className='w-3.5 h-3.5 text-slate-800' />
                Get notified when buildX Builders launches:
              </span>
              <form onSubmit={handleSubscribe} className='flex flex-col sm:flex-row gap-2 max-w-md mx-auto lg:mx-0'>
                <Input
                  type='email'
                  placeholder='Enter your email address...'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className='bg-white border-slate-200 text-sm'
                />
                <Button type='submit' className='shrink-0 gap-1.5'>
                  {subscribed ? (
                    <>
                      <CheckCircle2 className='w-4 h-4 text-emerald-400' />
                      Subscribed!
                    </>
                  ) : (
                    <>
                      Notify Me
                      <Rocket className='w-4 h-4' />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>

          {/* Right Column: Interactive 3D Canvas */}
          <div className='lg:col-span-6 h-[400px] sm:h-[480px] w-full relative'>
            <Dynamic3DCanvas />
          </div>
        </div>

        {/* Feature Cards Section */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 pt-4'>
          <Card className='p-6 hover:border-slate-300 transition-all space-y-2.5 bg-white border-slate-200 shadow-2xs'>
            <div className='w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900'>
              <Palette className='w-4.5 h-4.5' />
            </div>
            <h3 className='text-base font-semibold text-slate-900'>UI/UX Design Track</h3>
            <p className='text-xs text-slate-500 leading-relaxed'>
              Structured design track focusing on design tokens, visual hierarchies, responsive layout architecture, and user experience systems.
            </p>
          </Card>

          <Card className='p-6 hover:border-slate-300 transition-all space-y-2.5 bg-white border-slate-200 shadow-2xs'>
            <div className='w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900'>
              <Code2 className='w-4.5 h-4.5' />
            </div>
            <h3 className='text-base font-semibold text-slate-900'>Web Development Track</h3>
            <p className='text-xs text-slate-500 leading-relaxed'>
              Full-stack Web engineering track focusing on modern component logic, state management, interactive canvas rendering, and API routing.
            </p>
          </Card>

          <Card className='p-6 hover:border-slate-300 transition-all space-y-2.5 bg-white border-slate-200 shadow-2xs'>
            <div className='w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900'>
              <ShieldCheck className='w-4.5 h-4.5' />
            </div>
            <h3 className='text-base font-semibold text-slate-900'>Testing & Security Engineering</h3>
            <p className='text-xs text-slate-500 leading-relaxed'>
              Comprehensive testing pipelines, automated unit & integration validation, secure coding standards, and rigorous quality assurance.
            </p>
          </Card>
        </div>
      </main>

      {/* Footer with buildX Logo */}
      <footer className='border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 mt-auto'>
        <div className='max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4'>
          <div className='flex items-center gap-3'>
            <Image
              src='/buildx-logo.svg'
              alt='buildX Builders'
              width={100}
              height={26}
              className='h-6 w-auto object-contain'
            />
            <span className='text-slate-300'>|</span>
            <span>Site Under Construction</span>
          </div>
          <p>© 2026 buildX Builders Ecosystem. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
