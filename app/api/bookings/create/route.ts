import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { stripe } from '../../../lib/stripe'
import { isLiveSubject } from '../../../config/liveSubjects'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL')
if (!serviceRoleKey) throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY')

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

type BookingFrequency = 'WEEKLY_SAME_TIME' | 'TWO_DAYS_WEEKLY'

type BookingProduct =
  | 'LIVE'
  | 'PREMIUM'

type RequestBody = {
  studentId?: string
  subjectId?: string
  programId?: string | null
  planId?: string
  frequency?: BookingFrequency
  productType?: BookingProduct
  selectedSlotIds?: string[]
}

type SlotRow = {
  id: string
  tutor_id: string
  subject_id: string | null
  learning_level_id: string | null
  weekly_availability_id: string | null
  slot_date: string
  start_time: string
  end_time: string
  starts_at: string
  ends_at: string
  timezone: string
  is_available: boolean
  is_booked: boolean
}

type ExistingBooking = {
  id: string
  parent_id: string | null
  tutor_id: string | null
  lesson_date: string | null
  lesson_time: string | null
  availability_slot_id: string | null
  status: string
  payment_status: string
}

const plans = {
  monthly: { weeks: 4, pricePerLesson: 10 },
  three_month: { weeks: 12, pricePerLesson: 9 },
} as const

const premiumBundleTotals = {
  monthly: {
    WEEKLY_SAME_TIME: 49.99,
    TWO_DAYS_WEEKLY: 89.99,
  },

  three_month: {
    WEEKLY_SAME_TIME: 134.99,
    TWO_DAYS_WEEKLY: 239.99,
  },
} as const

class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
  }
}

