"use client";

import React, { useEffect, useState } from "react";
import AddDriverForm from "../form-elements/AddDriverForm";
import { useParams } from "next/navigation";

export default function EditDriverPage() {
  const { id } = useParams();
  const [driver, setDriver] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDriver = async () => {
      try {
        const res = await fetch(`/api/drivers/${id}/`);
        if (!res.ok) throw new Error("Failed to fetch driver");
        const data = await res.json();
        setDriver(data);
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

  return <AddDriverForm editMode initialData={driver} />;
}