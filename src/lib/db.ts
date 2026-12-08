import { PrismaClient } from "@prisma/client";
import { getSupabaseClient, supabaseConfigured } from "@/lib/supabase-server";

// ─────────────────────────────────────────────────────────────────────────────
// Unified Database Layer: Supabase (Primary Production Cloud PostgreSQL) +
// Prisma SQLite (Reliable Local Fallback / Development Store)
// ─────────────────────────────────────────────────────────────────────────────

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createLocalPrisma(): PrismaClient {
  const cached = globalForPrisma.prisma;
  if (cached) {
    const hasLatestModel = typeof (cached as { socialPost?: unknown }).socialPost === "object";
    if (hasLatestModel) return cached;
    cached.$disconnect().catch(() => undefined);
  }
  const fresh = new PrismaClient({
    log: ["warn", "error"],
  });
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = fresh;
  return fresh;
}

export const prisma = createLocalPrisma();

// ── Field Name Mapping Helpers (CamelCase <-> SnakeCase) ─────────────────────
const CAMEL_TO_SNAKE: Record<string, string> = {
  deviceId: "device_id",
  userId: "user_id",
  routeNo: "route_no",
  fromStop: "from_stop",
  toStop: "to_stop",
  createdAt: "created_at",
  updatedAt: "updated_at",
  passId: "pass_id",
  authorHandle: "author_handle",
  authorMeta: "author_meta",
  postedAt: "posted_at",
  ingestedAt: "ingested_at",
  isMobility: "is_mobility",
  eventType: "event_type",
  placeLabel: "place_label",
  matchedPlaces: "matched_places",
  trustScore: "trust_score",
  nlpMeta: "nlp_meta",
  lastScenarioAt: "last_scenario_at",
  lastActivityAt: "last_activity_at",
  resolvedAt: "resolved_at",
  resolvedBy: "resolved_by",
  resolutionNote: "resolution_note",
  postCount: "post_count",
  maxTrust: "max_trust",
  postIds: "post_ids",
  notificationsSent: "notifications_sent",
  reportId: "report_id",
  areaLabel: "area_label",
  radiusKm: "radius_km",
  readAt: "read_at",
  openedAt: "opened_at",
  timeScale: "time_scale",
  externalId: "external_id",
  table: "table_name",
};

const SNAKE_TO_CAMEL: Record<string, string> = Object.entries(CAMEL_TO_SNAKE).reduce(
  (acc, [camel, snake]) => ({ ...acc, [snake]: camel }),
  {},
);

export function toSupabaseRecord(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    const key = CAMEL_TO_SNAKE[k] ?? k;
    out[key] = v instanceof Date ? v.toISOString() : v;
  }
  return out;
}

const DATE_FIELDS = new Set([
  "createdAt",
  "updatedAt",
  "postedAt",
  "ingestedAt",
  "openedAt",
  "lastScenarioAt",
  "lastActivityAt",
  "resolvedAt",
  "readAt",
]);

export function fromSupabaseRecord<T>(row: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    const key = SNAKE_TO_CAMEL[k] ?? k;
    out[key] = DATE_FIELDS.has(key) && typeof v === "string" ? new Date(v) : v;
  }
  return out as T;
}

const isServerlessRuntime = () =>
  Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