export async function POST(req: Request) {
  try {
    const user = await authenticateRequest(req)
    if (!user) throw new RequestError('You must be logged in to create a booking.', 401)

    const body = (await req.json()) as RequestBody
    const studentId = body.studentId?.trim()
    const subjectId = body.subjectId?.trim()
    const planId = body.planId === 'three_month' ? 'three_month' : 'monthly'
    const frequency: BookingFrequency =
      body.frequency === 'TWO_DAYS_WEEKLY'
        ? 'TWO_DAYS_WEEKLY'
        : 'WEEKLY_SAME_TIME'
        const productType: BookingProduct =
  body.productType === 'PREMIUM'
    ? 'PREMIUM'
    : 'LIVE'
    const selectedSlotIds = Array.from(
      new Set((body.selectedSlotIds ?? []).map((value) => value.trim()).filter(Boolean))
    )

    if (!studentId || !subjectId) {
      throw new RequestError('The child or subject is missing. Please start again.', 400)
    }

    const requiredSlotCount = frequency === 'TWO_DAYS_WEEKLY' ? 2 : 1
    if (selectedSlotIds.length !== requiredSlotCount) {
      throw new RequestError(
        requiredSlotCount === 2
          ? 'Please choose two different weekly lesson times.'
          : 'Please choose one weekly lesson time.',
        400
      )
    }

    const { data: parentProfile, error: parentError } = await supabaseAdmin
      .from('parent_profiles')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (parentError) throw parentError
    if (!parentProfile) throw new RequestError('Parent profile not found.', 403)

    const { data: student, error: studentError } = await supabaseAdmin
      .from('student_profiles')
      .select('id, learning_level_id')
      .eq('id', studentId)
      .eq('parent_id', parentProfile.id)
      .maybeSingle()

    if (studentError) throw studentError
    if (!student) throw new RequestError('This child does not belong to your account.', 403)

    const { data: subject, error: subjectError } = await supabaseAdmin
      .from('subjects')
      .select('id, name, category')
      .eq('id', subjectId)
      .eq('is_active', true)
      .maybeSingle()

    if (subjectError) throw subjectError
    if (!subject || !isLiveSubject(subject.name)) throw new RequestError('The selected subject is not currently offered for new live lessons.', 400)

    const { data: slotRows, error: slotError } = await supabaseAdmin
      .from('tutor_availability_slots')
      .select(
        'id, tutor_id, subject_id, learning_level_id, weekly_availability_id, slot_date, start_time, end_time, starts_at, ends_at, timezone, is_available, is_booked'
      )
      .in('id', selectedSlotIds)

    if (slotError) throw slotError

    const seedSlots = (slotRows ?? []) as SlotRow[]
    if (seedSlots.length !== requiredSlotCount) {
      throw new RequestError('One of the selected tutor times no longer exists.', 409)
    }

    if (seedSlots.some((slot) => !slot.is_available || slot.is_booked)) {
      throw new RequestError(
        'One of these times has just been booked. Please choose another available time.',
        409
      )
    }

    const tutorIds = new Set(seedSlots.map((slot) => slot.tutor_id))
    if (tutorIds.size !== 1) {
      throw new RequestError('Both weekly lessons must use the same tutor.', 400)
    }

    if (requiredSlotCount === 2) {
      const weekdays = new Set(seedSlots.map((slot) => weekday(slot.slot_date)))
      if (weekdays.size !== 2) {
        throw new RequestError('Choose two different days for the two weekly lessons.', 400)
      }
    }

    const minimumStart = Date.now() + 72 * 60 * 60 * 1000
    if (seedSlots.some((slot) => new Date(slot.starts_at).getTime() < minimumStart)) {
      throw new RequestError('First lessons require at least 72 hours notice.', 409)
    }

    await validateTutorWeeklyEligibility(
  seedSlots,
  subject.id,
  student.learning_level_id,
  subject.category
)
    const plan = plans[planId]
const totalLessons =
  plan.weeks *
  requiredSlotCount

const liveStandardTotal =
  totalLessons *
  plan.pricePerLesson

const standardTotal =
  productType === 'PREMIUM'
    ? premiumBundleTotals[planId][frequency]
    : liveStandardTotal

/*
 * Premium already contains a bundle saving,
 * so do not apply an additional Academy
 * marketplace discount to Premium.
 */
const marketplaceDiscountPercent =
  productType === 'PREMIUM'
    ? 0
    : await getMarketplaceDiscountPercent(
        user.id,
        studentId
      )

const totalAmount =
  roundMoney(
    standardTotal *
      (
        1 -
        marketplaceDiscountPercent /
          100
      )
  )

const tutorId = seedSlots[0].tutor_id

    const occurrences = seedSlots.flatMap((seed, seedIndex) =>
      Array.from({ length: plan.weeks }, (_, weekIndex) => ({
        seed,
        seedIndex,
        weekIndex,
        lessonDate: addWeeks(seed.slot_date, weekIndex),
        lessonTime: normaliseTime(seed.start_time),
      }))
    )

    const previousPending = await getPreviousPendingBookings(
      user.id,
      studentId,
      subjectId,
      planId
    )
    const previousIds = new Set(previousPending.map((booking) => booking.id))

    await assertNoBookingConflicts(tutorId, occurrences, previousIds)
    await cancelPreviousReservations(previousPending)

    const occurrenceDates = Array.from(
      new Set(occurrences.map((occurrence) => occurrence.lessonDate))
    )
    const { data: matchingSlotRows, error: matchingSlotError } = await supabaseAdmin
      .from('tutor_availability_slots')
      .select(
        'id, tutor_id, subject_id, learning_level_id, weekly_availability_id, slot_date, start_time, end_time, starts_at, ends_at, timezone, is_available, is_booked'
      )
      .eq('tutor_id', tutorId)
      .in('slot_date', occurrenceDates)

    if (matchingSlotError) throw matchingSlotError

    const matchingSlots = (matchingSlotRows ?? []) as SlotRow[]
    const globallyBookedOccurrence = occurrences.find((occurrence) =>
      matchingSlots.some(
        (slot) =>
          slot.slot_date === occurrence.lessonDate &&
          normaliseTime(slot.start_time) === occurrence.lessonTime &&
          (slot.is_booked || !slot.is_available)
      )
    )

    if (globallyBookedOccurrence) {
      throw new RequestError(
        'A recurring lesson time has just become unavailable. Please choose another timetable.',
        409
      )
    }

    const bookingGroupId = crypto.randomUUID()
    const bookingRows = occurrences.map((occurrence) => {
      const matchingSlot = matchingSlots.find(
        (slot) =>
          slot.slot_date === occurrence.lessonDate &&
          normaliseTime(slot.start_time) === occurrence.lessonTime &&
          slot.subject_id === occurrence.seed.subject_id &&
          slot.learning_level_id === occurrence.seed.learning_level_id
      )

      return {
        parent_id: user.id,
        student_id: studentId,
        subject_id: subjectId,
        program_id: body.programId || null,
        plan_id: planId,
        product_type: productType,
        tutor_id: tutorId,
        availability_slot_id: matchingSlot?.id || (occurrence.weekIndex === 0 ? occurrence.seed.id : null),
        lesson_date: occurrence.lessonDate,
        lesson_time: occurrence.lessonTime,
        timezone: occurrence.seed.timezone || 'Africa/Lagos',
        status: 'PENDING_PAYMENT',
        payment_status: 'UNPAID',
        amount_gbp:
  occurrence.seedIndex === 0 && occurrence.weekIndex === 0 ? totalAmount : 0,
standard_amount_gbp:
  occurrence.seedIndex === 0 && occurrence.weekIndex === 0 ? standardTotal : 0,
marketplace_discount_percent:
  occurrence.seedIndex === 0 && occurrence.weekIndex === 0
    ? marketplaceDiscountPercent
    : 0,
        meeting_link: null,
        booking_frequency: frequency,
        repeat_weeks: plan.weeks,
        parent_booking_group_id: bookingGroupId,
      }
    })

    const { data: insertedBookings, error: insertError } = await supabaseAdmin
      .from('lesson_bookings')
      .insert(bookingRows)
      .select(
  'id, amount_gbp, standard_amount_gbp, marketplace_discount_percent'
)

    if (insertError) {
      if (insertError.code === '23505') {
        throw new RequestError(
          'This tutor time was booked by another parent. Please choose another time.',
          409
        )
      }
      throw insertError
    }

    const affectedSlotIds = Array.from(
      new Set(
        matchingSlots
          .filter((slot) =>
            occurrences.some(
              (occurrence) =>
                occurrence.lessonDate === slot.slot_date &&
                occurrence.lessonTime === normaliseTime(slot.start_time)
            )
          )
          .map((slot) => slot.id)
      )
    )

    if (affectedSlotIds.length > 0) {
      const { error: reserveError } = await supabaseAdmin
        .from('tutor_availability_slots')
        .update({
          is_available: false,
          is_booked: true,
          updated_at: new Date().toISOString(),
        })
        .in('id', affectedSlotIds)

      if (reserveError) {
        const insertedIds = (insertedBookings ?? []).map((booking) => booking.id)
        if (insertedIds.length > 0) {
          await supabaseAdmin.from('lesson_bookings').delete().in('id', insertedIds)
        }
        throw reserveError
      }
    }

    const paymentBooking = (insertedBookings ?? []).find(
      (booking) => Number(booking.amount_gbp || 0) > 0
    )

    if (!paymentBooking) {
      throw new Error('Booking group was created without a payment anchor.')
    }

    return NextResponse.json({
  bookingId: paymentBooking.id,
  bookingGroupId,
  totalLessons,
  standardTotal,
  marketplaceDiscountPercent,
  totalAmount,
})
  } catch (error: unknown) {
    if (error instanceof RequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }

    console.error('booking-create error', error)
    return NextResponse.json(
      { error: 'Unable to reserve this timetable. Please try again.' },
      { status: 500 }
    )
  }
}

