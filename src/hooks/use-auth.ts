"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";

export function useAuth() {
  const user = useQuery(api.users.getMyProfile);
  const { data: session } = authClient.useSession();

  return {
    user,
    session,
    isLoading: user === undefined,
    isAuthenticated: !!session,
  };
}