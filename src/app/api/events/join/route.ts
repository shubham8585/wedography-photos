import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  let user
  try { user = verifyToken(token) } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  const { inviteCode } = await req.json()
  if (!inviteCode) return NextResponse.json({ success: false, error: "Missing invite code" }, { status: 400 })

  const event = await prisma.event.findUnique({ where: { inviteCode } })
  if (!event) return NextResponse.json({ success: false, error: "Invalid invite link" }, { status: 404 })

  // Add as member (ignore if already member)
  await prisma.eventMember.upsert({
    where: { eventId_userId: { eventId: event.id, userId: user.userId } },
    create: { eventId: event.id, userId: user.userId },
    update: {},
  })

  return NextResponse.json({ success: true, data: { eventId: event.id, eventName: event.name } })
}

// GET: look up event by invite code (for join page preview)
export async function GET(req: NextRequest) {
  const code = new URL(req.url).searchParams.get("code")
  if (!code) return NextResponse.json({ success: false, error: "Missing code" }, { status: 400 })

  const event = await prisma.event.findUnique({
    where: { inviteCode: code },
    select: { id: true, name: true, date: true, description: true, _count: { select: { photos: true, members: true } } },
  })
  if (!event) return NextResponse.json({ success: false, error: "Invalid invite link" }, { status: 404 })

  return NextResponse.json({ success: true, data: event })
}
