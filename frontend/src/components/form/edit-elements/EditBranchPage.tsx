"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Label from "../Label";
import Input from "../input/InputField";
import toast from "react-hot-toast";
import { getToken } from "@/lib/auth";

interface Branch {
  id: number;
  name: string;
  location: string;
}

export default function EditBranchPage() {
  const { id } = useParams();
  const router = useRouter();
  const [branch, setBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);
  const [branchData, setBranchData] = useState({
    name: "",
    location: "",
  });
  const isFetching = useRef(false);
  const isSubmitting = useRef(false);

  useEffect(() => {
    const fetchBranch = async () => {
      if (isFetching.current) return;
      isFetching.current = true;

      const loadingToast = toast.loading("Fetching branch details...");
      try {
        const token = await getToken();
        const res = await fetch(`/api/Branch/${id}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch branch");
        }
        const data = await res.json();
        setBranch(data);
        setBranchData({
          name: data.name || "",
          location: data.location || "",
        });
        toast.success("Branch details loaded", { id: loadingToast });
      } catch (error: unknown) {
        toast.error(
          error instanceof Error ? error.message : "Internal server error",
          { id: loadingToast }
        );
        console.error("Error fetching branch:", error);
      } finally {
        setLoading(false);
        isFetching.current = false;
      }
    };

    if (id) {
      fetchBranch();
    }

    return () => {
      toast.dismiss();
    };
  }, [id]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setBranchData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting.current) return;
    isSubmitting.current = true;

    if (!branchData.name.trim()) {
      toast.error("Branch name is required");
      isSubmitting.current = false;
      return;
    }

    const formData = new FormData();
    Object.entries(branchData).forEach(([key, value]) => {
      if (value !== "" && value != null) {
        formData.append(key, value.toString());
      }
    });

    const loadingToast = toast.loading("Updating branch...");
    try {
      const token = await getToken();
      const res = await fetch(`/api/Branch/${id}`, {
        method: "PUT",
        body: formData,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update branch");
      }

      const result = await res.json();
      toast.success("Branch updated successfully", { id: loadingToast });
      router.push("/branch-lists");
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Internal server error",
        { id: loadingToast }
      );
      console.error("Submission error:", error);
    } finally {
      isSubmitting.current = false;
    }
  };

  const handleCancel = () => {
    router.push("/branch-lists");
  };

  if (loading) return <p className="p-6 text-gray-700 dark:text-gray-300">Loading...</p>;
  if (!branch) return <p className="p-6 text-gray-700 dark:text-gray-300">Branch not found</p>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">{branch.name}</h1>
      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <div>
            <Label>Name</Label>
            <Input
              type="text"
              name="name"
              value={branchData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div>
            <Label>Location</Label>
            <Input
              type="text"
              name="location"
              value={branchData.location}
              onChange={handleInputChange}
            />
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-md bg-gray-200 text-gray-800 hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
            >
              Update Branch
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}