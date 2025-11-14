"use client";
import React, { useState, useEffect } from "react";
import { getValidAccessToken } from "@/lib/refresh";

interface Destination {
  id: number;
  main_destination_city: string;
}

interface Feature {
  heading: string;
  description: string;
  image: File | null;
}

const DestinationFeatureForm = () => {
  const [destination, setDestination] = useState("");
  const [features, setFeatures] = useState<Feature[]>([
    { heading: "", description: "", image: null },
  ]);
  const [destinations, setDestinations] = useState<Destination[]>([]);

  // Fetch destinations
  useEffect(() => {
    const fetchDestinations = async () => {
      const authToken = await getValidAccessToken();
      const res = await fetch("/api/destinations/", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setDestinations(data);
      }
    };
    fetchDestinations();
  }, []);

  // Add a new feature block
  const addFeature = () => {
    setFeatures([...features, { heading: "", description: "", image: null }]);
  };

  // Handle feature input change
  const handleFeatureChange = (
    index: number,
    field: keyof Feature,
    value: string | File | null
  ) => {
    const updated = [...features];
    updated[index][field] = value as any;
    setFeatures(updated);
  };


 


const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  console.log("🚀 Submitting Destination Features...");

  const data = new FormData();
  data.append("destination", destination);

  features.forEach((f, index) => {
    data.append(`features[${index}][heading]`, f.heading);
    data.append(`features[${index}][description]`, f.description);

    
    if (f.image) data.append(`features[${index}][image]`, f.image);
  });

  // 🟢 Debug log for submitted data
  console.log("📌 Destination:", destination);
  console.log("📌 Features to Submit:", features.map((f, i) => ({
    index: i,
    heading: f.heading,
    description: f.description,
    image: f.image ? f.image.name : "No image"
  })));

  const authToken = await getValidAccessToken();

  try {
    const res = await fetch("/api/destination-features", {
      method: "POST",
      body: data,
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    console.log("📩 API Response:", res);

    if (res.ok) {
      alert("✅ Features added successfully!");
      console.log("✅ Saved for Destination:", destination);

      // Reset form
      setDestination("");
      setFeatures([{ heading: "", description: "", image: null }]);
    } else {
      const err = await res.json();
      console.error("❌ Error Response:", err);
      alert("Error: " + JSON.stringify(err));
    }
  } catch (error) {
    console.error("🔥 Submission failed:", error);
    alert("Something went wrong. Check console for details.");
  }
};


  return (
    <div className="p-8 bg-white rounded-xl shadow max-w-7xl mx-auto">
      <h2 className="text-xl font-bold mb-6">Add Destination Highlights</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Destination dropdown */}
        <select
          name="destination"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">Select Destination</option>
          {destinations.map((dest) => (
            <option key={dest.id} value={dest.id}>
              {dest.main_destination_city}
            </option>
          ))}
        </select>

        {/* Multiple feature inputs */}
        {features.map((f, index) => (
          <div key={index} className="border p-4 rounded space-y-2">
            <input
              type="text"
              placeholder="Heading"
              value={f.heading}
              onChange={(e) => handleFeatureChange(index, "heading", e.target.value)}
              className="w-full border p-2 rounded"
              required
            />
            <textarea
              placeholder="Description"
              value={f.description}
              onChange={(e) => handleFeatureChange(index, "description", e.target.value)}
              className="w-full border p-2 rounded"
              required
            />
            <input
              type="file"
              onChange={(e) =>
                handleFeatureChange(index, "image", e.target.files?.[0] || null)
              }
              className="w-full"
            />
          </div>
        ))}

   <div className=" flex flex-row gap-4">
         <button
          type="button"
          onClick={addFeature}
          className="bg-gray-600 text-white px-3 py-2 rounded"
        >
          + Add Another Highlight
        </button>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Submit
        </button>
   </div>
      </form>
    </div>
  );
};

export default DestinationFeatureForm;
