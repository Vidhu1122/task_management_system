"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Staff {
  id: number;
  email: string;
  username: string;
  first_name: string | null;
  last_name: string | null;
  gender: string | null;
  address: string | null;
  phone_number: string | null;
  is_active: boolean;
  permissions: string[];
}

export default function ViewStaffPage() {
  const { id } = useParams();
  const router = useRouter();

  const [staff, setStaff] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchStaff = async () => {
      try {
        const res = await fetch(`/api/AddStaff/${id}/`);
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch staff");
        }
        const data: Staff = await res.json();
        setStaff(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [id]);

  if (loading) return <p className="p-6">Loading staff details...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;
  if (!staff) return <p className="p-6">Staff not found.</p>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{staff.username}</h1>
        <button
          onClick={() => router.push("/staff-lists")} // Adjust to your listing path
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>

      <p><strong>Full Name:</strong> {staff.first_name} {staff.last_name}</p>
      <p><strong>Email:</strong> {staff.email}</p>
      <p><strong>Username:</strong> {staff.username}</p>
      <p><strong>Gender:</strong> {staff.gender || "N/A"}</p>
      <p><strong>Address:</strong> {staff.address || "N/A"}</p>
      <p><strong>Phone Number:</strong> {staff.phone_number || "N/A"}</p>
      <p><strong>Status:</strong> {staff.is_active ? "Active" : "Inactive"}</p>
      <div>
        <strong>Permissions:</strong>
        {staff.permissions.length > 0 ? (
          <ul className="list-disc pl-6">
            {staff.permissions.map((perm, index) => (
              <li key={index}>{perm}</li>
            ))}
          </ul>
        ) : (
          <p>None</p>
        )}
      </div>
    </div>
  );
}