// Simulated database - In production, use MongoDB
export interface User {
  id: string
  name: string
  email: string
  password: string
  role: "user" | "admin"
}

export interface Room {
  id: string
  title: string
  description: string
  image: string
  price: number
  amenities: string[]
  location: string
  maxGuests: number
}

export interface Reservation {
  id: string
  userId: string
  roomId: string
  checkIn: string
  checkOut: string
  guests: number
  totalPrice: number
  status: "confirmed" | "cancelled"
  createdAt: string
}

// In-memory storage (replace with MongoDB in production)
const users: User[] = [
  {
    id: "1",
    name: "Admin User",
    email: "admin@airbnb.com",
    password: "admin123",
    role: "admin",
  },
]

const rooms: Room[] = [
  {
    id: "1",
    title: "Cozy Downtown Apartment",
    description: "Beautiful apartment in the heart of the city with modern amenities and stunning views.",
    image: "/modern-apartment.png",
    price: 120,
    amenities: ["WiFi", "Kitchen", "Air Conditioning", "Parking"],
    location: "Downtown",
    maxGuests: 4,
  },
  {
    id: "2",
    title: "Luxury Beach House",
    description: "Spacious beach house with private access to the beach and panoramic ocean views.",
    image: "/luxury-beach-house.png",
    price: 250,
    amenities: ["WiFi", "Kitchen", "Beach Access", "Pool", "Parking"],
    location: "Beachfront",
    maxGuests: 8,
  },
  {
    id: "3",
    title: "Mountain Cabin Retreat",
    description: "Peaceful cabin surrounded by nature, perfect for a relaxing getaway.",
    image: "/secluded-mountain-cabin.png",
    price: 90,
    amenities: ["WiFi", "Fireplace", "Kitchen", "Hiking Trails"],
    location: "Mountains",
    maxGuests: 6,
  },
]

const reservations: Reservation[] = []

export const db = {
  users: {
    findByEmail: (email: string) => users.find((u) => u.email === email),
    findById: (id: string) => users.find((u) => u.id === id),
    create: (user: Omit<User, "id">) => {
      const newUser = { ...user, id: Date.now().toString() }
      users.push(newUser)
      return newUser
    },
  },
  rooms: {
    findAll: () => rooms,
    findById: (id: string) => rooms.find((r) => r.id === id),
  },
  reservations: {
    findAll: () => reservations,
    findByUserId: (userId: string) => reservations.filter((r) => r.userId === userId),
    create: (reservation: Omit<Reservation, "id">) => {
      const newReservation = { ...reservation, id: Date.now().toString() }
      reservations.push(newReservation)
      return newReservation
    },
  },
}
