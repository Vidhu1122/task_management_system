// AddDestinationForm.tsx
"use client";

import React, { useEffect, useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import FileInput from "../input/FileInput";
import Label from "../Label";
import TextArea from "../input/TextArea";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "react-hot-toast";

interface AddDestinationFormProps {
  editMode?: boolean;
  initialData?: any;
}

export default function AddDestinationForm({
  editMode = false,
  initialData,
}: AddDestinationFormProps) {
  const [destinationData, setDestinationData] = useState({
    main_destination_city: "",
    main_destination_state: "",
    main_destination_country: "",
    main_destination_heading: "",
    main_destination_description: "",
    destination_highlight_description: "",
    latitude: "",
    longitude: "",
    map_link: "",
    highlight_heading: "",
    highlight_description: "",
    best_visit_time: "",
    avg_cost: "",
    activity_id: "",
    is_active: true,
    order: "0",
    weather: "",
    currency: "",
    travel_type: "Honeymoon", // Updated default
    kind_of_destination: "",
  });

  const [mainImage, setMainImage] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [highlightImages, setHighlightImages] = useState<File[]>([]);
  const [highlightImagePreviews, setHighlightImagePreviews] = useState<string[]>([]);
  const [existingMainImage, setExistingMainImage] = useState<string | null>(null);
  const [existingHighlightImages, setExistingHighlightImages] = useState<{ id: number; image: string }[]>([]);
  const [activities, setActivities] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const destinationTypes = [
    { value: "beach", label: "Beach" },
    { value: "mountain", label: "Mountain" },
    { value: "city", label: "City" },
    { value: "island", label: "Island" },
    { value: "desert", label: "Desert" },
    { value: "countryside", label: "Countryside" },
    { value: "forest", label: "Forest" },
    { value: "historical", label: "Historical" },
    { value: "adventure", label: "Adventure" },
    { value: "wildlife", label: "Wildlife / Safari" },
    // Fix typo in label
    { value: "kind_of_destination", label: "Kind of Destination" },
  ];

  // Fetch activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await fetch("/api/activities", {
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) {
          throw new Error("Failed to fetch activities");
        }
        const data = await response.json();
        setActivities(data);
      } catch (err: any) {
        console.error("Error fetching activities:", err);
        setError("Failed to load activities");
        toast.error("Failed to load activities");
      }
    };
    fetchActivities();
  }, []);

  // Preload initial data
  useEffect(() => {
    if (editMode && initialData) {
      setDestinationData({
        main_destination_city: initialData.main_destination_city || "",
        main_destination_state: initialData.main_destination_state || "",
        main_destination_country: initialData.main_destination_country || "",
        main_destination_heading: initialData.main_destination_heading || "",
        main_destination_description: initialData.main_destination_description || "",
        destination_highlight_description: initialData.destination_highlight_description || "",
        latitude: initialData.latitude?.toString() || "",
        longitude: initialData.longitude?.toString() || "",
        map_link: initialData.map_link || "",
        highlight_heading: initialData.highlight_heading || "",
        highlight_description: initialData.highlight_description || "",
        best_visit_time: initialData.best_visit_time || "",
        avg_cost: initialData.avg_cost?.toString() || "",
        activity_id: initialData.activities?.id?.toString() || "",
        is_active: initialData.is_active ?? true,
        order: initialData.order?.toString() || "0",
        weather: initialData.weather || "",
        currency: initialData.currency || "",
        travel_type: initialData.travel_type || "Honeymoon",
        kind_of_destination: initialData.kind_of_destination || "",
      });
      setExistingMainImage(initialData.main_destination_image_url || null);
      setExistingHighlightImages(
        initialData.highlight_images_data?.map((img: any) => ({
          id: img.id,
          image: img.image,
        })) || []
      );
    }
  }, [editMode, initialData]);

  // Clean up previews
  useEffect(() => {
    return () => {
      if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
      highlightImagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [mainImagePreview, highlightImagePreviews]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setDestinationData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    console.log("Main Image selected:", file ? file.name : "No file selected");
    setMainImage(file);
    if (file) {
      setMainImagePreview(URL.createObjectURL(file));
      setExistingMainImage(null);
    } else {
      setMainImagePreview(null);
    }
  };

  const handleHighlightImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    console.log("Highlight Images selected:", files.map(f => f.name).join(", ") || "No files selected");
    setHighlightImages((prev) => [...prev, ...files]);
    setHighlightImagePreviews((prev) => [
      ...prev,
      ...files.map((file) => URL.createObjectURL(file)),
    ]);
  };

  const removeHighlightImage = (index: number) => {
    setHighlightImages((prev) => prev.filter((_, i) => i !== index));
    setHighlightImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingHighlightImage = (index: number) => {
    setExistingHighlightImages((prev) => prev.filter((_, i) => i !== index));
  };

  const clearHighlightImages = () => {
    setHighlightImages([]);
    setHighlightImagePreviews([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();

    Object.entries(destinationData).forEach(([key, value]) => {
      if (key === "is_active") {
        formData.append(key, value ? "true" : "false");
      } else if (value !== "") {
        formData.append(key, value.toString());
      }
    });

    if (mainImage) {
      console.log("Appending main_destination_image:", mainImage.name);
      formData.append("main_destination_image", mainImage);
    }

    highlightImages.forEach((file, index) => {
      console.log(`Appending highlight_images[${index}]:`, file.name);
      formData.append(`highlight_images[${index}]`, file);
    });

    if (editMode && existingHighlightImages.length > 0) {
      formData.append("existing_highlight_images", JSON.stringify(existingHighlightImages.map(img => img.id)));
    }

    try {
      const url = editMode && initialData?.id 
        ? `/api/destinations/${initialData.id}` 
        : "/api/destinations";
      const method = editMode ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(JSON.stringify(errorData.error, null, 2) || "Failed to submit destination");
      }

      toast.success(editMode ? "Destination updated successfully!" : "Destination added successfully!");
      router.push("/destination-lists?refresh=true");
    } catch (error: any) {
      console.error("Submission error:", error.message);
      setError(error.message);
      toast.error(`Error: ${error.message}`);
    }
  };

  const handleCancel = () => {
    router.push("/destination-lists");
  };

  return (
    <>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <ComponentCard title={editMode ? "Edit Destination" : "Add New Destination"}>
          <div className="space-y-6">
            {error && (
              <div className="text-red-500 text-sm whitespace-pre-wrap">{error}</div>
            )}
            <div>
              <Label>City</Label>
              <Input
                type="text"
                name="main_destination_city"
                value={destinationData.main_destination_city}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>State</Label>
              <Input
                type="text"
                name="main_destination_state"
                value={destinationData.main_destination_state}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Country</Label>
              <Input
                type="text"
                name="main_destination_country"
                value={destinationData.main_destination_country}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Heading</Label>
              <Input
                type="text"
                name="main_destination_heading"
                value={destinationData.main_destination_heading}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Main Description</Label>
              <TextArea
                placeholder="Enter main description"
                value={destinationData.main_destination_description}
                onChange={(val) =>
                  setDestinationData((prev) => ({ ...prev, main_destination_description: val }))
                }
              />
            </div>
            <div>
              <Label>Highlight Description</Label>
              <TextArea
                placeholder="Enter highlight description"
                value={destinationData.destination_highlight_description}
                onChange={(val) =>
                  setDestinationData((prev) => ({ ...prev, destination_highlight_description: val }))
                }
              />
            </div>
            <div>
              <Label>Latitude</Label>
              <Input
                type="number"
                name="latitude"
                value={destinationData.latitude}
                onChange={handleInputChange}
                step={0.000001}
              />
            </div>
            <div>
              <Label>Longitude</Label>
              <Input
                type="number"
                name="longitude"
                value={destinationData.longitude}
                onChange={handleInputChange}
                step={0.000001}
              />
            </div>
            <div>
              <Label>Map Link</Label>
              <Input
                type="url"
                name="map_link"
                value={destinationData.map_link}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Highlight Heading</Label>
              <Input
                type="text"
                name="highlight_heading"
                value={destinationData.highlight_heading}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Highlight Description</Label>
              <TextArea
                placeholder="Enter highlight description"
                value={destinationData.highlight_description}
                onChange={(val) =>
                  setDestinationData((prev) => ({ ...prev, highlight_description: val }))
                }
              />
            </div>
            <div>
              <Label>Best Time to Visit</Label>
              <TextArea
                placeholder="Enter best time to visit"
                value={destinationData.best_visit_time}
                onChange={(val) =>
                  setDestinationData((prev) => ({ ...prev, best_visit_time: val }))
                }
              />
            </div>
            <div>
              <Label>Average Cost</Label>
              <Input
                type="number"
                name="avg_cost"
                value={destinationData.avg_cost}
                onChange={handleInputChange}
                step={0.01}
              />
            </div>
            <div>
              <Label>Activity</Label>
              <select
                name="activity_id"
                value={destinationData.activity_id}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select an Activity (Optional)</option>
                {activities.map((activity) => (
                  <option key={activity.id} value={activity.id}>
                    {activity.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Weather URL</Label>
              <Input
                type="url"
                name="weather"
                value={destinationData.weather}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Currency</Label>
              <Input
                type="text"
                name="currency"
                value={destinationData.currency}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Travel Type</Label>
              <select
                name="travel_type"
                value={destinationData.travel_type}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="Honeymoon">Honey Moon</option>
                <option value="Adventure">Adventure</option>
                <option value="Family">Family</option>
                <option value="Nature">Nature</option>
              </select>
            </div>
            <div>
              <Label>Kind of Destination</Label>
              <select
                name="kind_of_destination"
                value={destinationData.kind_of_destination}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select a Destination Type (Optional)</option>
                {destinationTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Is Active</Label>
              <input
                type="checkbox"
                name="is_active"
                checked={destinationData.is_active}
                onChange={handleInputChange}
                className="h-4 w-4"
              />
            </div>
            <div>
              <Label>Order</Label>
              <Input
                type="number"
                name="order"
                value={destinationData.order}
                onChange={handleInputChange}
                min="0"
              />
            </div>
            <div>
              <Label>Main Image</Label>
              {existingMainImage && !mainImage && (
                <div className="mb-2">
                  <p className="text-sm text-gray-600">Current Image:</p>
                  <Image
                    src={existingMainImage}
                    width={100}
                    height={100}
                    alt="Current Main Image"
                    className="object-cover rounded-md"
                    onError={() => console.error("Failed to load main image:", existingMainImage)}
                  />
                </div>
              )}
              {mainImagePreview && (
                <div className="mb-2">
                  <p className="text-sm text-gray-600">Selected Main Image Preview:</p>
                  <Image
                    src={mainImagePreview}
                    width={100}
                    height={100}
                    alt="Main Image Preview"
                    className="object-cover rounded-md"
                  />
                </div>
              )}
              <FileInput onChange={handleMainImageChange} />
              {mainImage && <p className="text-sm text-gray-600">Selected: {mainImage.name}</p>}
            </div>
            <div>
              <Label>Highlight Images (Multiple)</Label>
              {existingHighlightImages.length > 0 && (
                <div className="mb-2">
                  <p className="text-sm text-gray-600">Current Highlight Images:</p>
                  <div className="flex flex-wrap gap-2">
                    {existingHighlightImages.map((img, index) => (
                      <div key={img.id} className="relative">
                        <Image
                          src={img.image}
                          width={100}
                          height={100}
                          alt={`Highlight Image ${index + 1}`}
                          className="object-cover rounded-md"
                          onError={() => console.error(`Failed to load highlight image ${index}:`, img.image)}
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingHighlightImage(index)}
                          className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {highlightImagePreviews.length > 0 && (
                <div className="mb-2">
                  <p className="text-sm text-gray-600">Selected Highlight Images Preview:</p>
                  <div className="flex flex-wrap gap-2">
                    {highlightImagePreviews.map((url, index) => (
                      <div key={index} className="relative">
                        <Image
                          src={url}
                          width={100}
                          height={100}
                          alt={`Highlight Image Preview ${index + 1}`}
                          className="object-cover rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => removeHighlightImage(index)}
                          className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={clearHighlightImages}
                    className="mt-2 px-3 py-1 text-sm text-white bg-red-600 rounded hover:bg-red-700"
                  >
                    Clear Highlight Images
                  </button>
                </div>
              )}
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleHighlightImagesChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              />
              {highlightImages.length > 0 && (
                <p className="text-sm text-gray-600">
                  Selected: {highlightImages.map(f => f.name).join(", ")}
                </p>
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
                {editMode ? "Update Destination" : "Submit Destination"}
              </button>
            </div>
          </div>
        </ComponentCard>
      </form>
    </>
  );
}