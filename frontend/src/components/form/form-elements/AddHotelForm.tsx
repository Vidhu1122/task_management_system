"use client";

import React, { useEffect, useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import FileInput from "../input/FileInput";
import Label from "../Label";
import TextArea from "../input/TextArea";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function AddHotelForm() {
  const [hotelData, setHotelData] = useState({
    branch_id: "",
    name: "",
    location: "",
    address: "",
    description: "",
    facilities: "",
    contact_email: "",
    contact_phone: "",
    website: "",
    is_verified: false,
    is_active: true,
  });

  const [mainImage, setMainImage] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [branches, setBranches] = useState<{ id: number; name: string }[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    setLoadingBranches(true);
    fetch("/api/branches")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch branches");
        return res.json();
      })
      .then((data) => {
        setBranches(data);
        setLoadingBranches(false);
      })
      .catch((err) => {
        console.error("Error fetching branches:", err);
        setLoadingBranches(false);
        setError("Failed to load branches. Please try again.");
        toast.error("Failed to load branches");
      });
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setHotelData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setMainImage(file);
  };

  const handleGalleryImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setGalleryImages((prev) => [...prev, ...filesArray]);
      console.log("Selected gallery images:", [...galleryImages, ...filesArray]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!hotelData.name.trim()) {
      setError("Hotel name is required");
      toast.error("Hotel name is required");
      return;
    }

    const formData = new FormData();
    Object.entries(hotelData).forEach(([key, value]) => {
      if (value !== "" && value != null) {
        formData.append(key, value.toString());
      }
    });

    if (mainImage) formData.append("main_image", mainImage);
    galleryImages.forEach((img) => formData.append("gallery_input", img));

    console.log("FormData entries:");
    for (let [key, value] of formData.entries()) {
      console.log(`${key}: ${value}`);
    }

    try {
      const res = await fetch("/api/Hotel", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error("Error response:", errorData);
        throw new Error(JSON.stringify(errorData, null, 2));
      }

      const result = await res.json();
      console.log("Success:", result);
      toast.success("Hotel added successfully!");
      router.push("/hotel-lists");
    } catch (error: any) {
      console.error("Submission error:", error.message);
      setError(`Failed to add hotel: ${error.message}`);
      toast.error(`Failed to add hotel: ${error.message}`);
    }
  };

  return (
    <>
      
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <ComponentCard title="Add New Hotel">
          <div className="space-y-6">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div>
              <Label>Branch</Label>
              <select
                name="branch_id"
                value={hotelData.branch_id}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
                disabled={loadingBranches}
              >
                <option value="">No Branch</option>
                {branches.length > 0 ? (
                  branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    Loading branches...
                  </option>
                )}
              </select>
              {loadingBranches && <p className="text-sm text-gray-500">Loading branches...</p>}
              {!loadingBranches && branches.length === 0 && (
                <p className="text-sm text-gray-500">Main Branch will be used if no branch is selected.</p>
              )}
            </div>

            <div>
              <Label>Name</Label>
              <Input
                type="text"
                name="name"
                value={hotelData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Label>Location (Map URL)</Label>
              <Input
                type="url"
                name="location"
                value={hotelData.location}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <Label>Address</Label>
              <Input
                type="text"
                name="address"
                value={hotelData.address}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <Label>Description</Label>
              <TextArea
                placeholder="Enter description"
                value={hotelData.description}
                onChange={(val) =>
                  setHotelData((prev) => ({ ...prev, description: val }))
                }
              />
            </div>

            <div>
              <Label>Facilities (comma-separated)</Label>
              <Input
                type="text"
                name="facilities"
                placeholder="WiFi, AC, Parking"
                value={hotelData.facilities}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <Label>Contact Email</Label>
              <Input
                type="email"
                name="contact_email"
                value={hotelData.contact_email}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <Label>Contact Phone</Label>
              <Input
                type="text"
                name="contact_phone"
                value={hotelData.contact_phone}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <Label>Website</Label>
              <Input
                type="url"
                name="website"
                value={hotelData.website}
                onChange={handleInputChange}
              />
            </div>

            <div>
              <Label>Is Verified</Label>
              <input
                type="checkbox"
                name="is_verified"
                checked={hotelData.is_verified}
                onChange={handleInputChange}
                className="h-4 w-4"
              />
            </div>

            <div>
              <Label>Is Active</Label>
              <input
                type="checkbox"
                name="is_active"
                checked={hotelData.is_active}
                onChange={handleInputChange}
                className="h-4 w-4"
              />
            </div>

            <div>
              <Label>Main Image</Label>
              <FileInput onChange={handleMainImageChange} />
            </div>

            <div>
              <Label>Gallery Images</Label>
              <FileInput multiple onChange={handleGalleryImagesChange} />
              {galleryImages.length > 0 && (
                <p className="mt-1 text-sm text-gray-600">
                  {galleryImages.length} image{galleryImages.length > 1 ? "s" : ""} selected
                </p>
              )}
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button
                type="submit"
                className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
              >
                Submit Hotel
              </button>
            </div>
          </div>
        </ComponentCard>
      </form>
    </>
  );
}