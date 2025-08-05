import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userData = JSON.parse(atob(token))
    const user = db.users.findById(userData.userId)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    let reservations
    if (user.role === "admin") {
      reservations = db.reservations.findAll()
    } else {
      reservations = db.reservations.findByUserId(user.id)
    }

    // Enrich reservations with room and user data
    const enrichedReservations = reservations.map((reservation) => {
      const room = db.rooms.findById(reservation.roomId)
      const reservationUser = db.users.findById(reservation.userId)
      return {
        ...reservation,
        room,
        user: reservationUser ? { name: reservationUser.name, email: reservationUser.email } : null,
      }
    })

    return NextResponse.json(enrichedReservations)
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userData = JSON.parse(atob(token))
    const { roomId, checkIn, checkOut, guests } = await request.json()

    const room = db.rooms.findById(roomId)
    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 })
    }

    // Calculate total price (simplified)
    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    const totalPrice = nights * room.price

    const reservation = db.reservations.create({
      userId: userData.userId,
      roomId,
      checkIn,
      checkOut,
      guests,
      totalPrice,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json(reservation)
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
