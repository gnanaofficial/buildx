import { NextResponse } from 'next/server'
import { INITIAL_STUDENTS } from '@/lib/initial-students'

export async function GET() {
  return NextResponse.json({
    success: true,
    total: INITIAL_STUDENTS.length,
    students: INITIAL_STUDENTS
  })
}

export async function POST(request: Request) {
  try {
    const student = await request.json()
    return NextResponse.json({
      success: true,
      message: 'Student record registered successfully',
      student
    })
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Invalid payload' }, { status: 400 })
  }
}
