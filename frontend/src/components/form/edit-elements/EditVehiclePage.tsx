"use client";

import React, { useEffect, useState } from "react";
import AddVehicleForm from "../form-elements/AddVehicleForm";
import { useParams } from "next/navigation";
import axios from "axios";

export default function EditVehiclePage() {
  const { id } = useParams();
  const [initialData, setInitialData] = useState(null);

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        const response = await axios.get(`/api/vehicles?id=${id}`);
        setInitialData(response.data);
      } catch (error) {
        console.error("Error fetching vehicle:", error);
      }
    };
    fetchVehicle();
  }, [id]);

  if (!initialData) {
    return <div>Loading...</div>;
  }

  return <AddVehicleForm editMode initialData={initialData} />;
}