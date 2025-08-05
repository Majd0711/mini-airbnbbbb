"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { MapPin, Users, Star } from "lucide-react"
import Image from "next/image"
import type { Room } from "@/lib/db"
import { Header } from "@/components/header"
import { useRouter } from "next/navigation"

export default function RoomDetails({ params }: { params: { id: string } }) {
  const { user } = useAuth()
  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState(1)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    fetchRoom()
  }, [params.id])

  const fetchRoom = async () => {
    try {
      const response = await fetch(`/api/rooms/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setRoom(data)
      }
    } catch (error) {
      console.error("Error fetching room:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateTotalPrice = () => {
    if (!room || !checkIn || !checkOut) return 0
    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    return nights * room.price
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push("/login")
      return
    }

    setBookingLoading(true)

    try {
      const token = localStorage.getItem("token")
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          roomId: params.id,
          checkIn,
          checkOut,
          guests,
        }),
      })

      if (response.ok) {
        toast({
          title: "Booking confirmed!",
          description: "Your reservation has been successfully created.",
        })
        router.push("/reservations")
      } else {
        throw new Error("Booking failed")
      }
    } catch (error) {
      toast({
        title: "Booking failed",
        description: "Please try again later.",
        variant: "destructive",
      })
    } finally {
      setBookingLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-200 rounded-lg mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
              <div className="h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Room not found</h1>
            <Button onClick={() => router.push("/")}>Back to Home</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="relative h-96 rounded-lg overflow-hidden">
            <Image src={room.image || "/placeholder.svg"} alt={room.title} fill className="object-cover" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{room.title}</h1>
              <div className="flex items-center text-gray-600 mb-4">
                <MapPin className="w-5 h-5 mr-2" />
                {room.location}
                <div className="flex items-center ml-4">
                  <Star className="w-5 h-5 text-yellow-400 fill-current mr-1" />
                  <span>4.8 (124 reviews)</span>
                </div>
              </div>
              <div className="flex items-center text-gray-600 mb-6">
                <Users className="w-5 h-5 mr-2" />
                Up to {room.maxGuests} guests
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">About this place</h2>
              <p className="text-gray-600 leading-relaxed">{room.description}</p>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Amenities</h2>
              <div className="grid grid-cols-2 gap-3">
                {room.amenities.map((amenity) => (
                  <Badge key={amenity} variant="secondary" className="justify-start">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-2xl font-bold">${room.price}</span>
                  <span className="text-gray-600 font-normal">/ night</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBooking} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="checkIn">Check-in</Label>
                      <Input
                        id="checkIn"
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        min={new Date().toISOString().split("T")[0]}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="checkOut">Check-out</Label>
                      <Input
                        id="checkOut"
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        min={checkIn || new Date().toISOString().split("T")[0]}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="guests">Guests</Label>
                    <Input
                      id="guests"
                      type="number"
                      value={guests}
                      onChange={(e) => setGuests(Number.parseInt(e.target.value))}
                      min={1}
                      max={room.maxGuests}
                      required
                    />
                  </div>

                  {checkIn && checkOut && (
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span>Total price:</span>
                        <span className="text-xl font-bold">${calculateTotalPrice()}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {Math.ceil(
                          (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24),
                        )}{" "}
                        nights
                      </div>
                    </div>
                  )}

                  <Button type="submit" className="w-full" disabled={bookingLoading || !user}>
                    {bookingLoading ? "Booking..." : user ? "Reserve" : "Sign in to book"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