function applyWhere(query: any, where?: Record<string, unknown>): { query: any; emptyIn?: boolean } {
  if (!where) return { query };
  let q = query;
  for (const [k, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    const col = CAMEL_TO_SNAKE[k] ?? k;
    if (cond === null) {
      q = q.is(col, null);
    } else if (typeof cond === "object" && !(cond instanceof Date)) {
      const c = cond as Record<string, unknown>;
      if ("not" in c && c.not === null) q = q.not(col, "is", null);
      if ("in" in c && Array.isArray(c.in)) {
        if (c.in.length === 0) return { query: q, emptyIn: true };
        q = q.in(col, c.in);
      }
      if ("gte" in c && c.gte !== undefined) {
        q = q.gte(col, c.gte instanceof Date ? c.gte.toISOString() : c.gte);
      }
      if ("lte" in c && c.lte !== undefined) {
        q = q.lte(col, c.lte instanceof Date ? c.lte.toISOString() : c.lte);
      }
      if ("gt" in c && c.gt !== undefined) {
        q = q.gt(col, c.gt instanceof Date ? c.gt.toISOString() : c.gt);
      }
      if ("lt" in c && c.lt !== undefined) {
        q = q.lt(col, c.lt instanceof Date ? c.lt.toISOString() : c.lt);
      }
    } else {
      q = q.eq(col, cond instanceof Date ? cond.toISOString() : cond);
    }
  }
  return { query: q };
}

async function runSupabaseMethod(
  supabase: NonNullable<ReturnType<typeof getSupabaseClient>>,
  table: string,
  methodKey: string,
  args: unknown[],
): Promise<unknown> {
  const params = (args[0] ?? {}) as Record<string, any>;

  if (methodKey === "findMany") {
    const cols = params.select
      ? Object.keys(params.select)
          .filter((k) => params.select[k])
          .map((k) => CAMEL_TO_SNAKE[k] ?? k)
          .join(",")
      : "*";
    const { query, emptyIn } = applyWhere(supabase.from(table).select(cols), params.where);
    if (emptyIn) return [];
    let q = query;
    if (params.orderBy) {
      const orders = Array.isArray(params.orderBy) ? params.orderBy : [params.orderBy];
      for (const ord of orders) {
        for (const [k, dir] of Object.entries(ord)) {
          q = q.order(CAMEL_TO_SNAKE[k] ?? k, { ascending: dir === "asc" });
        }
      }
    }
    if (typeof params.take === "number") q = q.limit(params.take);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []).map((r: Record<string, unknown>) => fromSupabaseRecord(r));
  }

  if (methodKey === "findUnique") {
    const { query, emptyIn } = applyWhere(supabase.from(table).select("*"), params.where);
    if (emptyIn) return null;
    const { data, error } = await query.limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? fromSupabaseRecord(data as Record<string, unknown>) : null;
  }

  if (methodKey === "count") {
    const { query, emptyIn } = applyWhere(
      supabase.from(table).select("*", { count: "exact", head: true }),
      params.where,
    );
    if (emptyIn) return 0;
    const { count, error } = await query;
    if (error) throw new Error(error.message);
    return count ?? 0;
  }

  if (methodKey === "create") {
    const payload = { id: crypto.randomUUID(), ...(params.data ?? {}) };
    const sbRow = toSupabaseRecord(payload);
    const { data, error } = await supabase.from(table).insert(sbRow).select("*").single();
    if (error) throw new Error(error.message);
    return fromSupabaseRecord(data as Record<string, unknown>);
  }

  if (methodKey === "update") {
    const rawData = { ...(params.data ?? {}) };
    const increments: Record<string, number> = {};
    for (const [k, v] of Object.entries(rawData)) {
      if (v && typeof v === "object" && "increment" in v && typeof (v as { increment?: unknown }).increment === "number") {
        increments[k] = (v as { increment: number }).increment;
        delete rawData[k];
      }
    }
    if (Object.keys(increments).length > 0) {
      const { query: findQ } = applyWhere(supabase.from(table).select("*"), params.where);
      const { data: existing } = await findQ.limit(1).maybeSingle();
      if (existing) {
        for (const [k, inc] of Object.entries(increments)) {
          const col = CAMEL_TO_SNAKE[k] ?? k;
          const cur = Number((existing as Record<string, unknown>)[col] ?? 0);
          rawData[k] = cur + inc;
        }
      }
    }
    const sbData = toSupabaseRecord(rawData);
    const { query } = applyWhere(supabase.from(table).update(sbData), params.where);
    const { data, error } = await query.select("*").single();
    if (error) throw new Error(error.message);
    return fromSupabaseRecord(data as Record<string, unknown>);
  }

  if (methodKey === "updateMany") {
    const sbData = toSupabaseRecord(params.data ?? {});
    const { query, emptyIn } = applyWhere(supabase.from(table).update(sbData), params.where);
    if (emptyIn) return { count: 0 };
    const { data, error } = await query.select("id");
    if (error) throw new Error(error.message);
    return { count: (data ?? []).length };
  }

  if (methodKey === "deleteMany") {
    let q = supabase.from(table).delete();
    if (params.where && Object.keys(params.where).length > 0) {
      const applied = applyWhere(q, params.where);
      if (applied.emptyIn) return { count: 0 };
      q = applied.query;
    } else {
      q = q.neq("id", "00000000-0000-0000-0000-000000000000");
    }
    const { data, error } = await q.select("id");
    if (error) throw new Error(error.message);
    return { count: (data ?? []).length };
  }

  throw new Error(`Unsupported Supabase method: ${methodKey}`);
}

