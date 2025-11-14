"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ViewCabCategoryPage() {
  const { id } = useParams();
  const router = useRouter();
  const [category, setCategory] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await fetch(`/api/cab-categories/${id}/`);
        if (!res.ok) throw new Error("Failed to fetch cab category");
        const data = await res.json();
        setCategory(data);
      } catch (error) {
        console.error("Error fetching cab category:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchCategory();
  }, [id]);

  if (loading) return <div className="p-4 text-center">Loading cab category...</div>;
  if (!category) return <div className="p-4 text-center">Cab category not found.</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{category.name}</h1>
        <button
          onClick={() => router.push("/category-lists")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>

      <p><strong>Name:</strong> {category.name}</p>
      <p><strong>Description:</strong> {category.description}</p>
      <p><strong>Status:</strong> {category.is_active ? "Active" : "Inactive"}</p>
    </div>
  );
}