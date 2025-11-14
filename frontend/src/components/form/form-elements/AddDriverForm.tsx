"use client";

import React, { useEffect, useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import FileInput from "../input/FileInput";
import Label from "../Label";
import TextArea from "../input/TextArea";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast"; // Import toast
import { getToken } from "@/lib/auth"; // Add getToken for authentication

interface AddDriverFormProps {
  editMode?: boolean;
  initialData?: any;
}

export default function AddDriverForm({
  editMode = false,
  initialData,
}: AddDriverFormProps) {
  const [driverData, setDriverData] = useState({
    name: "",
    phone_number: "",
    email: "",
    license_number: "",
    license_expiry: "",
    address: "",
    aadhar_number: "",
    is_verified: false,
    is_active: true,
    total_rides: "0",
  });
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [aadharDocument, setAadharDocument] = useState<File | null>(null);
  const [policeVerification, setPoliceVerification] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const router = useRouter();

  useEffect(() => {
    if (editMode && initialData) {
      setDriverData({
        name: initialData.name || "",
        phone_number: initialData.phone_number || "",
        email: initialData.email || "",
        license_number: initialData.license_number || "",
        license_expiry: initialData.license_expiry || "",
        address: initialData.address || "",
        aadhar_number: initialData.aadhar_number || "",
        is_verified: initialData.is_verified ?? false,
        is_active: initialData.is_active ?? true,
        total_rides: initialData.total_rides?.toString() || "0",
      });
    }
  }, [editMode, initialData]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setDriverData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setProfileImage(file);
    setErrors((prev) => ({ ...prev, profile_image: "" }));
  };

  const handleAadharDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setAadharDocument(file);
    setErrors((prev) => ({ ...prev, aadhar_document: "" }));
  };

  const handlePoliceVerificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setPoliceVerification(file);
    setErrors((prev) => ({ ...prev, police_verification: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Basic client-side validation
    if (!driverData.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!driverData.phone_number.trim()) {
      toast.error("Phone number is required");
      return;
    }

    const formData = new FormData();
    Object.entries(driverData).forEach(([key, value]) => {
      formData.append(key, value.toString());
    });

    if (profileImage) formData.append("profile_image", profileImage);
    if (aadharDocument) formData.append("aadhar_document", aadharDocument);
    if (policeVerification) formData.append("police_verification", policeVerification);

    console.log("FormData payload:");
    for (let [key, value] of formData.entries()) {
      console.log(`${key}: ${value} (type: ${typeof value})`);
    }

    const loadingToast = toast.loading(editMode ? "Updating driver..." : "Submitting driver...");
    try {
      const token = await getToken(); // Get authentication token
      if (!token) {
        throw new Error("No authentication token found");
      }

      const url = editMode && initialData?.id ? `/api/drivers/${initialData.id}/` : "/api/drivers/";
      const method = editMode ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`, // Add auth header
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error("Error response:", errorData);
        if (errorData.error && typeof errorData.error === "object") {
          setErrors(errorData.error); // Keep server-side errors for field-specific display
          toast.error("Failed to submit driver: Please check the form", { id: loadingToast });
        } else {
          toast.error(errorData.error || "Failed to submit driver", { id: loadingToast });
        }
        return;
      }

      toast.success(editMode ? "Driver updated successfully!" : "Driver submitted successfully!", { id: loadingToast });
      router.push("/driver-lists?refresh=true");
    } catch (error: any) {
      console.error("Submission error:", error.message);
      toast.error(`Failed to submit driver: ${error.message || "Network error"}`, { id: loadingToast });
    }
  };

  const handleCancel = () => {
    router.push("/driver-lists");
  };

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data">
      <ComponentCard title={editMode ? "Edit Driver" : "Add New Driver"}>
        <div className="space-y-6">
          {errors.non_field_errors && (
            <div className="text-red-500 text-sm">{errors.non_field_errors}</div>
          )}
          <div>
            <Label>Name <span style={{ color: "red" }}>*</span></Label>
            <Input
              type="text"
              name="name"
              value={driverData.name}
              onChange={handleInputChange}
            />
            {errors.name && <div className="text-red-500 text-sm">{errors.name}</div>}
          </div>
          <div>
            <Label>Phone Number <span style={{ color: "red" }}>*</span></Label>
            <Input
              type="tel"
              name="phone_number"
              value={driverData.phone_number}
              onChange={handleInputChange}
            />
            {errors.phone_number && (
              <div className="text-red-500 text-sm">{errors.phone_number}</div>
            )}
          </div>
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              name="email"
              value={driverData.email}
              onChange={handleInputChange}
            />
            {errors.email && <div className="text-red-500 text-sm">{errors.email}</div>}
          </div>
          <div>
            <Label>License Number</Label>
            <Input
              type="text"
              name="license_number"
              value={driverData.license_number}
              onChange={handleInputChange}
            />
            {errors.license_number && (
              <div className="text-red-500 text-sm">{errors.license_number}</div>
            )}
          </div>
          <div>
            <Label>License Expiry</Label>
            <Input
              type="date"
              name="license_expiry"
              value={driverData.license_expiry}
              onChange={handleInputChange}
            />
            {errors.license_expiry && (
              <div className="text-red-500 text-sm">{errors.license_expiry}</div>
            )}
          </div>
          <div>
            <Label>Address</Label>
            <TextArea
              placeholder="Enter address"
              value={driverData.address}
              onChange={(val) =>
                setDriverData((prev) => ({ ...prev, address: val }))
              }
            />
            {errors.address && <div className="text-red-500 text-sm">{errors.address}</div>}
          </div>
          <div>
            <Label>Aadhar Number</Label>
            <Input
              type="text"
              name="aadhar_number"
              value={driverData.aadhar_number}
              onChange={handleInputChange}
            />
            {errors.aadhar_number && (
              <div className="text-red-500 text-sm">{errors.aadhar_number}</div>
            )}
          </div>
          <div>
            <Label>Is Verified</Label>
            <input
              type="checkbox"
              name="is_verified"
              checked={driverData.is_verified}
              onChange={handleInputChange}
              className="h-4 w-4"
            />
            {errors.is_verified && (
              <div className="text-red-500 text-sm">{errors.is_verified}</div>
            )}
          </div>
          <div>
            <Label>Is Active</Label>
            <input
              type="checkbox"
              name="is_active"
              checked={driverData.is_active}
              onChange={handleInputChange}
              className="h-4 w-4"
            />
            {errors.is_active && (
              <div className="text-red-500 text-sm">{errors.is_active}</div>
            )}
          </div>
          <div>
            <Label>Total Rides</Label>
            <Input
              type="number"
              name="total_rides"
              value={driverData.total_rides}
              onChange={handleInputChange}
              min="0"
            />
            {errors.total_rides && (
              <div className="text-red-500 text-sm">{errors.total_rides}</div>
            )}
          </div>
          <div>
            <Label>Profile Image</Label>
            <FileInput onChange={handleProfileImageChange} />
            {errors.profile_image && (
              <div className="text-red-500 text-sm">{errors.profile_image}</div>
            )}
          </div>
          <div>
            <Label>Aadhar Document</Label>
            <FileInput onChange={handleAadharDocumentChange} />
            {errors.aadhar_document && (
              <div className="text-red-500 text-sm">{errors.aadhar_document}</div>
            )}
          </div>
          <div>
            <Label>Police Verification Document</Label>
            <FileInput onChange={handlePoliceVerificationChange} />
            {errors.police_verification && (
              <div className="text-red-500 text-sm">{errors.police_verification}</div>
            )}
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
              {editMode ? "Update Driver" : "Submit Driver"}
            </button>
          </div>
        </div>
      </ComponentCard>
    </form>
  );
}