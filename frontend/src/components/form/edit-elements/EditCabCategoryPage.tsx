"use client";

import React, { useEffect, useState } from "react";
import AddCabCategoryForm from "../form-elements/AddCabCategoryForm";
import { useParams } from "next/navigation";

export default function EditCabCategoryPage() {
  const { id } = useParams();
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

  return <AddCabCategoryForm editMode initialData={category} />;
}