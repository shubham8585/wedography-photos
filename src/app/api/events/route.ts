import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

function getUser(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "")
  if (!token) return null
  try { return verifyToken(token) } catch { return null }
}

export async function GET(req: NextRequest) {
  const user = getUser(req)
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

  const events = await prisma.event.findMany({
    where: { ownerId: user.userId },
    include: { _count: { select: { photos: true, members: true } } },
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json({ success: true, data: events })
}

export async function POST(req: NextRequest) {
  const user = getUser(req)
  if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  if (user.role !== "PHOTOGRAPHER" && user.role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "Only photographers can create events" }, { status: 403 })
  }

  const { name, description, date, isPublic } = await req.json()
  const event = await prisma.event.create({
    data: { name, description, date: new Date(date), isPublic: isPublic ?? false, ownerId: user.userId },
  })
  return NextResponse.json({ success: true, data: event }, { status: 201 })
}
