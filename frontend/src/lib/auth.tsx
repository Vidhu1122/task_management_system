"use server"

import { cookies } from "next/headers";



const TOKEN_NAME='auth-token'
const TOKEN_REFRESH_NAME='auth-refresh-token'
const REFRESH_TOKEN_AGE = 60 * 60 * 24 * 7; // 7 days
const ACCESS_TOKEN_AGE = 60 * 60 * 24 * 7; // 7 days

export async function getToken(){
    const myAuthToken = (await cookies()).get(TOKEN_NAME);

    return myAuthToken ? myAuthToken.value : undefined;
}

export async  function getRefreshToken(){
    const myAuthToken= (await cookies()).get(TOKEN_REFRESH_NAME)

    return myAuthToken ? myAuthToken.value : undefined;
}

export async function setToken(authToken: string) {
    const cookieStore = await cookies();
    // console.log("[setToken] Setting token:", authToken);
    const result = cookieStore.set({
      name: TOKEN_NAME,
      value: authToken,
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV !== "development",
      maxAge: ACCESS_TOKEN_AGE,
    });
    console.log("[setToken] Cookie set result:", result);
    return result;
  }

export async function setRefreshToken(authRefreshToken:string){
    const cookieStore = await cookies();
    return cookieStore.set({
        name:TOKEN_REFRESH_NAME,
        value:authRefreshToken,
        httpOnly:true,
        sameSite:'strict',
        secure:process.env.NODE_ENV !== "development",
        maxAge:REFRESH_TOKEN_AGE,
    })
}

export async function deleteTokens(){
    (await cookies()).delete(TOKEN_REFRESH_NAME)

    return (await cookies()).delete(TOKEN_NAME)
}