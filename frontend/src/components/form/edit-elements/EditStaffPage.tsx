"use client";

import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { useParams, useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";

export default function EditStaffPage() {
  const { id } = useParams();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "others" | "">("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [permissions, setPermissions] = useState({
    add_hotel: false,
    view_hotel: false,
    change_hotel: false,
    delete_hotel: false,
    add_room: false,
    view_room: false,
    change_room: false,
    delete_room: false,
    add_cab: false,
    view_cab: false,
    change_cab: false,
    delete_cab: false,
    add_destination: false,
    view_destination: false,
    change_destination: false,
    delete_destination: false,
    add_user: false,
    view_user: false,
    change_user: false,
    delete_user: false,
    add_driver: false,
    view_driver: false,
    change_driver: false,
    delete_driver: false,
    add_activity: false,
    view_activity: false,
    change_activity: false,
    delete_activity: false,
    add_branch: false,
    view_branch: false,
    change_branch: false,
    delete_branch: false,
    add_hoteladmin: false,
    view_hoteladmin: false,
    change_hoteladmin: false,
    delete_hoteladmin: false,
  });
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);

  const codenameMapping: { [key: string]: string } = {
    add_hotel: "add_hotels",
    view_hotel: "view_hotels",
    change_hotel: "change_hotels",
    delete_hotel: "delete_hotels",
    add_room: "add_room",
    view_room: "view_room",
    change_room: "change_room",
    delete_room: "delete_room",
    add_cab: "add_cab",
    view_cab: "view_cab",
    change_cab: "change_cab",
    delete_cab: "delete_cab",
    add_destination: "add_destination",
    view_destination: "view_destination",
    change_destination: "change_destination",
    delete_destination: "delete_destination",
    add_user: "add_user",
    view_user: "view_user",
    change_user: "change_user",
    delete_user: "delete_user",
    add_driver: "add_driver",
    view_driver: "view_driver",
    change_driver: "change_driver",
    delete_driver: "delete_driver",
    add_activity: "add_activity",
    view_activity: "view_activity",
    change_activity: "change_activity",
    delete_activity: "delete_activity",
    add_branch: "add_branch",
    view_branch: "view_branch",
    change_branch: "change_branch",
    delete_branch: "delete_branch",
    add_hoteladmin: "add_hoteladmin",
    view_hoteladmin: "view_hoteladmin",
    change_hoteladmin: "change_hoteladmin",
    delete_hoteladmin: "delete_hoteladmin",
  };

  const reverseMapping = Object.fromEntries(
    Object.entries(codenameMapping).map(([k, v]) => [v, k])
  );

  useEffect(() => {
    const fetchStaff = async () => {
      const loadingToast = toast.loading("Fetching staff data...");
      try {
        const res = await fetch(`/api/AddStaff/${id}/`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || `Failed to fetch staff (Status: ${res.status})`);
        }
        const data = await res.json();
        console.log("Fetched staff data:", data);
        setEmail(data.email);
        setUsername(data.username);
        setFirstName(data.first_name || "");
        setLastName(data.last_name || "");
        setGender(data.gender || "");
        setAddress(data.address || "");
        setPhoneNumber(data.phone_number || "");
  // set isVerified if the fetched staff is already a cab-admin-staff
  setIsVerified((data.roles || "").toString() === "cab-admin-staff");

        const permState = { ...permissions };
        data.permissions.forEach((perm: string) => {
          const frontendPerm = reverseMapping[perm] || perm;
          if (frontendPerm in permState) {
            permState[frontendPerm as keyof typeof permissions] = true;
          } else {
            console.warn(`Unknown permission received: ${perm}`);
          }
        });
        setPermissions(permState);
        toast.success("Staff data loaded successfully", { id: loadingToast });
      } catch (err: any) {
        console.error("Fetch error:", err.message);
        toast.error(err.message, { id: loadingToast });
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [id]);

  const handlePermissionChange = (perm: keyof typeof permissions) => {
    setPermissions((prev) => ({ ...prev, [perm]: !prev[perm] }));
  };

  const handleAllChange = (entity: string) => {
    const entityPermissionsMap: Record<string, (keyof typeof permissions)[]> = {
      hotel: ["add_hotel", "view_hotel", "change_hotel", "delete_hotel"],
      room: ["add_room", "view_room", "change_room", "delete_room"],
      cab: ["add_cab", "view_cab", "change_cab", "delete_cab"],
      destination: ["add_destination", "view_destination", "change_destination", "delete_destination"],
      user: ["add_user", "view_user", "change_user", "delete_user"],
      driver: ["add_driver", "view_driver", "change_driver", "delete_driver"],
      activity: ["add_activity", "view_activity", "change_activity", "delete_activity"],
      branch: ["add_branch", "view_branch", "change_branch", "delete_branch"],
      hoteladmin: ["add_hoteladmin", "view_hoteladmin", "change_hoteladmin", "delete_hoteladmin"],
    };

    const entityPermissions = entityPermissionsMap[entity];
    if (!entityPermissions) {
      console.warn(`Invalid entity: ${entity}`);
      return;
    }

    const allChecked = entityPermissions.every((perm) => permissions[perm]);
    setPermissions((prev) => ({
      ...prev,
      ...Object.fromEntries(entityPermissions.map((perm) => [perm, !allChecked])),
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});

    // Client-side validation
    if (!email) {
      setFieldErrors((prev) => ({ ...prev, email: "Email is required." }));
      toast.error("Email is required.");
      setLoading(false);
      return;
    }
    if (!username) {
      setFieldErrors((prev) => ({ ...prev, username: "Username is required." }));
      toast.error("Username is required.");
      setLoading(false);
      return;
    }
    if (password) {
      if (password === username) {
        setFieldErrors((prev) => ({ ...prev, password: "Password cannot be the same as the username." }));
        toast.error("Password cannot be the same as the username.");
        setLoading(false);
        return;
      }
      if (password.length < 8) {
        setFieldErrors((prev) => ({ ...prev, password: "Password must be at least 8 characters long." }));
        toast.error("Password must be at least 8 characters long.");
        setLoading(false);
        return;
      }
    }

    const selectedPermissions = Object.keys(permissions)
      .filter((key) => permissions[key as keyof typeof permissions])
      .map((key) => codenameMapping[key] || key);

    const payload: any = {
      email,
      username,
      first_name: firstName || null,
      last_name: lastName || null,
      gender: gender || null,
      address: address || null,
      phone_number: phoneNumber || null,
      permissions: selectedPermissions,
      is_verified: isVerified,
    };

    if (password) {
      payload.password = password;
    }

    const loadingToast = toast.loading("Updating staff...");

    try {
      const response = await fetch(`/api/AddStaff/${id}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Staff updated successfully", { id: loadingToast });
        setTimeout(() => {
          router.push("/staff-lists");
        }, 1000); // Delay redirect to show success toast
      } else {
        toast.dismiss(loadingToast);
        if (data.error && typeof data.error === "object") {
          setFieldErrors(data.error);
          Object.entries(data.error).forEach(([field, messages]) => {
            const errorMessages = Array.isArray(messages) ? messages.join(", ") : messages;
            toast.error(`${field}: ${errorMessages}`);
          });
          toast.error("Please correct the errors below.");
        } else {
          toast.error(data.error || `Failed to update staff (Status: ${response.status})`);
        }
      }
    } catch (err: any) {
      toast.dismiss(loadingToast);
      toast.error(err.message || "An error occurred. Please try again.");
      console.error("Submit error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="flex flex-col min-h-screen w-full justify-center items-center">
      <div className="w-full max-w-2xl mx-auto sm:ml-[20%]">
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
            Edit Staff
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Update details for the staff account.
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="email">
                  Email <span className="text-error-500">*</span>
                </Label>
                <Input
                  id="email"
                  placeholder="staff@example.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
                {fieldErrors.email && <p className="text-error-500 text-sm mt-1">{fieldErrors.email}</p>}
              </div>
              <div>
                <Label htmlFor="username">
                  Username <span className="text-error-500">*</span>
                </Label>
                <Input
                  id="username"
                  placeholder="staff1"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
                {fieldErrors.username && <p className="text-error-500 text-sm mt-1">{fieldErrors.username}</p>}
              </div>
              <div>
                <Label htmlFor="password">
                  Password (leave blank to keep current)
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
                {fieldErrors.password && <p className="text-error-500 text-sm mt-1">{fieldErrors.password}</p>}
              </div>
              <div>
                <Label htmlFor="first_name">First Name</Label>
                <Input
                  id="first_name"
                  placeholder="John"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <Label htmlFor="last_name">Last Name</Label>
                <Input
                  id="last_name"
                  placeholder="Doe"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "male" | "female" | "others" | "")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="others">Others</option>
                </select>
                {fieldErrors.gender && <p className="text-error-500 text-sm mt-1">{fieldErrors.gender}</p>}
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="123 Main St"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <Label htmlFor="phone_number">Phone Number</Label>
                <Input
                  id="phone_number"
                  placeholder="+1234567890"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="is_verified"
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="is_verified">Is verified (make cab-admin-staff)</Label>
              </div>
            </div>
            <div>
              <Label>Permissions</Label>
              {fieldErrors.permissions && <p className="text-error-500 text-sm mt-1">{fieldErrors.permissions}</p>}
              <div className="overflow-x-auto shadow-md rounded-lg">
                <table className="w-full border-collapse border border-gray-300 dark:border-gray-700">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800">
                      <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-400">
                        Entity
                      </th>
                      <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-400">
                        Create
                      </th>
                      <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-400">
                        View
                      </th>
                      <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-400">
                        Edit
                      </th>
                      <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-400">
                        Delete
                      </th>
                      <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-400">
                        All
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys({
                      hotel: ["add_hotel", "view_hotel", "change_hotel", "delete_hotel"],
                      room: ["add_room", "view_room", "change_room", "delete_room"],
                      cab: ["add_cab", "view_cab", "change_cab", "delete_cab"],
                      destination: ["add_destination", "view_destination", "change_destination", "delete_destination"],
                      user: ["add_user", "view_user", "change_user", "delete_user"],
                      driver: ["add_driver", "view_driver", "change_driver", "delete_driver"],
                      activity: ["add_activity", "view_activity", "change_activity", "delete_activity"],
                      branch: ["add_branch", "view_branch", "change_branch", "delete_branch"],
                      hoteladmin: ["add_hoteladmin", "view_hoteladmin", "change_hoteladmin", "delete_hoteladmin"],
                    }).map((entity) => (
                      <tr key={entity}>
                        <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm text-gray-700 dark:text-gray-400">
                          {entity.charAt(0).toUpperCase() + entity.slice(1)}
                        </td>
                        <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                          <Checkbox
                            checked={permissions[`add_${entity}` as keyof typeof permissions]}
                            onChange={() => handlePermissionChange(`add_${entity}` as keyof typeof permissions)}
                          />
                        </td>
                        <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                          <Checkbox
                            checked={permissions[`view_${entity}` as keyof typeof permissions]}
                            onChange={() => handlePermissionChange(`view_${entity}` as keyof typeof permissions)}
                          />
                        </td>
                        <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                          <Checkbox
                            checked={permissions[`change_${entity}` as keyof typeof permissions]}
                            onChange={() => handlePermissionChange(`change_${entity}` as keyof typeof permissions)}
                          />
                        </td>
                        <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                          <Checkbox
                            checked={permissions[`delete_${entity}` as keyof typeof permissions]}
                            onChange={() => handlePermissionChange(`delete_${entity}` as keyof typeof permissions)}
                          />
                        </td>
                        <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                          <Checkbox
                            checked={[
                              `add_${entity}`,
                              `view_${entity}`,
                              `change_${entity}`,
                              `delete_${entity}`,
                            ].every((perm) => permissions[perm as keyof typeof permissions])}
                            onChange={() => handleAllChange(entity)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <Button
                className="w-full"
                size="sm"
                type="submit"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Staff"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}