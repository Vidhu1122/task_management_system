"use server";

import axios from "axios";
import { getToken, getRefreshToken, setToken, setRefreshToken } from "./auth";

export async function getValidAccessToken(): Promise<string> {
  let token = await getToken();

  try {
    // Check validity (optional)
    await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/token/verify/`, {
      token,
    });
    return token!;
  } catch (err: any) {
    // If token invalid/expired
    if (err.response?.status === 401) {
      const refresh = await getRefreshToken();
      if (!refresh) throw new Error("No refresh token");

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/token/refresh/`,
        { refresh }
      );

      await setToken(res.data.access);
      if (res.data.refresh) {
        await setRefreshToken(res.data.refresh);
      }

      return res.data.access;
    }
    throw err;
  }
}
