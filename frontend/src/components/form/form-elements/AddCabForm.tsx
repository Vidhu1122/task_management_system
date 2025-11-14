"use client";

import React, { useEffect, useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import Input from "../input/InputField";
import Label from "../Label";
import TextArea from "../input/TextArea";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast"; // Import toast library

interface AddCabFormProps {
  editMode?: boolean;
  initialData?: any;
}

export default function AddCabForm({
  editMode = false,
  initialData,
}: AddCabFormProps) {
  const [cabData, setCabData] = useState({
    category: "",
    vehicle: "",
    driver: "",
    is_available: true,
    price_per_km: "",
    base_fare: "0.00",
    description: "",
    rating: "0.0",
    total_trips: "0",
    is_verified: false,
    is_active: true,
  });

  const [categories, setCategories] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [assignedVehicleIds, setAssignedVehicleIds] = useState<number[]>([]);

  const router = useRouter();

  const handleCancel = () => {
    router.push("/cab-lists");
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await (await import("@/lib/auth")).getToken();
        const [catRes, vehRes, drvRes, cabRes] = await Promise.all([
          fetch("/api/cab-categories", { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
          fetch("/api/vehicles", { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
          fetch("/api/drivers", { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
          fetch("/api/cab", { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
        ]);
        const catData = await catRes.json();
        const vehData = await vehRes.json();
        const drvData = await drvRes.json();
        const cabDataList = await cabRes.json();
        setCategories(catData.results || catData);
        setVehicles(vehData.results || vehData);
        setDrivers(drvData.results || drvData);
        const assignedIds = (Array.isArray(cabDataList) ? cabDataList : cabDataList.results || []).map((cab: any) => cab.vehicle?.id).filter(Boolean);
        setAssignedVehicleIds(assignedIds);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to fetch data"); // Show error toast
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (editMode && initialData) {
      setCabData({
        category: initialData.category_id || initialData.category?.id || "",
        vehicle: initialData.vehicle_id || initialData.vehicle?.id || "",
        driver: initialData.driver_id || initialData.driver?.id || "",
        is_available: initialData.is_available ?? true,
        price_per_km: initialData.price_per_km || "",
        base_fare: initialData.base_fare || "0.00",
        description: initialData.description || "",
        rating: initialData.rating || "0.0",
        total_trips: initialData.total_trips || "0",
        is_verified: initialData.is_verified ?? false,
        is_active: initialData.is_active ?? true,
      });
    }
  }, [editMode, initialData]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setCabData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cabData.vehicle) {
      toast.error("Please select a vehicle. Vehicle is required.");
      return;
    }
    try {
      const token = await (await import("@/lib/auth")).getToken();
      const formData = new FormData();
      Object.entries(cabData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
      let res;
      if (editMode && initialData && initialData.id) {
        res = await fetch(`/api/cab?id=${initialData.id}`, {
          method: "PUT",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
      } else {
        res = await fetch("/api/cab", {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
      }
      if (res.ok) {
        toast.success(editMode ? "Cab updated successfully!" : "Cab added successfully!");
        router.push("/cab-lists");
      } else {
        const err = await res.json();
        toast.error("Error: " + JSON.stringify(err));
      }
    } catch (error) {
      console.error("Error submitting cab:", error);
      toast.error("Error saving cab");
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <ComponentCard title={editMode ? "Edit Cab" : "Add New Cab"}>
          <div className="space-y-6">
            <div>
              <Label>Category</Label>
              <select
                name="category"
                value={cabData.category}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select Category</option>
                {(categories && categories.length > 0 ? categories : []).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Vehicle <span style={{color: 'red'}}>*</span></Label>
              <select
                name="vehicle"
                value={cabData.vehicle}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
                required
              >
                <option value="">Select Vehicle</option>
                {(vehicles && vehicles.length > 0 ? vehicles : [])
                  .filter((vehicle) => {
                    if (editMode && cabData.vehicle) {
                      return (
                        String(vehicle.id) === String(cabData.vehicle) || !assignedVehicleIds.includes(vehicle.id)
                      );
                    }
                    return !assignedVehicleIds.includes(vehicle.id);
                  })
                  .map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {`${vehicle.brand || ''} ${vehicle.model || ''}${vehicle.registration_number ? ` (${vehicle.registration_number})` : ''}`.trim()}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <Label>Driver</Label>
              <select
                name="driver"
                value={cabData.driver}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="">Select Driver</option>
                {(drivers && drivers.length > 0 ? drivers : []).map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Is Available</Label>
              <input
                type="checkbox"
                name="is_available"
                checked={cabData.is_available}
                onChange={handleInputChange}
                className="h-4 w-4"
              />
            </div>
            <div>
              <Label>Price per KM</Label>
              <Input
                type="number"
                name="price_per_km"
                value={cabData.price_per_km}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Base Fare</Label>
              <Input
                type="number"
                name="base_fare"
                value={cabData.base_fare}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label>Description</Label>
              <TextArea
                placeholder="Enter description"
                value={cabData.description}
                onChange={(val) =>
                  setCabData((prev) => ({ ...prev, description: val }))
                }
              />
            </div>
            <div>
              <Label>Rating</Label>
              <Input
                type="number"
                name="rating"
                value={cabData.rating}
                onChange={handleInputChange}
                min="0"
                max="5"
              />
            </div>
            <div>
              <Label>Total Trips</Label>
              <Input
                type="number"
                name="total_trips"
                value={cabData.total_trips}
                onChange={handleInputChange}
                min="0"
              />
            </div>
            <div>
              <Label>Is Verified</Label>
              <input
                type="checkbox"
                name="is_verified"
                checked={cabData.is_verified}
                onChange={handleInputChange}
                className="h-4 w-4"
              />
            </div>
            <div>
              <Label>Is Active</Label>
              <input
                type="checkbox"
                name="is_active"
                checked={cabData.is_active}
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
                {editMode ? "Update Cab" : "Submit Cab"}
              </button>
            </div>
          </div>
        </ComponentCard>
      </form>
    </>
  );
}