async function authenticateRequest(req: Request) {
  const authorization = req.headers.get('authorization')
  const accessToken = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length).trim()
    : ''

  if (!accessToken) return null

  const { data, error } = await supabaseAdmin.auth.getUser(accessToken)
  if (error || !data.user) return null
  return data.user
}

async function getMarketplaceDiscountPercent(
  userId: string,
  studentId: string
): Promise<number> {
  const { data: subscription, error: subscriptionError } =
    await supabaseAdmin
      .from('academy_subscriptions')
      .select('id, plan_id')
      .eq('user_id', userId)
      .in('status', ['trialing', 'active'])
      .maybeSingle()

  if (subscriptionError) {
    throw subscriptionError
  }

  if (!subscription) {
    return 0
  }

  const { data: learnerAssignment, error: learnerError } =
    await supabaseAdmin
      .from('academy_subscription_learners')
      .select('student_id')
      .eq('subscription_id', subscription.id)
      .eq('student_id', studentId)
      .maybeSingle()

  if (learnerError) {
    throw learnerError
  }

  if (!learnerAssignment) {
    return 0
  }

  const { data: subscriptionPlan, error: planError } =
    await supabaseAdmin
      .from('academy_subscription_plans')
      .select('marketplace_discount_percent')
      .eq('id', subscription.plan_id)
      .maybeSingle()

  if (planError) {
    throw planError
  }

  const discount = Number(
    subscriptionPlan?.marketplace_discount_percent ?? 0
  )

  if (!Number.isFinite(discount) || discount <= 0) {
    return 0
  }

  return Math.min(discount, 100)
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

async function validateTutorWeeklyEligibility(
  seedSlots: SlotRow[],
  requestedSubjectId: string,
  studentLevelId: string | null,
  subjectCategory: string | null
) {
  if (seedSlots.length === 0) {
    throw new RequestError(
      'No tutor times were selected.',
      400
    )
  }

  const tutorIds = Array.from(
    new Set(seedSlots.map((slot) => slot.tutor_id))
  )

  if (tutorIds.length !== 1) {
    throw new RequestError(
      'Selected times must belong to one tutor.',
      400
    )
  }

  const tutorId = tutorIds[0]

    const isLanguage =
    String(subjectCategory || '').toLowerCase() === 'language'

  let eligibleSubjectIds = [requestedSubjectId]

    if (isLanguage) {
    const { data: requestedSubject, error: requestedSubjectError } =
      await supabaseAdmin
        .from('subjects')
        .select('id, name, category')
        .eq('id', requestedSubjectId)
        .maybeSingle()

    if (requestedSubjectError) {
      throw requestedSubjectError
    }

    if (requestedSubject) {
      const subjectName = String(requestedSubject.name || '')
        .trim()
        .toLowerCase()

      const { data: matchingSubjects, error: matchingSubjectsError } =
        await supabaseAdmin
          .from('subjects')
          .select('id, name, category')
          .eq('category', 'language')

      if (matchingSubjectsError) {
        throw matchingSubjectsError
      }

      eligibleSubjectIds = Array.from(
        new Set(
          (matchingSubjects ?? [])
            .filter((subject) => {
              const name = String(subject.name || '')
                .trim()
                .toLowerCase()

              return (
                subject.id === requestedSubjectId ||
                (subjectName && name === subjectName)
              )
            })
            .map((subject) => subject.id)
        )
      )

      if (!eligibleSubjectIds.includes(requestedSubjectId)) {
        eligibleSubjectIds.push(requestedSubjectId)
      }
    }
  }

  // Enforce the same public tutor eligibility as the schedule screen.
  // This applies only to creating new bookings, not existing lessons or payments.
  const { data: listedTutor, error: listedError } = await supabaseAdmin
    .from('vw_safe_tutor_profiles').select('id').eq('id', tutorId).maybeSingle()
  if (listedError) throw listedError
  if (!listedTutor) throw new RequestError('This tutor is not currently accepting new bookings.', 409)

  const { data: approvedAssignments, error: assignmentError } = await supabaseAdmin
    .from('tutor_subjects')
    .select('learning_level_id')
    .eq('tutor_id', tutorId)
    .in('subject_id', eligibleSubjectIds)
    .eq('approved_by_admin', true)
    .eq('is_active', true)
  if (assignmentError) throw assignmentError
  if (!approvedAssignments?.length) {
    throw new RequestError('This tutor is not approved for the selected subject.', 409)
  }

  const { data: weeklyRows, error } =
    await supabaseAdmin
      .from('tutor_weekly_availability')
      .select(`
  id,
  tutor_id,
  subject_id,
  learning_level_id,
  day_of_week,
  start_time,
  end_time,
  ends_next_day,
  is_active
`)
      .eq('tutor_id', tutorId)
      .in('subject_id', eligibleSubjectIds)
      .eq('is_active', true)

  if (error) throw error

  const rows = (weeklyRows ?? []) as {
  id: string
  tutor_id: string
  subject_id: string
  learning_level_id: string | null
  day_of_week: number
  start_time: string
  end_time: string
  ends_next_day: boolean | null
  is_active: boolean
}[]

  if (rows.length === 0) {
    throw new RequestError(
      'This tutor is not currently available for the selected subject.',
      409
    )
  }

  let allAgesIds = new Set<string>()

  if (
    String(subjectCategory || '').toLowerCase() !==
    'language'
  ) {
    const levelIds = Array.from(
      new Set(
        [...rows, ...approvedAssignments]
          .map((row) => row.learning_level_id)
          .filter(Boolean) as string[]
      )
    )

    if (levelIds.length > 0) {
      const { data: levelRows, error: levelError } =
        await supabaseAdmin
          .from('learning_levels')
          .select('id, code, name')
          .in('id', levelIds)

      if (levelError) throw levelError

      allAgesIds = new Set(
        (levelRows ?? [])
          .filter(
            (level) =>
              String(level.code || '').toUpperCase() ===
                'ALL_AGES' ||
              String(level.name || '').toLowerCase() ===
                'all ages'
          )
          .map((level) => level.id)
      )
    }
  }

  if (!isLanguage && !approvedAssignments.some(assignment =>
    !assignment.learning_level_id || assignment.learning_level_id === studentLevelId ||
    allAgesIds.has(assignment.learning_level_id)
  )) {
    throw new RequestError('This tutor is not approved for the selected learning level.', 409)
  }

  function timeToMinutes(value: string) {
  const [hours, minutes] = String(value)
    .slice(0, 5)
    .split(':')
    .map(Number)

  return hours * 60 + minutes
}

function slotMatchesWeeklyPattern(
  slot: SlotRow,
  pattern: {
    day_of_week: number
    start_time: string
    end_time: string
    ends_next_day: boolean | null
  }
) {
  const slotTime = timeToMinutes(slot.start_time)
  const patternStart = timeToMinutes(pattern.start_time)

  let patternEnd = timeToMinutes(pattern.end_time)

  if (
    pattern.ends_next_day ||
    patternEnd <= patternStart
  ) {
    patternEnd += 24 * 60
  }

  const slotDay = new Date(
    `${slot.slot_date}T12:00:00Z`
  ).getUTCDay()

  // Same-day portion.
  if (
    slotDay === pattern.day_of_week &&
    slotTime >= patternStart &&
    slotTime < Math.min(patternEnd, 1440)
  ) {
    return true
  }

  // Overnight portion after midnight.
  if (patternEnd > 1440) {
    const nextDay =
      (pattern.day_of_week + 1) % 7

    const overnightEnd =
      patternEnd - 1440

    if (
      slotDay === nextDay &&
      slotTime < overnightEnd
    ) {
      return true
    }
  }

  return false
}

  for (const slot of seedSlots) {
    const slotDay =
      new Date(
        `${slot.slot_date}T12:00:00Z`
      ).getUTCDay()

    const slotTime =
      normaliseTime(slot.start_time)

    const matchingPattern = rows.some((row) => {
  const withinWeeklyAvailability =
    slotMatchesWeeklyPattern(slot, row)

  if (!withinWeeklyAvailability) {
    return false
  }

  if (isLanguage) {
    return true
  }

  if (!row.learning_level_id) {
    return true
  }

  if (!studentLevelId) {
    return true
  }

  return (
    row.learning_level_id === studentLevelId ||
    allAgesIds.has(row.learning_level_id)
  )
})

    console.log('weekly-eligibility-debug', {
  requestedSubjectId,
  subjectCategory,
  eligibleSubjectIds,
  tutorId,

  selectedSlot: {
    id: slot.id,
    slot_date: slot.slot_date,
    start_time: slot.start_time,
    timezone: slot.timezone,
    calculatedDay: slotDay,
    normalisedTime: slotTime,
  },

  weeklyRows: rows.map((row) => ({
    id: row.id,
    subject_id: row.subject_id,
    learning_level_id: row.learning_level_id,
    day_of_week: row.day_of_week,
    start_time: row.start_time,
    normalisedTime: normaliseTime(row.start_time),
  })),
})

    if (!matchingPattern) {
  if (isLanguage) {
    const weeklySummary = rows
      .map(
        (row) =>
          `day=${row.day_of_week}, time=${normaliseTime(row.start_time)}, subject=${row.subject_id}`
      )
      .join(' | ')

    throw new RequestError(
      `Language timetable mismatch. Selected: date=${slot.slot_date}, day=${slotDay}, time=${slotTime}, timezone=${slot.timezone || 'unknown'}. Tutor weekly rows: ${weeklySummary}`,
      409
    )
  }

  throw new RequestError(
    'This tutor is no longer available for this subject and learning level at the selected time.',
    409
  )
}
  }
}

async function getPreviousPendingBookings(
  parentId: string,
  studentId: string,
  subjectId: string,
  planId: string
) {
  const { data, error } = await supabaseAdmin
    .from('lesson_bookings')
    .select(
      'id, parent_id, tutor_id, lesson_date, lesson_time, availability_slot_id, status, payment_status'
    )
    .eq('parent_id', parentId)
    .eq('student_id', studentId)
    .eq('subject_id', subjectId)
    .eq('plan_id', planId)
    .eq('status', 'PENDING_PAYMENT')
    .eq('payment_status', 'UNPAID')

  if (error) throw error
  return (data ?? []) as ExistingBooking[]
}

async function assertNoBookingConflicts(
  tutorId: string,
  occurrences: Array<{ lessonDate: string; lessonTime: string }>,
  ignoredBookingIds: Set<string>
) {
  const dates = Array.from(new Set(occurrences.map((item) => item.lessonDate)))
  const { data, error } = await supabaseAdmin
    .from('lesson_bookings')
    .select(
      'id, parent_id, tutor_id, lesson_date, lesson_time, availability_slot_id, status, payment_status'
    )
    .eq('tutor_id', tutorId)
    .in('lesson_date', dates)
    .in('status', ['PENDING_PAYMENT', 'CONFIRMED'])

  if (error) throw error

  const conflict = ((data ?? []) as ExistingBooking[]).find(
    (booking) =>
      !ignoredBookingIds.has(booking.id) &&
      booking.lesson_date &&
      booking.lesson_time &&
      occurrences.some(
        (occurrence) =>
          occurrence.lessonDate === booking.lesson_date &&
          occurrence.lessonTime === normaliseTime(booking.lesson_time || '')
      )
  )

  if (conflict) {
    throw new RequestError(
      'This tutor already has a lesson in part of that weekly timetable. Please choose another time.',
      409
    )
  }
}

async function cancelPreviousReservations(previous: ExistingBooking[]) {
  if (previous.length === 0) return

  const bookingIds = previous.map((booking) => booking.id)
  const { data: payments, error: paymentError } = await supabaseAdmin
    .from('payments')
    .select('id, booking_id, provider_reference, payment_status')
    .in('booking_id', bookingIds)

  if (paymentError) throw paymentError

  for (const payment of payments ?? []) {
    if (payment.payment_status === 'paid') {
      throw new RequestError(
        'A previous payment has already completed. Please check your dashboard.',
        409
      )
    }

    if (payment.provider_reference) {
      const session = await stripe.checkout.sessions.retrieve(payment.provider_reference)

      if (session.payment_status === 'paid' || session.status === 'complete') {
        throw new RequestError(
          'A previous payment is still being confirmed. Please check your dashboard shortly.',
          409
        )
      }

      if (session.status === 'open') {
        await stripe.checkout.sessions.expire(session.id)
      }
    }
  }

  if ((payments ?? []).length > 0) {
    const { error } = await supabaseAdmin
      .from('payments')
      .update({ payment_status: 'failed', updated_at: new Date().toISOString() })
      .in(
        'id',
        (payments ?? []).map((payment) => payment.id)
      )
      .neq('payment_status', 'paid')

    if (error) throw error
  }

  const { error: cancelError } = await supabaseAdmin
    .from('lesson_bookings')
    .update({
      status: 'CANCELLED',
      payment_status: 'FAILED',
      updated_at: new Date().toISOString(),
    })
    .in('id', bookingIds)

  if (cancelError) throw cancelError

  const slotIds = Array.from(
    new Set(
      previous
        .map((booking) => booking.availability_slot_id)
        .filter(Boolean) as string[]
    )
  )

  if (slotIds.length > 0) {
    const { error } = await supabaseAdmin
      .from('tutor_availability_slots')
      .update({
        is_available: true,
        is_booked: false,
        updated_at: new Date().toISOString(),
      })
      .in('id', slotIds)

    if (error) throw error
  }
}

function canonicalSubject(value: string) {
  const normalised = value.trim().toLowerCase().replace(/\s+/g, ' ')
  return normalised === 'mathematics' ? 'maths' : normalised
}

function normaliseTime(value: string) {
  return value.slice(0, 5)
}

function addWeeks(dateValue: string, weeks: number) {
  const date = new Date(`${dateValue}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + weeks * 7)
  return date.toISOString().split('T')[0]
}

function weekday(dateValue: string) {
  return new Date(`${dateValue}T12:00:00Z`).getUTCDay()
}
