import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { hashPassword, signToken } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password, role } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ success: false, error: "Email already registered" }, { status: 409 })
    }

    const passwordHash = await hashPassword(password)
    const user = await prisma.user.create({
      data: { name, email, phone: phone || null, passwordHash, role: role === "PHOTOGRAPHER" ? "PHOTOGRAPHER" : "GUEST" },
    })

    const token = signToken({ userId: user.id, role: user.role })
    return NextResponse.json({ success: true, data: { token, user: { id: user.id, name: user.name, role: user.role } } })
  } catch (err) {
    console.error("Register error:", err)
    return NextResponse.json({ success: false, error: "Server error", detail: String(err) }, { status: 500 })
  }
}
