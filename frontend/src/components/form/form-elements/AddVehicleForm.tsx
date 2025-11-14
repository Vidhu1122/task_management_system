"use client";

import React, { useEffect, useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import FileInput from "../input/FileInput";
import Label from "../Label";
import TextArea from "../input/TextArea";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast"; // Import toast
import { getToken } from "@/lib/auth"; // Import getToken for authentication

interface AddVehicleFormProps {
  editMode?: boolean;
  initialData?: any;
}

export default function AddVehicleForm({
  editMode = false,
  initialData,
}: AddVehicleFormProps) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [vehicleData, setVehicleData] = useState({
    owner: "",
    brand: "",
    model: "",
    registration_number: "",
    seating_capacity: "1",
    vehicle_type: "",
    color: "",
    year: "",
    insurance_number: "",
    insurance_expiry: "",
    is_verified: false,
    is_active: true,
    fuel: "Petrol",
    features: "",
  });
  const [vehicleImage, setVehicleImage] = useState<File | null>(null);
  const [rcDocument, setRcDocument] = useState<File | null>(null);
  const [drivers, setDrivers] = useState<{ id: number; name: string }[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchDrivers = async () => {
      const loadingToast = toast.loading("Fetching drivers...");
      try {
        const token = await getToken();
        const response = await axios.get("/api/drivers/", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setDrivers(response.data);
        toast.success("Drivers loaded successfully", { id: loadingToast });
      } catch (error) {
        console.error("Error fetching drivers:", error);
        toast.error("Failed to load drivers", { id: loadingToast });
      }
    };
    fetchDrivers();
  }, []);

  useEffect(() => {
    if (editMode && initialData) {
      setVehicleData({
        owner: initialData.owner || "",
        brand: initialData.brand || "",
        model: initialData.model || "",
        registration_number: initialData.registration_number || "",
        seating_capacity: initialData.seating_capacity?.toString() || "1",
        vehicle_type: initialData.vehicle_type || "",
        color: initialData.color || "",
        year: initialData.year?.toString() || "",
        insurance_number: initialData.insurance_number || "",
        insurance_expiry: initialData.insurance_expiry
          ? new Date(initialData.insurance_expiry).toISOString().split("T")[0]
          : "",
        is_verified: initialData.is_verified ?? false,
        is_active: initialData.is_active ?? true,
        fuel: initialData.fuel || "Petrol",
        features: initialData.features || "",
      });
    }
  }, [editMode, initialData]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setVehicleData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleVehicleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      toast.success("Vehicle image selected");
    }
    setVehicleImage(file);
  };

  const handleRcDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      toast.success("RC document selected");
    }
    setRcDocument(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    if (!vehicleData.owner) {
      setErrorMessage("Owner is required");
      toast.error("Owner is required");
      return;
    }
    if (!vehicleData.brand.trim()) {
      setErrorMessage("Brand is required");
      toast.error("Brand is required");
      return;
    }
    if (!vehicleData.model.trim()) {
      setErrorMessage("Model is required");
      toast.error("Model is required");
      return;
    }
    if (!vehicleData.registration_number.trim()) {
      setErrorMessage("Registration number is required");
      toast.error("Registration number is required");
      return;
    }
    if (!vehicleData.vehicle_type.trim()) {
      setErrorMessage("Vehicle type is required");
      toast.error("Vehicle type is required");
      return;
    }
    if (!editMode && !vehicleImage) {
      setErrorMessage("Vehicle image is required");
      toast.error("Vehicle image is required");
      return;
    }
    if (!editMode && !rcDocument) {
      setErrorMessage("RC document is required");
      toast.error("RC document is required");
      return;
    }

    const formData = new FormData();
    Object.entries(vehicleData).forEach(([key, value]) => {
      formData.append(key, value.toString());
    });

    if (vehicleImage) formData.append("vehicle_image", vehicleImage);
    if (rcDocument) formData.append("rc_document", rcDocument);

    const loadingToast = toast.loading(editMode ? "Updating vehicle..." : "Submitting vehicle...");
    try {
      const token = await getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const url = editMode
        ? `/api/vehicles/${initialData.id}/`
        : "/api/vehicles/";
      const method = editMode ? axios.put : axios.post;
      await method(url, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          // Note: Content-Type is set automatically by axios for FormData
        },
      });

      toast.success(editMode ? "Vehicle updated successfully!" : "Vehicle added successfully!", {
        id: loadingToast,
      });
      setSuccessMessage(editMode ? "Vehicle updated successfully!" : "Vehicle added successfully!");
      setErrorMessage(null);
      setTimeout(() => {
        router.push("/vehicle-lists");
      }, 3000);
    } catch (error: any) {
      console.error("Submission error:", error);
      const errorMsg = error.response?.data?.error || "Failed to submit the form. Please try again.";
      setErrorMessage(errorMsg);
      toast.error(errorMsg, { id: loadingToast });
      setSuccessMessage(null);
    }
  };

  const handleCancel = () => {
    router.push("/vehicle-lists");
  };

  return (
    <form onSubmit={handleSubmit} encType="multipart/form-data">
      {successMessage && (
        <div className="mb-4 p-3 rounded bg-green-100 text-green-800 text-center">
          {successMessage}
          <div className="mt-2">
            <button
              type="button"
              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={() => router.push("/vehicle-lists")}
            >
              Back to List
            </button>
          </div>
        </div>
      )}
      {errorMessage && (
        <div className="mb-4 p-3 rounded bg-red-100 text-red-800 text-center">{errorMessage}</div>
      )}
      <ComponentCard title={editMode ? "Edit Vehicle" : "Add New Vehicle"}>
        <div className="space-y-6">
          <div>
            <Label>Owner <span style={{ color: "red" }}>*</span></Label>
            <select
              name="owner"
              value={vehicleData.owner}
              onChange={handleInputChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="">Select Driver</option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Brand <span style={{ color: "red" }}>*</span></Label>
            <Input
              type="text"
              name="brand"
              value={vehicleData.brand}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Model <span style={{ color: "red" }}>*</span></Label>
            <Input
              type="text"
              name="model"
              value={vehicleData.model}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Registration Number <span style={{ color: "red" }}>*</span></Label>
            <Input
              type="text"
              name="registration_number"
              value={vehicleData.registration_number}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Seating Capacity</Label>
            <Input
              type="number"
              name="seating_capacity"
              value={vehicleData.seating_capacity}
              onChange={handleInputChange}
              min="1"
            />
          </div>

          <div>
            <Label>Vehicle Type <span style={{ color: "red" }}>*</span></Label>
            <Input
              type="text"
              name="vehicle_type"
              value={vehicleData.vehicle_type}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Color</Label>
            <Input
              type="text"
              name="color"
              value={vehicleData.color}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Year</Label>
            <Input
              type="number"
              name="year"
              value={vehicleData.year}
              onChange={handleInputChange}
              min="1900"
            />
          </div>

          <div>
            <Label>Insurance Number</Label>
            <Input
              type="text"
              name="insurance_number"
              value={vehicleData.insurance_number}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Insurance Expiry</Label>
            <Input
              type="date"
              name="insurance_expiry"
              value={vehicleData.insurance_expiry}
              onChange={handleInputChange}
            />
          </div>

          <div>
            <Label>Fuel Type</Label>
            <select
              name="fuel"
              value={vehicleData.fuel}
              onChange={handleInputChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            >
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Electric">Electric</option>
              <option value="CNG">CNG</option>
            </select>
          </div>

          <div>
            <Label>Features</Label>
            <TextArea
              placeholder="Enter features (e.g., AC, GPS, Bluetooth)"
              value={vehicleData.features}
              onChange={(val) =>
                setVehicleData((prev) => ({ ...prev, features: val }))
              }
            />
          </div>

          <div>
            <Label>Is Verified</Label>
            <input
              type="checkbox"
              name="is_verified"
              checked={vehicleData.is_verified}
              onChange={handleInputChange}
              className="h-4 w-4"
            />
          </div>

          <div>
            <Label>Is Active</Label>
            <input
              type="checkbox"
              name="is_active"
              checked={vehicleData.is_active}
              onChange={handleInputChange}
              className="h-4 w-4"
            />
          </div>

          <div>
            <Label>Vehicle Image {editMode ? "" : <span style={{ color: "red" }}>*</span>}</Label>
            <FileInput onChange={handleVehicleImageChange} />
          </div>

          <div>
            <Label>RC Document {editMode ? "" : <span style={{ color: "red" }}>*</span>}</Label>
            <FileInput onChange={handleRcDocumentChange} />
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
              {editMode ? "Update Vehicle" : "Submit Vehicle"}
            </button>
          </div>
        </div>
      </ComponentCard>
    </form>
  );
}