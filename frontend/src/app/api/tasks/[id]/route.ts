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

export async function PUT(request: NextRequest, context: any) {
  try {
    const token = await getToken();
    const base = getBackendBase();
    const resolved = await Promise.resolve(context?.params);
    const { id } = (resolved ?? {}) as { id?: string };
    const url = `${base}/api/tasks/${id}/`;
    const body = await request.json();

    console.log("[Tasks API] PUT request for ID:", id, "with token:", !!token);

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Token ${token}`;
    }

    const response = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(body),
    });

    console.log("[Tasks API] PUT response:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("[Tasks API] PUT error:", error);
      return NextResponse.json(error, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Tasks API] PUT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: any) {
  try {
    const token = await getToken();
    const base = getBackendBase();
    const resolved = await Promise.resolve(context?.params);
    const { id } = (resolved ?? {}) as { id?: string };
    const url = `${base}/api/tasks/${id}/`;

    console.log("[Tasks API] DELETE request for ID:", id, "with token:", !!token);

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Token ${token}`;
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers,
    });

    console.log("[Tasks API] DELETE response:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("[Tasks API] DELETE error:", error);
      return NextResponse.json(error, { status: response.status });
    }

    return NextResponse.json({});
  } catch (error) {
    console.error("[Tasks API] DELETE error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: any) {
  try {
    const token = await getToken();
    const base = getBackendBase();
    const resolved = await Promise.resolve(context?.params);
    const { id } = (resolved ?? {}) as { id?: string };
    const url = `${base}/api/tasks/${id}/mark_completed/`;

    console.log("[Tasks API] PATCH request for ID:", id, "with token:", !!token);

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

    console.log("[Tasks API] PATCH response:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("[Tasks API] PATCH error:", error);
      return NextResponse.json(error, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Tasks API] PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
