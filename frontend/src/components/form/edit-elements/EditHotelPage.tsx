"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { X, Plus } from "lucide-react";
import Label from "../Label";
import Input from "../input/InputField";
import TextArea from "../input/TextArea";
import toast from "react-hot-toast";

interface GalleryImage {
  image: string;
}

interface Branch {
  id: number;
  name: string;
}

export default function EditHotelPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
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
    clear_gallery: false,
  });

  // Image states
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [existingMainImage, setExistingMainImage] = useState<string | null>(null);
  const [existingGalleryImages, setExistingGalleryImages] = useState<string[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(true);

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        const res = await fetch(`/api/Hotel/${id}`, {});
        if (!res.ok) throw new Error("Failed to fetch hotel");
        const data = await res.json();
        setHotel(data);

        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        if (!backendUrl || typeof backendUrl !== "string" || !backendUrl.trim()) {
          console.error("NEXT_PUBLIC_BACKEND_URL is not set or invalid:", backendUrl);
          setError("Backend URL configuration error.");
          toast.error("Backend URL configuration error.");
          return;
        }

        const baseUrl = backendUrl.endsWith('/') ? backendUrl : `${backendUrl}/`;

        if (data.main_image && typeof data.main_image === "string" && data.main_image.trim()) {
          const mainImageUrl = `${baseUrl}${data.main_image.replace(/^\/+/, '')}`;
          console.log("Constructed main image URL:", mainImageUrl);
          setExistingMainImage(mainImageUrl);
        }
        if (Array.isArray(data.gallery)) {
          const validGalleryImages = data.gallery
            .filter((g: GalleryImage) => g.image && typeof g.image === "string" && g.image.trim())
            .map((g: GalleryImage) => {
              const galleryImageUrl = `${baseUrl}${g.image.replace(/^\/+/, '')}`;
              console.log("Constructed gallery image URL:", galleryImageUrl);
              return galleryImageUrl;
            });
          setExistingGalleryImages(validGalleryImages);
        }

        setHotelData({
          branch_id: data.branch ? String(data.branch.id) : "",
          name: data.name || "",
          location: data.location || "",
          address: data.address || "",
          description: data.description || "",
          facilities: data.facilities || "",
          contact_email: data.contact_email || "",
          contact_phone: data.contact_phone || "",
          website: data.website || "",
          is_verified: data.is_verified || false,
          is_active: data.is_active ?? true,
          clear_gallery: false,
        });
      } catch (error) {
        console.error("Error fetching hotel:", error);
        setError("Failed to load hotel data. Please try again.");
        toast.error("Failed to load hotel data");
      } finally {
        setLoading(false);
      }
    };

    const fetchBranches = async () => {
      try {
        setLoadingBranches(true);
        const res = await fetch("/api/Branch", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (!res.ok) throw new Error("Failed to fetch branches");
        const data = await res.json();
        setBranches(data);
      } catch (err) {
        console.error("Error fetching branches:", err);
        setError("Failed to load branches. Please try again.");
        toast.error("Failed to load branches");
      } finally {
        setLoadingBranches(false);
      }
    };

    if (id) {
      fetchHotel();
      fetchBranches();
    }
  }, [id]);

  const removeMainImage = () => setExistingMainImage(null);
  const removeGalleryImage = (url: string) => {
    setExistingGalleryImages((prev) => prev.filter((img) => img !== url));
  };

  const handleMainImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setMainImage(e.target.files[0]);
      setExistingMainImage(null);
    }
  };

  const handleGalleryImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setGalleryImages((prev) => [...prev, ...filesArray]);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setHotelData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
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
    if (existingMainImage === null && !mainImage) formData.append("remove_main_image", "true");
    if (hotelData.clear_gallery || (existingGalleryImages.length === 0 && galleryImages.length === 0))
      formData.append("clear_gallery", "true");

    console.log("FormData entries:");
    for (let [key, value] of formData.entries()) {
      console.log(`${key}: ${value}`);
    }

    try {
      const res = await fetch(`/api/Hotel/${id}`, {
        method: "PUT",
        body: formData,
        
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error("Error response:", errorData);
        throw new Error(JSON.stringify(errorData, null, 2));
      }

      const result = await res.json();
      console.log("Success:", result);
      toast.success("Hotel updated successfully!");
      window.location.href = "/hotel-lists";
    } catch (error: any) {
      console.error("Submission error:", error.message);
      setError(`Failed to update hotel: ${error.message}`);
      toast.error(`Failed to update hotel: ${error.message}`);
    }
  };

  const handleCancel = () => {
    window.location.href = "/hotel-lists";
  };

  if (loading) return <p>Loading...</p>;
  if (!hotel) return <p>Hotel not found</p>;

  return (
    <>
      
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-semibold">{hotel.name}</h1>
        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* Main Image */}
        <div>
          <p className="font-semibold mb-2">Main Image:</p>
          {existingMainImage ? (
            <div className="relative inline-block">
              <Image
                src={existingMainImage}
                width={400}
                height={300}
                alt={hotel.name}
                className="rounded object-cover"
                unoptimized
                onError={(e) => console.error(`Failed to load main image: ${existingMainImage}`, e)}
              />
              <button
                onClick={removeMainImage}
                className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label className="inline-block cursor-pointer">
              <div className="w-40 h-40 flex items-center justify-center border rounded bg-gray-100">
                <Plus size={24} />
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleMainImageAdd} />
            </label>
          )}
          {mainImage && (
            <div className="mt-2">
              <img
                src={URL.createObjectURL(mainImage)}
                alt="New Main Preview"
                className="w-40 h-40 rounded object-cover"
              />
            </div>
          )}
        </div>

        {/* Gallery Images */}
        <div>
          <p className="font-semibold mb-2">Gallery:</p>
          <div className="flex flex-wrap gap-4">
            {existingGalleryImages.map((img, index) => (
              <div key={index} className="relative inline-block">
                <Image
                  src={img}
                  width={200}
                  height={150}
                  alt={`Gallery ${index + 1}`}
                  className="rounded-md object-cover"
                  unoptimized
                  onError={(e) => console.error(`Failed to load gallery image: ${img}`, e)}
                />
                <button
                  onClick={() => removeGalleryImage(img)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
            <label className="inline-block cursor-pointer">
              <div className="w-[200px] h-[150px] flex items-center justify-center border rounded bg-gray-100">
                <Plus size={24} />
              </div>
              <input
                type="file"
                multiple
                className="hidden"
                accept="image/*"
                onChange={handleGalleryImageAdd}
              />
            </label>
          </div>
          {galleryImages.length > 0 && (
            <div className="flex flex-wrap gap-4 mt-2">
              {galleryImages.map((img, idx) => (
                <img
                  key={idx}
                  src={URL.createObjectURL(img)}
                  alt={`Preview ${idx}`}
                  className="w-[200px] h-[150px] rounded object-cover"
                />
              ))}
            </div>
          )}
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <div className="space-y-6">
            {loadingBranches && <p className="text-sm text-gray-500">Loading branches...</p>}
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
                    No branches available
                  </option>
                )}
              </select>
              {!loadingBranches && branches.length === 0 && (
                <p className="text-sm text-gray-500">Main Branch will be used if no branch is selected.</p>
              )}
              {hotelData.branch_id && branches.find((b) => b.id === Number(hotelData.branch_id)) && (
                <p className="text-sm text-gray-500 mt-1">
                  Current Branch: {branches.find((b) => b.id === Number(hotelData.branch_id))?.name}
                </p>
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
              <Label>Clear Existing Gallery Images</Label>
              <input
                type="checkbox"
                name="clear_gallery"
                checked={hotelData.clear_gallery}
                onChange={handleInputChange}
                className="h-4 w-4"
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
                Update Hotel
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}