// ── Smart Multi-Provider DB Proxy ────────────────────────────────────────────
// Whenever SUPABASE_URL & SUPABASE_KEY are provided in .env, operations are
// routed to Supabase PostgreSQL (exclusively in serverless/Vercel environments,
// and dual-written locally with SQLite fallback).
export const db = new Proxy(prisma as unknown as Record<string, unknown>, {
  get(target, propKey: string) {
    const prismaModel = target[propKey];
    if (typeof prismaModel !== "object" || prismaModel === null) {
      return (target as Record<string, unknown>)[propKey];
    }

    // Map Prisma Model names to Supabase tables
    const tableMap: Record<string, string> = {
      appUser: "app_users",
      ticketPurchase: "ticket_purchases",
      passPurchase: "pass_purchases",
      sosEvent: "sos_events",
      analyticsEvent: "analytics_events",
      syncLog: "sync_log",
      socialPost: "social_posts",
      incidentReport: "incident_reports",
      userNotification: "user_notifications",
    };

    const supabaseTable = tableMap[propKey];
    const supabase = getSupabaseClient();

    return new Proxy(prismaModel as Record<string, unknown>, {
      get(modelTarget, methodKey: string) {
        const originalMethod = modelTarget[methodKey];
        if (typeof originalMethod !== "function") return originalMethod;

        return async (...args: unknown[]) => {
          // If Supabase is not configured, execute through local Prisma
          if (!supabaseConfigured() || !supabase || !supabaseTable) {
            return (originalMethod as (...a: unknown[]) => unknown).apply(modelTarget, args);
          }

          // On Vercel / serverless, use Supabase directly (no writable local SQLite)
          if (isServerlessRuntime()) {
            return runSupabaseMethod(supabase, supabaseTable, methodKey, args);
          }

          // Locally: dual-write to SQLite + Supabase, with Supabase fallback if SQLite fails
          try {
            if (methodKey === "create") {
              const localRes = await (originalMethod as (...a: unknown[]) => Promise<Record<string, unknown>>).apply(
                modelTarget,
                args,
              );
              const sbRow = toSupabaseRecord(localRes);
              await supabase.from(supabaseTable).upsert(sbRow);
              return localRes;
            }

            if (methodKey === "update") {
              const localRes = await (originalMethod as (...a: unknown[]) => Promise<Record<string, unknown>>).apply(
                modelTarget,
                args,
              );
              const sbRow = toSupabaseRecord(localRes);
              await supabase.from(supabaseTable).upsert(sbRow);
              return localRes;
            }

            if (methodKey === "deleteMany") {
              const [params] = args as [{ where?: Record<string, unknown> } | undefined];
              const localRes = await (originalMethod as (...a: unknown[]) => Promise<unknown>).apply(
                modelTarget,
                args,
              );
              if (!params?.where || Object.keys(params.where).length === 0) {
                await supabase.from(supabaseTable).delete().neq("id", "00000000-0000-0000-0000-000000000000");
              }
              return localRes;
            }

            if (methodKey === "updateMany") {
              const [params] = args as [{ where?: Record<string, unknown>; data: Record<string, unknown> } | undefined];
              const localRes = await (originalMethod as (...a: unknown[]) => Promise<unknown>).apply(
                modelTarget,
                args,
              );
              if (params?.data) {
                const sbData = toSupabaseRecord(params.data);
                await supabase.from(supabaseTable).update(sbData).neq("id", "none");
              }
              return localRes;
            }

            return await (originalMethod as (...a: unknown[]) => unknown).apply(modelTarget, args);
          } catch (err) {
            console.warn(`[DB Proxy] Local/Supabase notice on ${supabaseTable}.${methodKey}:`, err);
            return runSupabaseMethod(supabase, supabaseTable, methodKey, args);
          }
        };
      },
    });
  },
}) as unknown as PrismaClient;
