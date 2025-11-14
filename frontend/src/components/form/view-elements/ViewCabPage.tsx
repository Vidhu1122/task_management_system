"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Cab {
  vehicle?: { name?: string; model?: string; brand?: string };
  category?: { name?: string };
  driver?: { name?: string };
  is_available?: boolean;
  price_per_km?: number | string;
  base_fare?: number | string;
  description?: string;
  rating?: number;
  total_trips?: number;
  is_verified?: boolean;
  is_active?: boolean;
}

export default function ViewCabPage() {
  const { id } = useParams();
  const router = useRouter();
  const [cab, setCab] = useState<Cab | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCab = async () => {
      try {
        const token = await (await import("@/lib/auth")).getToken();
        const res = await fetch(`/api/cab?id=${id}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!res.ok) throw new Error("Failed to fetch cab details");
        const data = await res.json();
        setCab(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchCab();
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading cab details...</div>;
  }

  if (!cab) {
    return <div className="p-6 text-red-500">Cab not found</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{cab.vehicle?.name || "Unnamed Cab"}</h1>
        <button
          onClick={() => router.push("/cab-lists")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>

      <p><strong>Category:</strong> {cab.category?.name || "N/A"}</p>
       <p><strong>Vehicle:</strong> {cab.vehicle && (cab.vehicle.brand || cab.vehicle.model)
         ? `${cab.vehicle.brand ? cab.vehicle.brand + ' ' : ''}${cab.vehicle.model ? cab.vehicle.model : ''}`.trim()
         : "N/A"}
       </p>
      <p><strong>Driver:</strong> {cab.driver?.name || "N/A"}</p>
      <p><strong>Availability:</strong> {cab.is_available ? "Available" : "Unavailable"}</p>
      <p><strong>Price per KM:</strong> ${cab.price_per_km !== undefined ? parseFloat(cab.price_per_km.toString()).toFixed(2) : "0.00"}</p>
      <p><strong>Base Fare:</strong> ${cab.base_fare !== undefined ? parseFloat(cab.base_fare.toString()).toFixed(2) : "0.00"}</p>
      <p><strong>Description:</strong> {cab.description || "No description"}</p>
      <p><strong>Rating:</strong> {cab.rating?.toFixed(1) || "0.0"}</p>
      <p><strong>Total Trips:</strong> {cab.total_trips || 0}</p>
      <p><strong>Verified:</strong> {cab.is_verified ? "Verified" : "Not Verified"}</p>
      <p><strong>Status:</strong> {cab.is_active ? "Active" : "Inactive"}</p>
    </div>
  );
}
