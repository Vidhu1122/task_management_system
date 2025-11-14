
"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

interface Vehicle {
  id: number;
  owner: number | null;
  owner_name: string | null;
  brand: string;
  model: string;
  registration_number: string;
  seating_capacity: number;
  vehicle_type: string;
  color: string | null;
  year: number | null;
  insurance_number: string | null;
  insurance_expiry: string | null;
  is_verified: boolean;
  is_active: boolean;
  fuel: string | null; // Allow null for fuel
  features: string | null;
  vehicle_image: string | null;
  rc_document: string | null;
}

export default function ViewVehiclePage() {
  const { id } = useParams();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVehicle = async () => {
      if (!id) {
        setError("Vehicle ID is missing");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        console.log(`Fetching vehicle from: /api/vehicles?id=${id}`);
        const response = await axios.get(`/api/vehicles?id=${id}`);
        if (!response.data.id) {
          throw new Error("Vehicle data does not contain an ID");
        }
        setVehicle(response.data);
      } catch (error: any) {
        console.error("Error fetching vehicle:", error);
        setError(error.message || "Failed to load vehicle details. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchVehicle();
  }, [id]);

  if (loading) {
    return <div className="p-6 text-center">Loading vehicle details...</div>;
  }

  if (error) {
    return <div className="p-6 text-center text-red-600">{error}</div>;
  }

  if (!vehicle) {
    return <div className="p-6 text-center">Vehicle not found.</div>;
  }

  // Capitalize fuel safely
  const displayFuel = vehicle.fuel
    ? vehicle.fuel.charAt(0).toUpperCase() + vehicle.fuel.slice(1)
    : "N/A";

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          {vehicle.brand} {vehicle.model}
        </h1>
        <button
          onClick={() => router.push("/vehicle-lists")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>

      <Image
        src={vehicle.vehicle_image || "/placeholder.jpg"}
        width={400}
        height={300}
        alt={`${vehicle.brand} ${vehicle.model}`}
        className="rounded"
        onError={() => console.error("Failed to load vehicle image")}
      />

      <p><strong>Owner:</strong> {vehicle.owner_name || "No Owner"}</p>
      <p><strong>Brand:</strong> {vehicle.brand}</p>
      <p><strong>Model:</strong> {vehicle.model}</p>
      <p><strong>Registration Number:</strong> {vehicle.registration_number}</p>
      <p><strong>Seating Capacity:</strong> {vehicle.seating_capacity}</p>
      <p><strong>Vehicle Type:</strong> {vehicle.vehicle_type}</p>
      <p><strong>Color:</strong> {vehicle.color || "N/A"}</p>
      <p><strong>Year:</strong> {vehicle.year || "N/A"}</p>
      <p><strong>Insurance Number:</strong> {vehicle.insurance_number || "N/A"}</p>
      <p><strong>Insurance Expiry:</strong> {vehicle.insurance_expiry || "N/A"}</p>
      <p><strong>Fuel Type:</strong> {displayFuel}</p>
      <p><strong>Features:</strong> {vehicle.features || "None"}</p>
      <p><strong>Verified:</strong> {vehicle.is_verified ? "Verified" : "Not Verified"}</p>
      <p><strong>Status:</strong> {vehicle.is_active ? "Active" : "Inactive"}</p>
      <p>
        <strong>RC Document:</strong>{" "}
        {vehicle.rc_document ? (
          <a
            href={vehicle.rc_document}
            className="text-blue-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            View Document
          </a>
        ) : (
          "Not Available"
        )}
      </p>
    </div>
  );
}
