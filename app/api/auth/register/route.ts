import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    // Check if user already exists
    if (db.users.findByEmail(email)) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    const user = db.users.create({
      name,
      email,
      password,
      role: "user",
    })

    // In production, use proper JWT signing
    const token = btoa(JSON.stringify({ userId: user.id, email: user.email }))

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
