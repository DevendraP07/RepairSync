"use client";

import { createAuthClient } from "better-auth/react";

// The auth routes are proxied through Next.js /api/auth/*
// which forwards to Convex site URL with correct headers.
// So baseURL = Next.js origin (localhost:3000), NOT convex.site
export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;