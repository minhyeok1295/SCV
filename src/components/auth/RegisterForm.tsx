"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { registerFormSchema, type RegisterFormValues } from "@/lib/schemas/auth";
import { fetchJson, FetchError } from "@/lib/fetcher";

export function RegisterForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", displayName: "" },
  });

  async function onSubmit(values: RegisterFormValues) {
    try {
      await fetchJson("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(values),
      });
      window.location.assign("/tasks");
    } catch (err) {
      if (err instanceof FetchError && err.fields) {
        for (const [field, message] of Object.entries(err.fields)) {
          setError(field as keyof RegisterFormValues, { message });
        }
      } else {
        setError("email", {
          message:
            err instanceof FetchError ? err.message : "Could not create account. Try again.",
        });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="displayName" className="mb-1 block text-sm font-medium text-gray-700">
          Name <span className="font-normal text-gray-400">(optional)</span>
        </label>
        <input
          id="displayName"
          type="text"
          autoComplete="name"
          {...register("displayName")}
          aria-invalid={!!errors.displayName}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        {errors.displayName ? (
          <p className="mt-1 text-xs text-red-600">{errors.displayName.message}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          {...register("email")}
          aria-invalid={!!errors.email}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        {errors.email ? (
          <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register("password")}
          aria-invalid={!!errors.password}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        {errors.password ? (
          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
        ) : (
          <p className="mt-1 text-xs text-gray-400">At least 8 characters.</p>
        )}
      </div>

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Create account
      </Button>

      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-blue-600 hover:text-blue-700">
          Sign in
        </Link>
      </p>
    </form>
  );
}
