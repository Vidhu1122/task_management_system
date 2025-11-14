"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

interface GalleryImage {
  image?: string;
}

interface Hotel {
  id: number;
  name: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  description?: string | null;
  rating?: number | null;
  is_active: boolean;
  image?: string;
  gallery?: (GalleryImage | string)[];
}

export default function ViewHotelPage() {
  const { id } = useParams();
  const router = useRouter();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchHotel = async () => {
      try {
        const res = await fetch(`/api/Hotel/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch hotel");
        }
        const data: Hotel = await res.json();
        setHotel(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHotel();
  }, [id]);

  if (loading) return <p className="p-6">Loading hotel details...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;
  if (!hotel) return <p className="p-6">Hotel not found.</p>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{hotel.name}</h1>
        <button
          onClick={() => router.push("/hotel-lists")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>

      <p className="font-semibold mt-4">Main Image:</p>
      {hotel.image && (
        <Image
          src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${hotel.image.replace(/^\/+/, "")}`}
          width={500}
          height={300}
          alt={hotel.name}
          className="rounded object-cover"
          priority
          unoptimized
          onError={(e) => console.error(`Failed to load main image: ${hotel.image}`, e)}
          onLoad={() => console.log(`Loaded main image: ${hotel.image}`)}
        />
      )}

      <div>
        <p className="font-semibold mt-4">Gallery:</p>
        {hotel.gallery && hotel.gallery.length > 0 ? (
          <div className="flex flex-wrap gap-4 mt-2">
            {hotel.gallery.map((img, index) => {
              const imageSrc = typeof img === "string" ? img : img?.image;
              if (!imageSrc) {
                console.warn(`Skipping invalid gallery image at index ${index}`);
                return null;
              }
              return (
                <Image
                  key={index}
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${imageSrc.replace(/^\/+/, "")}`}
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
          <p className="text-gray-500 mt-2">No gallery images have been uploaded for this hotel.</p>
        )}
      </div>

      <p><strong>Address:</strong> {hotel.address || 'N/A'}</p>
      <p><strong>City:</strong> {hotel.city || 'N/A'}</p>
      <p><strong>Country:</strong> {hotel.country || 'N/A'}</p>
      <p><strong>Description:</strong> {hotel.description || 'N/A'}</p>
      <p><strong>Rating:</strong> {hotel.rating ?? 'N/A'}</p>
      <p><strong>Status:</strong> {hotel.is_active ? 'Active' : 'Inactive'}</p>
    </div>
  );
}
