import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export function jsonOk<T extends Record<string, unknown>>(data: T, status = 200) {
  return NextResponse.json({ success: true, ...data }, { status });
}

export function jsonError(error: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ success: false, error, ...(extra ?? {}) }, { status });
}

export interface AuthedContext {
  supabase: SupabaseClient;
  user: User;
}

// Resolves the authenticated user for an API route, or a ready-to-return
// error response when the request is not authenticated or not configured.
export async function requireUser(): Promise<{ ctx: AuthedContext } | { response: NextResponse }> {
  let supabase: SupabaseClient;
  try {
    supabase = await createSupabaseServerClient();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Supabase is not configured.";
    return { response: jsonError(message, 503) };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { response: jsonError("You must be signed in to perform this action.", 401) };
  }

  return { ctx: { supabase, user } };
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    if (body && typeof body === "object" && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function asString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export function asTrimmedString(value: unknown, maxLength = 100000): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function asUuid(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  return UUID_PATTERN.test(value) ? value : undefined;
}

export function asNullableUuid(value: unknown): string | null | undefined {
  if (value === null) return null;
  return asUuid(value);
}
