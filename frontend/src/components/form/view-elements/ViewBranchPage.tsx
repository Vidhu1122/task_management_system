// pages/branches/view/[id].tsx or components/ViewBranchPage.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Branch {
  id: number;
  name: string;
  location: string;
}

export default function ViewBranchPage() {
  const { id } = useParams();
  const router = useRouter();

  const [branch, setBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchBranch = async () => {
      try {
        const res = await fetch(`/api/Branch/${id}`);
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch branch");
        }
        const data: Branch = await res.json();
        console.log("Branch data:", data);
        setBranch(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBranch();
  }, [id]);

  if (loading) return <p className="p-6">Loading branch details...</p>;
  if (error) return <p className="p-6 text-red-500">Error: {error}</p>;
  if (!branch) return <p className="p-6">Branch not found.</p>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{branch.name}</h1>
        <button
          onClick={() => router.push("/branch-lists")}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Back to List
        </button>
      </div>

      <p><strong>Location:</strong> {branch.location}</p>
    </div>
  );
}