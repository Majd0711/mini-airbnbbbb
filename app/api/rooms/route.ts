import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const rooms = db.rooms.findAll()
    return NextResponse.json(rooms)
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
