import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const room = db.rooms.findById(params.id)
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }
    return NextResponse.json(room)
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
