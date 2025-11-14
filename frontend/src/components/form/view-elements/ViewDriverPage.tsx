
"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

interface Driver {
  id: number;
  name: string;
  phone_number: string;
  email: string;
  license_number: string;
  license_expiry: string;
  address: string;
  aadhar_number: string;
  total_rides: number;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  images: string[];
  profile_image?: string;
  aadhar_document?: string;
  police_verification?: string;
}

export default function ViewDriverPage() {
  const { id } = useParams();
  const router = useRouter();
  const [driver, setDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDriver = async () => {
      try {
        const res = await fetch(`/api/drivers?id=${id}`);
        if (!res.ok) throw new Error("Failed to fetch driver");
        const data = await res.json();
        console.log("Fetched data:", data);
        // Handle case where data is an array
        const driverData = Array.isArray(data) && data.length > 0 ? data[0] : data;
        setDriver(driverData);
        console.log("Set driver:", driverData);
      } catch (error) {
        console.error("Error fetching driver:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDriver();
  }, [id]);

  if (loading) return <div className="p-4 text-center">Loading driver...</div>;
  if (!driver) return <div className="p-4 text-center">Driver not found.</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{driver.name}</h1>
        <button
          onClick={() => router.push("/driver-lists")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>

      {driver.profile_image && (
        <Image
          src={driver.profile_image}
          width={200}
          height={200}
          alt={driver.name}
          className="rounded"
        />
      )}

      <p><strong>ID:</strong> {driver.id}</p>
      <p><strong>Name:</strong> {driver.name}</p>
      <p><strong>Phone Number:</strong> {driver.phone_number}</p>
      <p><strong>Email:</strong> {driver.email}</p>
      <p><strong>License Number:</strong> {driver.license_number}</p>
      <p><strong>License Expiry:</strong> {driver.license_expiry}</p>
      <p><strong>Address:</strong> {driver.address}</p>
      <p><strong>Aadhar Number:</strong> {driver.aadhar_number}</p>
      <p><strong>Total Rides:</strong> {driver.total_rides}</p>
      <p><strong>Verified:</strong> {driver.is_verified ? "Verified" : "Not Verified"}</p>
      <p><strong>Status:</strong> {driver.is_active ? "Active" : "Inactive"}</p>
      <p><strong>Created At:</strong> {new Date(driver.created_at).toLocaleString()}</p>
      <p>
        <strong>Images:</strong>{" "}
        {driver.images && driver.images.length > 0
          ? driver.images.join(", ")
          : "No additional images"}
      </p>
      {driver.aadhar_document && (
        <p>
          <strong>Aadhar Document:</strong>{" "}
          <a href={driver.aadhar_document} className="text-blue-600" target="_blank" rel="noopener noreferrer">
            View Document
          </a>
        </p>
      )}
      {driver.police_verification && (
        <p>
          <strong>Police Verification:</strong>{" "}
          <a href={driver.police_verification} className="text-blue-600" target="_blank" rel="noopener noreferrer">
            View Document
          </a>
        </p>
      )}
    </div>
  );
}
