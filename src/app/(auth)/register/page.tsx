"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, User2, Wrench, Users, ShieldCheck } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const schema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    role: z.enum(["customer", "technician", "manager", "admin"]),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

const ROLE_OPTIONS = [
  {
    value: "customer" as const,
    label: "Customer",
    desc: "Request repairs",
    icon: User2,
    activeClass: "border-green-500 bg-green-50 dark:bg-green-950/30",
    dot: "bg-green-500",
  },
  {
    value: "technician" as const,
    label: "Technician",
    desc: "Provide repairs",
    icon: Wrench,
    activeClass: "border-blue-500 bg-blue-50 dark:bg-blue-950/30",
    dot: "bg-blue-500",
  },
  {
    value: "manager" as const,
    label: "Manager",
    desc: "Manage operations",
    icon: Users,
    activeClass: "border-purple-500 bg-purple-50 dark:bg-purple-950/30",
    dot: "bg-purple-500",
  },
  {
    value: "admin" as const,
    label: "Admin",
    desc: "System control",
    icon: ShieldCheck,
    activeClass: "border-red-500 bg-red-50 dark:bg-red-950/30",
    dot: "bg-red-500",
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [loading, setLoading] = useState(false);
  const syncUser = useMutation(api.auth.syncUser);

  const {
    register, handleSubmit, setValue, watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: "customer" },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      if (result.error) {
        const errMsg = (result.error.message ?? "").toLowerCase();
        const isExisting =
          errMsg.includes("already") ||
          errMsg.includes("exist") ||
          result.error.status === 422;

        if (isExisting) {
          const signInResult = await authClient.signIn.email({
            email: data.email,
            password: data.password,
          });

          if (signInResult.error) {
            toast.error("An account with this email already exists. Please sign in.");
            router.push("/login");
            return;
          }

          try {
            await syncUser({ name: data.name, email: data.email, role: data.role });
          } catch { /* upsert handles */ }

          toast.success("Welcome back!");
          router.push(`/${data.role}`);
          return;
        }

        toast.error(result.error.message ?? "Registration failed.");
        return;
      }

      await new Promise((r) => setTimeout(r, 600));

      try {
        await syncUser({ name: data.name, email: data.email, role: data.role });
      } catch { /* safe */ }

      toast.success("Account created! Welcome to RepairSync 🎉");
      router.push(`/${data.role}`);
    } catch (err: any) {
      toast.error(err?.message ?? "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-foreground">Create an account</h1>
        <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
          Join RepairSync — select your role and get started in minutes.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Role selector */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">I am a...</Label>
          <div className="grid grid-cols-2 gap-2.5">
            {ROLE_OPTIONS.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.value;
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setValue("role", role.value)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all duration-150",
                    isSelected
                      ? role.activeClass
                      : "border-border hover:border-muted-foreground/30 hover:bg-muted/40"
                  )}
                >
                  <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                    isSelected ? "bg-white dark:bg-black/30" : "bg-muted"
                  )}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-tight">{role.label}</p>
                    <p className="text-xs text-muted-foreground leading-tight mt-0.5">{role.desc}</p>
                  </div>
                  {isSelected && (
                    <div className={cn("w-2 h-2 rounded-full ml-auto shrink-0", role.dot)} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Name */}
        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            placeholder="John Smith"
            autoComplete="name"
            {...register("name")}
            className={errors.name ? "border-destructive" : ""}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            {...register("email")}
            className={errors.email ? "border-destructive" : ""}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        {/* Password row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPw ? "text" : "password"}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                {...register("password")}
                className={errors.password ? "border-destructive pr-10" : "pr-10"}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showCpw ? "text" : "password"}
                placeholder="Re-enter password"
                autoComplete="new-password"
                {...register("confirmPassword")}
                className={errors.confirmPassword ? "border-destructive pr-10" : "pr-10"}
              />
              <button
                type="button"
                onClick={() => setShowCpw(!showCpw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showCpw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <Button type="submit" className="w-full h-10" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-primary font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}