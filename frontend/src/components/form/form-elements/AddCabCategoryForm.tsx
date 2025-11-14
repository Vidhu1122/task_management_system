"use client";

import React, { useEffect, useState, useRef } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import Label from "../Label";
import TextArea from "../input/TextArea";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { getToken } from "@/lib/auth";

interface AddCabCategoryFormProps {
  editMode?: boolean;
  initialData?: any;
}

export default function AddCabCategoryForm({
  editMode = false,
  initialData,
}: AddCabCategoryFormProps) {
  const [categoryData, setCategoryData] = useState({
    name: "",
    description: "Default description",
    is_active: true,
  });
  const router = useRouter();
  const isSubmitting = useRef(false);

  const handleCancel = () => {
    router.push("/category-lists");
  };

  useEffect(() => {
    if (editMode && initialData) {
      setCategoryData({
        name: initialData.name || "",
        description: initialData.description || "Default description",
        is_active: initialData.is_active ?? true,
      });
    }
  }, [editMode, initialData]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setCategoryData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting.current) return;
    isSubmitting.current = true;

    if (!categoryData.name.trim()) {
      toast.error("Category name is required");
      isSubmitting.current = false;
      return;
    }

    const loadingToast = toast.loading(editMode ? "Updating cab category..." : "Submitting cab category...");
    try {
      const token = await getToken();
      let url = "/api/cab-categories/";
      let method = "POST";
      if (editMode && initialData?.id) {
        url = `/api/cab-categories/${initialData.id}/`;
        method = "PUT";
      }
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(categoryData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit cab category");
      }

      toast.success(editMode ? "Cab category updated successfully!" : "Cab category submitted successfully!", { id: loadingToast });
      router.push("/category-lists");
    } catch (error: any) {
      const errorMessage = error.message || "Unknown error occurred";
      toast.error(`Failed to submit cab category: ${errorMessage}`, { id: loadingToast });
    } finally {
      isSubmitting.current = false;
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <ComponentCard title={editMode ? "Edit Cab Category" : "Add New Cab Category"}>
        <div className="space-y-6">
          <div>
            <Label>Name <span style={{ color: 'red' }}>*</span></Label>
            <Input
              type="text"
              name="name"
              value={categoryData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div>
            <Label>Description</Label>
            <TextArea
              placeholder="Enter description"
              value={categoryData.description}
              onChange={(val) =>
                setCategoryData((prev) => ({ ...prev, description: val }))
              }
            />
          </div>

          <div>
            <Label>Is Active</Label>
            <input
              type="checkbox"
              name="is_active"
              checked={categoryData.is_active}
              onChange={handleInputChange}
              className="h-4 w-4"
            />
          </div>

          <div className="flex justify-end gap-4 mt-6">
            {editMode && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-md bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
            >
              {editMode ? "Update Cab Category" : "Submit Cab Category"}
            </button>
          </div>
        </div>
      </ComponentCard>
    </form>
  );
}