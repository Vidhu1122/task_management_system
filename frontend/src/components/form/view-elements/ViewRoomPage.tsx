"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

interface GalleryImage {
  image?: string;
}

interface Room {
  id: number;
  hotel: { id: number; name: string };
  room_type: string;
  name: string | null;
  description: string | null;
  price: number;
  availability: boolean;
  max_occupancy: number;
  facilities: string | null;
  image?: string;
  gallery?: (GalleryImage | string)[];
  is_active: boolean;
}

export default function ViewRoomPage() {
  const { id } = useParams();
  const router = useRouter();

  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchRoom = async () => {
      try {
        const res = await fetch(`/api/Room/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch room");
        }
        const data: Room = await res.json();
        console.log("Room data:", data);
        console.log("Gallery data:", data.gallery);
        setRoom(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoom();
  }, [id]);

  if (loading) return <p className="p-6">Loading room details...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;
  if (!room) return <p className="p-6">Room not found.</p>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{room.name || room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1)}</h1>
        <button
          onClick={() => router.push("/room-lists")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>
      <p className="font-semibold mt-4">Main Image:</p>
      {room.image && (
        <Image
          src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${room.image.replace(/^\/+/, '')}`}
          width={400}
          height={300}
          alt={room.name || room.room_type}
          className="rounded object-cover"
          priority
          unoptimized
          onError={(e) => console.error(`Failed to load main image: ${room.image}`, e)}
          onLoad={() => console.log(`Loaded main image: ${room.image}`)}
        />
      )}

      <div>
        <p className="font-semibold mt-4">Gallery:</p>
        {room.gallery && room.gallery.length > 0 ? (
          <div className="flex flex-wrap gap-4 mt-2">
            {room.gallery.map((img, index) => {
              const imageSrc = typeof img === "string" ? img : img?.image;
              if (!imageSrc) {
                console.warn(`Skipping invalid gallery image at index ${index}`);
                return null;
              }
              return (
                <Image
                  key={index}
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${imageSrc.replace(/^\/+/, '')}`}
                  width={200}
                  height={150}
                  alt={`Gallery ${index + 1}`}
                  className="rounded-md object-cover"
                  unoptimized
                  onError={(e) => console.error(`Failed to load gallery image: ${imageSrc}`, e)}
                  onLoad={() => console.log(`Loaded gallery image: ${imageSrc}`)}
                />
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 mt-2">No gallery images have been uploaded for this room.</p>
        )}
      </div>

      <p><strong>Hotel:</strong> {room.hotel.name}</p>
      <p><strong>Room Type:</strong> {room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1)}</p>
      <p><strong>Name:</strong> {room.name || "N/A"}</p>
      <p><strong>Description:</strong> {room.description || "N/A"}</p>
      <p><strong>Price:</strong> ${room.price}</p>
      <p><strong>Availability:</strong> {room.availability ? "Available" : "Unavailable"}</p>
      <p><strong>Max Occupancy:</strong> {room.max_occupancy}</p>
      <p><strong>Facilities:</strong> {room.facilities || "N/A"}</p>
      <p><strong>Status:</strong> {room.is_active ? "Active" : "Inactive"}</p>
    </div>
  );
}