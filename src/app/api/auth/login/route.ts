import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string }
    const { email, password } = body

    if (email === 'admin@gmail.com' && password === 'Gnana@8179') {
      return NextResponse.json({
        success: true,
        message: 'Admin authenticated successfully',
        user: { email: 'admin@gmail.com', role: 'admin' }
      })
    }

    return NextResponse.json(
      { success: false, message: 'Invalid admin email or password' },
      { status: 401 }
    )
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
