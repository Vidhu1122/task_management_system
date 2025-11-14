"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast"; // Import react-hot-toast

interface AddActivityFormProps {}

export default function AddActivityForm({}: AddActivityFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    location: "",
    rating: "",
    cost_per_person: "",
    start_time: "",
    end_time: "",
    is_bookable: true,
    max_participants: "",
    min_age: "",
    is_active: true,
    is_featured: false,
    duration_value: "",
    duration_unit: "",
    kind_of_destination: "",
  });
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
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
    { value: "kind_of_destination", label: "Kind of destinationther" }, // Note: Typo kept as is
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSingleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMainImage(file);
      toast.success("Banner image selected successfully!");
    } else {
      setMainImage(null);
    }
  };

  const handleRemoveImage = () => {
    setMainImage(null);
    toast.success("Banner image removed!");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        data.append(key, value.toString());
      }
    });
    if (mainImage) {
      data.append("banner_image", mainImage);
    }
    try {
      const response = await axios.post("/api/activities", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess("Activity added successfully!");
      toast.success("Activity added successfully!");
      setFormData({
        name: "",
        description: "",
        location: "",
        rating: "",
        cost_per_person: "",
        start_time: "",
        end_time: "",
        is_bookable: true,
        max_participants: "",
        min_age: "",
        is_active: true,
        is_featured: false,
        duration_value: "",
        duration_unit: "",
        kind_of_destination: "",
      });
      setMainImage(null);
      router.push("/list-activity");
    } catch (err) {
      const errorMessage = "Failed to add activity. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
      console.error(err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-md rounded-lg">
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-red-500 text-sm">{error}</div>}
        {success && <div className="text-green-500 text-sm">{success}</div>}

        <div>
          <label className="block text-sm font-medium text-gray-700">Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Activity Name"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Description"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={4}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Location URL</label>
          <input
            name="location"
            type="url"
            value={formData.location}
            onChange={handleInputChange}
            placeholder="https://example.com"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Rating (1-5)</label>
          <input
            name="rating"
            type="number"
            min="1"
            max="5"
            value={formData.rating}
            onChange={handleInputChange}
            placeholder="Rating"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Cost Per Person</label>
          <input
            name="cost_per_person"
            type="number"
            step="0.01"
            value={formData.cost_per_person}
            onChange={handleInputChange}
            placeholder="Cost Per Person"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Duration Value</label>
          <input
            name="duration_value"
            type="number"
            value={formData.duration_value}
            onChange={handleInputChange}
            placeholder="Duration Value"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Duration Unit</label>
          <select
            name="duration_unit"
            value={formData.duration_unit}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Unit</option>
            <option value="days">Days</option>
            <option value="hours">Hours</option>
            <option value="minutes">Minutes</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Kind of Destination</label>
          <select
            name="kind_of_destination"
            value={formData.kind_of_destination}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
          <label className="block text-sm font-medium text-gray-700">Start Time</label>
          <input
            name="start_time"
            type="datetime-local"
            value={formData.start_time}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">End Time</label>
          <input
            name="end_time"
            type="datetime-local"
            value={formData.end_time}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Max Participants</label>
          <input
            name="max_participants"
            type="number"
            value={formData.max_participants}
            onChange={handleInputChange}
            placeholder="Max Participants"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Minimum Age</label>
          <input
            name="min_age"
            type="number"
            value={formData.min_age}
            onChange={handleInputChange}
            placeholder="Minimum Age"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="flex space-x-4">
          <label className="flex items-center">
            <input
              name="is_bookable"
              type="checkbox"
              checked={formData.is_bookable}
              onChange={handleInputChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Bookable</span>
          </label>
          <label className="flex items-center">
            <input
              name="is_active"
              type="checkbox"
              checked={formData.is_active}
              onChange={handleInputChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Active</span>
          </label>
          <label className="flex items-center">
            <input
              name="is_featured"
              type="checkbox"
              checked={formData.is_featured}
              onChange={handleInputChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Featured</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Banner Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleSingleFileChange}
            className="w-full p-2 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {mainImage && (
            <div className="mt-2">
              <img
                src={URL.createObjectURL(mainImage)}
                alt="Banner Image Preview"
                className="w-32 h-32 object-cover rounded-md"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="mt-1 text-sm text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Add Activity
        </button>
      </form>
    </div>
  );
}