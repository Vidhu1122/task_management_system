"use client";

import React, { useEffect, useState } from "react";
import AddCabForm from "../form-elements/AddCabForm";
import { useParams, useRouter } from "next/navigation";

type CabDataType = {
  id: any;
  category_id: any;
  vehicle_id: any;
  driver_id: any;
  is_available: any;
  price_per_km: any;
  base_fare: any;
  description: any;
  rating: any;
  total_trips: any;
  is_verified: any;
  is_active: any;
} | null;


export default function EditCabPage() {
  const { id } = useParams();
  const [cabData, setCabData] = useState<CabDataType>(null);
  const [loading, setLoading] = useState(true);

  // Fetch existing cab data from unified API route
  const fetchCabDetails = async () => {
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
      setCabData({ ...data });
    } catch (error) {
      console.error("Error loading cab:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCabDetails();
  }, [id]);

  if (loading) return <div className="p-4">Loading cab details...</div>;

  if (!cabData) return <div className="p-4 text-red-600">Cab not found.</div>;

  return <AddCabForm editMode initialData={cabData} />;
}
