import { getToken } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

function getBackendBase(): string {
  let val = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (typeof val === "string") val = val.trim();

  if (
    (!val || val.toLowerCase() === "undefined" || val.toLowerCase() === "null") &&
    process.env.NODE_ENV === "development"
  ) {
    return "http://localhost:8000";
  }

  if (!val || val.toLowerCase() === "undefined" || val.toLowerCase() === "null") {
    throw new Error("NEXT_PUBLIC_BACKEND_URL is not set");
  }

  return val.replace(/\/+$/, "");
}

export async function PATCH(request: NextRequest, context: any) {
  try {
    const token = await getToken();
    const base = getBackendBase();
    // `context.params` can be a plain object or a promise depending on Next's internals.
    // Coerce safely to an object and read `id`.
    const resolved = await Promise.resolve(context?.params);
    const { id } = (resolved ?? {}) as { id?: string };
    const url = `${base}/api/tasks/${id}/mark_completed/`;

    console.log("[Tasks Mark Completed API] PATCH request for ID:", id, "with token:", !!token);

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Token ${token}`;
    }

    const response = await fetch(url, {
      method: "PATCH",
      headers,
    });

    console.log("[Tasks Mark Completed API] PATCH response:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("[Tasks Mark Completed API] PATCH error:", error);
      return NextResponse.json(error, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Tasks Mark Completed API] PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
