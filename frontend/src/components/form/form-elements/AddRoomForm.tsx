"use client";

import React, { useState, useEffect, useRef } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import FileInput from "../input/FileInput";
import Label from "../Label";
import TextArea from "../input/TextArea";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { getToken } from "@/lib/auth";

export default function AddRoomForm() {
  const [roomData, setRoomData] = useState({
    hotel_id: "",
    room_type: "single",
    name: "",
    description: "",
    price: "",
    availability: true,
    max_occupancy: "1",
    min_occupancy: "1", // Added min_occupancy
    facilities: "",
    is_active: true,
  });
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [hotels, setHotels] = useState<{ id: number; name: string }[]>([]);
  const [loadingHotels, setLoadingHotels] = useState(true);
  const router = useRouter();
  const isFetching = useRef(false);
  const isSubmitting = useRef(false);

  useEffect(() => {
    const fetchHotels = async () => {
      if (isFetching.current) return;
      isFetching.current = true;

      const loadingToast = toast.loading("Fetching hotels...");
      try {
        const token = await getToken();
        const res = await fetch("/api/Hotel", {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch hotels");
        }
        const data = await res.json();
        if (data.message === "No hotels found") {
          setHotels([]);
          toast.success("No hotels found", { id: loadingToast });
        } else {
          setHotels(data);
          toast.success("Hotels loaded successfully", { id: loadingToast });
        }
        setLoadingHotels(false);
      } catch (err: any) {
        toast.error(err.message || "Internal server error", { id: loadingToast });
        console.error("Error fetching hotels:", err);
        setLoadingHotels(false);
      } finally {
        isFetching.current = false;
      }
    };
    fetchHotels();

    return () => {
      toast.dismiss();
    };
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setRoomData((prev) => ({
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
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting.current) return;
    isSubmitting.current = true;

    // Frontend validation
    if (!roomData.hotel_id) {
      toast.error("Hotel selection is required");
      isSubmitting.current = false;
      return;
    }
    if (!roomData.room_type) {
      toast.error("Room type is required");
      isSubmitting.current = false;
      return;
    }
    if (!roomData.price || parseFloat(roomData.price) <= 0) {
      toast.error("Valid price is required");
      isSubmitting.current = false;
      return;
    }
    if (!roomData.max_occupancy || parseInt(roomData.max_occupancy) <= 0) {
      toast.error("Valid max occupancy is required");
      isSubmitting.current = false;
      return;
    }
    if (!roomData.min_occupancy || parseInt(roomData.min_occupancy) <= 0) {
      toast.error("Valid min occupancy is required");
      isSubmitting.current = false;
      return;
    }
    if (parseInt(roomData.min_occupancy) > parseInt(roomData.max_occupancy)) {
      toast.error("Min occupancy cannot exceed max occupancy");
      isSubmitting.current = false;
      return;
    }

    const formData = new FormData();
    Object.entries(roomData).forEach(([key, value]) => {
      if (value !== "" && value != null) {
        formData.append(key, value.toString());
      }
    });

    if (mainImage) formData.append("image", mainImage);
    galleryImages.forEach((img) => formData.append("gallery_input", img));

    const loadingToast = toast.loading("Submitting room...");
    try {
      const token = await getToken();
      const res = await fetch("/api/Room", {
        method: "POST",
        body: formData,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      const result = await res.json();
      if (res.ok) {
        toast.success("Room added successfully", { id: loadingToast });
        setRoomData({
          hotel_id: "",
          room_type: "single",
          name: "",
          description: "",
          price: "",
          availability: true,
          max_occupancy: "1",
          min_occupancy: "1", // Reset min_occupancy
          facilities: "",
          is_active: true,
        });
        setMainImage(null);
        setGalleryImages([]);
        router.push("/room-lists");
      } else {
        console.error("Error creating room:", result);
        // Handle both {errors: {...}} and {error: {...}}
        const errors = result.errors || (result.error && (typeof result.error === "string" ? { non_field_errors: [result.error] } : result.error));
        if (errors) {
          Object.entries(errors).forEach(([field, errorArray]) => {
            const errorText = Array.isArray(errorArray) ? errorArray.join(", ") : errorArray;
            toast.error(`${field}: ${errorText}`, { id: loadingToast });
          });
        } else {
          toast.error(result.message || result.error || "Failed to add room", { id: loadingToast });
        }
      }
    } catch (error: any) {
      toast.error(error.message || "Internal server error", { id: loadingToast });
      console.error("Submission error:", error);
    } finally {
      isSubmitting.current = false;
    }
  };

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data">
      <ComponentCard title="Add New Room">
        <div className="space-y-6">
          <div>
            <Label>Hotel</Label>
            <select
              name="hotel_id"
              value={roomData.hotel_id}
              onChange={handleInputChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
              disabled={loadingHotels}
              required
            >
              <option value="">Select Hotel</option>
              {hotels.length > 0 ? (
                hotels.map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name}
                  </option>
                ))
              ) : (
                <option value="" disabled>
                  No hotels available
                </option>
              )}
            </select>
            {loadingHotels && <p className="text-sm text-gray-500">Loading hotels...</p>}
            {!loadingHotels && hotels.length === 0 && (
              <p className="text-sm text-gray-500">No hotels available. Please create a hotel first.</p>
            )}
          </div>

          <div>
            <Label>Room Type</Label>
            <select
              name="room_type"
              value={roomData.room_type}
              onChange={handleInputChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
              required
            >
              <option value="single">Single</option>
              <option value="double">Double</option>
              <option value="suite">Suite</option>
              <option value="deluxe">Deluxe</option>
              <option value="family">Family</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <Label>Name</Label>
            <Input
              type="text"
              name="name"
              value={roomData.name}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Description</Label>
            <TextArea
              placeholder="Enter description"
              value={roomData.description}
              onChange={(val) =>
                setRoomData((prev) => ({ ...prev, description: val }))
              }
            />
          </div>

          <div>
            <Label>Price</Label>
            <Input
              type="number"
              name="price"
              value={roomData.price}
              onChange={handleInputChange}
              required
            />
          </div>

          <div>
            <Label>Availability</Label>
            <input
              type="checkbox"
              name="availability"
              checked={roomData.availability}
              onChange={handleInputChange}
              className="h-4 w-4"
            />
          </div>

          <div>
            <Label>Max Occupancy</Label>
            <Input
              type="number"
              name="max_occupancy"
              value={roomData.max_occupancy}
              onChange={handleInputChange}
              min="1"
              required
            />
          </div>

          <div>
            <Label>Min Occupancy</Label>
            <Input
              type="number"
              name="min_occupancy"
              value={roomData.min_occupancy}
              onChange={handleInputChange}
              min="1"
              required
            />
          </div>

          <div>
            <Label>Facilities (comma-separated)</Label>
            <Input
              type="text"
              name="facilities"
              placeholder="WiFi, TV, Minibar"
              value={roomData.facilities}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Is Active</Label>
            <input
              type="checkbox"
              name="is_active"
              checked={roomData.is_active}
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
              type="button"
              onClick={() => router.push("/room-lists")}
              className="px-4 py-2 text-white bg-gray-600 rounded hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
            >
              Submit Room
            </button>
          </div>
        </div>
      </ComponentCard>
    </form>
  );
}