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

export async function GET(request: NextRequest) {
  try {
    const token = await getToken();
    const base = getBackendBase();
    const url = `${base}/api/tasks/`;

    console.log("[Tasks API] GET request with token:", !!token);

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Token ${token}`;
    }

    const response = await fetch(url, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      console.error("[Tasks API] GET failed:", response.status);
      return NextResponse.json({ error: "Failed to fetch tasks" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Tasks API] GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = await getToken();
    const base = getBackendBase();
    const url = `${base}/api/tasks/`;
    const body = await request.json();

    console.log("[Tasks API] POST request with token:", !!token);

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Token ${token}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    console.log("[Tasks API] POST response:", response.status);

    if (!response.ok) {
      const error = await response.json();
      console.error("[Tasks API] POST error:", error);
      return NextResponse.json(error, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Tasks API] POST error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
