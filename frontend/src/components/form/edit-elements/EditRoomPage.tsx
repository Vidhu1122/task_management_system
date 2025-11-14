"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { X, Plus } from "lucide-react";
import Label from "../Label";
import Input from "../input/InputField";
import TextArea from "../input/TextArea";
import toast from "react-hot-toast";
import { getToken } from "@/lib/auth";

interface GalleryImage {
  id: number;
  image: string;
}

interface Room {
  id: number;
  hotel?: { id: number; name: string };
  room_type: string;
  name: string;
  description: string;
  price: string;
  availability: boolean;
  max_occupancy: string;
  facilities: string;
  is_active: boolean;
  image: string;
  gallery: GalleryImage[];
}

export default function EditRoomPage() {
  const { id } = useParams();
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [roomData, setRoomData] = useState({
    hotel_id: "",
    room_type: "single",
    name: "",
    description: "",
    price: "",
    availability: true,
    max_occupancy: "1",
    facilities: "",
    is_active: true,
    clear_gallery: false,
  });
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [existingMainImage, setExistingMainImage] = useState<string | null>(null);
  const [existingGalleryImages, setExistingGalleryImages] = useState<string[]>([]);
  const [hotels, setHotels] = useState<{ id: number; name: string }[]>([]);
  const [loadingHotels, setLoadingHotels] = useState(true);
  const isFetchingRoom = useRef(false);
  const isFetchingHotels = useRef(false);
  const isSubmitting = useRef(false);

  useEffect(() => {
    const fetchRoom = async () => {
      if (isFetchingRoom.current) return;
      isFetchingRoom.current = true;

      const loadingToast = toast.loading("Fetching room details...");
      try {
        const token = await getToken();
        const res = await fetch(`/api/Room/${id}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || "Failed to fetch room");
        }
        const data = await res.json();
        setRoom(data);

        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
        if (!backendUrl || typeof backendUrl !== "string" || !backendUrl.trim()) {
          throw new Error("Backend URL configuration error");
        }

        const baseUrl = backendUrl.endsWith('/') ? backendUrl : `${backendUrl}/`;

        if (data.image && typeof data.image === "string" && data.image.trim()) {
          const mainImageUrl = `${baseUrl}${data.image.replace(/^\/+/, '')}`;
          setExistingMainImage(mainImageUrl);
        }
        if (Array.isArray(data.gallery)) {
          const validGalleryImages = data.gallery
            .filter((g: GalleryImage) => g.image && typeof g.image === "string" && g.image.trim())
            .map((g: GalleryImage) => `${baseUrl}${g.image.replace(/^\/+/, '')}`);
          setExistingGalleryImages(validGalleryImages);
        }

        setRoomData({
          hotel_id: data.hotel?.id || "",
          room_type: data.room_type || "single",
          name: data.name || "",
          description: data.description || "",
          price: data.price || "",
          availability: data.availability ?? true,
          max_occupancy: data.max_occupancy || "1",
          facilities: data.facilities || "",
          is_active: data.is_active ?? true,
          clear_gallery: false,
        });
        toast.success("Room details loaded", { id: loadingToast });
      } catch (error: any) {
        toast.error(error.message || "Internal server error", { id: loadingToast });
        console.error("Error fetching room:", error);
      } finally {
        setLoading(false);
        isFetchingRoom.current = false;
      }
    };

    const fetchHotels = async () => {
      if (isFetchingHotels.current) return;
      isFetchingHotels.current = true;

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
      } catch (err: any) {
        toast.error(err.message || "Internal server error", { id: loadingToast });
        console.error("Error fetching hotels:", err);
      } finally {
        setLoadingHotels(false);
        isFetchingHotels.current = false;
      }
    };

    if (id) {
      fetchRoom();
      fetchHotels();
    }

    return () => {
      toast.dismiss();
    };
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
    setRoomData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting.current) return;
    isSubmitting.current = true;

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

    const formData = new FormData();
    Object.entries(roomData).forEach(([key, value]) => {
      if (value !== "" && value != null) {
        formData.append(key, value.toString());
      }
    });

    if (mainImage) formData.append("image", mainImage);
    galleryImages.forEach((img) => formData.append("gallery_input", img));
    if (existingMainImage === null && !mainImage) formData.append("remove_image", "true");
    if (roomData.clear_gallery || (existingGalleryImages.length === 0 && galleryImages.length === 0))
      formData.append("clear_gallery", "true");

    const loadingToast = toast.loading("Updating room...");
    try {
      const token = await getToken();
      const res = await fetch(`/api/Room/${id}`, {
        method: "PUT",
        body: formData,
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to update room");
      }

      const result = await res.json();
      toast.success("Room updated successfully", { id: loadingToast });
      router.push("/room-lists");
    } catch (error: any) {
      toast.error(error.message || "Internal server error", { id: loadingToast });
      console.error("Submission error:", error);
    } finally {
      isSubmitting.current = false;
    }
  };

  const handleCancel = () => {
    router.push("/room-lists");
  };

  if (loading) return <p className="p-6 text-gray-700 dark:text-gray-300">Loading...</p>;
  if (!room) return <p className="p-6 text-gray-700 dark:text-gray-300">Room not found</p>;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">{room.name || room.room_type}</h1>

      {/* Main Image */}
      <div>
        <p className="font-semibold mb-2">Main Image:</p>
        {existingMainImage ? (
          <div className="relative inline-block">
            <Image
              src={existingMainImage}
              width={400}
              height={300}
              alt={room.name || room.room_type}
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
          {loadingHotels && <p className="text-sm text-gray-500">Loading hotels...</p>}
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
            <Label>Clear Existing Gallery Images</Label>
            <input
              type="checkbox"
              name="clear_gallery"
              checked={roomData.clear_gallery}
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
              Update Room
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}