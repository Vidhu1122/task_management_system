"use client";

import React, { useState, useRef } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import Label from "../Label";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { getToken } from "@/lib/auth";

export default function AddBranchForm() {
  const [branchData, setBranchData] = useState({
    name: "",
    location: "",
  });
  const router = useRouter();
  const isSubmitting = useRef(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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

    const loadingToast = toast.loading("Submitting branch...");
    try {
      const token = await getToken();
      const res = await fetch("/api/Branch", {
        method: "POST",
        body: formData,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to add branch");
      }

      const result = await res.json();
      toast.success("Branch added successfully", { id: loadingToast });
      setBranchData({ name: "", location: "" }); // Reset form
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

  return (
    <form onSubmit={handleSubmit}>
      <ComponentCard title="Add New Branch">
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
              type="submit"
              className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
            >
              Submit Branch
            </button>
          </div>
        </div>
      </ComponentCard>
    </form>
  );
}