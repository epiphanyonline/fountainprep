import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { bookingInstant } from '@/app/lib/timezone'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const ATTENDANCE = new Set([
  'present', 'late', 'absent', 'technical_issue',
  'parent_cancelled', 'tutor_cancelled',
])
const EARLY_START_MS = 60 * 60 * 1000
const LATE_START_MS = 4 * 60 * 60 * 1000

type Action = 'start' | 'end'
type Body = {
  bookingId?: string
  action?: Action
  attendanceStatus?: string
}
type Booking = {
  id: string
  tutor_id: string | null
  lesson_date: string | null
  lesson_time: string | null
  timezone: string | null
  lesson_starts_at: string | null
  status: string
  payment_status: string
  classroom_status: string | null
  classroom_started_at: string | null
}

function respondError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status })
}

export async function POST(request: Request) {
  if (!URL || !SERVICE_KEY) return respondError('Lesson service is not configured.', 503)

  try {
    const authorization = request.headers.get('authorization')
    if (!authorization?.startsWith('Bearer ')) {
      return respondError('Please sign in to your tutor account.', 401)
    }

    const body = await request.json() as Body
    if (!body || typeof body.bookingId !== 'string' || !UUID.test(body.bookingId) ||
        (body.action !== 'start' && body.action !== 'end') ||
        typeof body.attendanceStatus !== 'string' ||
        !ATTENDANCE.has(body.attendanceStatus)) {
      return respondError('Invalid lesson status request.', 400)
    }

    const db = createClient(URL, SERVICE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { data: authResult, error: authError } =
      await db.auth.getUser(authorization.slice(7))
    const user = authResult.user
    if (authError || !user) return respondError('Please sign in again.', 401)

    const { data: booking, error: bookingError } = await db.from('lesson_bookings')
      .select('id,tutor_id,lesson_date,lesson_time,timezone,lesson_starts_at,status,payment_status,classroom_status,classroom_started_at')
      .eq('id', body.bookingId).maybeSingle()
    if (bookingError) return respondError('Could not load this lesson.', 500)
    if (!booking) return respondError('Lesson not found.', 404)
    const lesson = booking as Booking

    // The service key is server-only: never trust user-supplied tutor IDs or roles.
    const { data: tutor, error: tutorError } = lesson.tutor_id
      ? await db.from('tutor_profiles').select('user_id').eq('id', lesson.tutor_id).maybeSingle()
      : { data: null, error: null }
    if (tutorError) return respondError('Could not verify the assigned tutor.', 500)

    const { data: profile, error: profileError } = await db.from('user_profiles')
      .select('role,is_active').eq('id', user.id).maybeSingle()
    if (profileError) return respondError('Could not verify lesson permissions.', 500)

    const assignedTutor = tutor?.user_id === user.id && profile?.role === 'TUTOR'
    const activeAdmin = profile?.role === 'ADMIN'
    if (profile?.is_active === false || (!assignedTutor && !activeAdmin)) {
      return respondError('Only the assigned tutor or an administrator can control this lesson.', 403)
    }

    const now = new Date()
    if (body.action === 'start') {
      if (lesson.status !== 'CONFIRMED' || lesson.payment_status !== 'PAID' ||
          lesson.classroom_status !== 'NOT_STARTED') {
        return respondError('Only a confirmed, paid, not-yet-started lesson may be started.', 409)
      }
      let scheduledStart: number
      try {
        scheduledStart = lesson.lesson_starts_at
          ? new Date(lesson.lesson_starts_at).getTime()
          : bookingInstant(lesson.lesson_date!, lesson.lesson_time!, lesson.timezone).getTime()
      } catch {
        return respondError('Lesson schedule needs administrator review.', 409)
      }
      if (!Number.isFinite(scheduledStart) ||
          now.getTime() < scheduledStart - EARLY_START_MS ||
          now.getTime() > scheduledStart + LATE_START_MS) {
        return respondError('Start the classroom within one hour before or four hours after the scheduled lesson time.', 409)
      }

      const { data: updated, error: updateError } = await db.from('lesson_bookings')
        .update({
          classroom_status: 'LIVE',
          classroom_started_at: now.toISOString(),
          attendance_status: body.attendanceStatus,
        })
        .eq('id', lesson.id)
        .eq('status', 'CONFIRMED')
        .eq('payment_status', 'PAID')
        .eq('classroom_status', 'NOT_STARTED')
        .select('id,classroom_status,classroom_started_at,attendance_status')
        .maybeSingle()
      if (updateError) return respondError('Could not activate the classroom.', 500)
      if (!updated) return respondError('Lesson status changed. Refresh to continue.', 409)
      return NextResponse.json({ ok: true, booking: updated })
    }

    if (lesson.classroom_status !== 'LIVE' || lesson.status !== 'CONFIRMED') {
      return respondError('Only an active, confirmed lesson can be ended.', 409)
    }
    const start = lesson.classroom_started_at
      ? new Date(lesson.classroom_started_at).getTime()
      : NaN
    if (!Number.isFinite(start)) {
      return respondError('Lesson start was not recorded. Contact an administrator.', 409)
    }
    const minutes = Math.max(1, Math.round((now.getTime() - start) / 60000))

    const { data: updated, error: updateError } = await db.from('lesson_bookings')
      .update({
        classroom_status: 'COMPLETED',
        classroom_ended_at: now.toISOString(),
        classroom_duration_minutes: minutes,
        attendance_status: body.attendanceStatus,
        status: 'COMPLETED',
      })
      .eq('id', lesson.id)
      .eq('classroom_status', 'LIVE')
      .eq('status', 'CONFIRMED')
      .select('id,classroom_status,classroom_ended_at,classroom_duration_minutes,attendance_status,status')
      .maybeSingle()
    if (updateError) return respondError('Could not end the lesson.', 500)
    if (!updated) return respondError('Lesson status changed. Refresh to continue.', 409)
    return NextResponse.json({ ok: true, booking: updated })
  } catch {
    return respondError('Could not change the lesson status. Please try again.', 500)
  }
}
