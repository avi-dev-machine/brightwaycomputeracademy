"use client";

import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";

interface ActivityLogItem {
  id: string;
  actor?: string;
  actor_name?: string;
  actor_admin_id?: string;
  role?: string;
  actor_role?: string;
  action: string;
  target: string;
  details?: string | Record<string, unknown>;
  created_at: string;
}

function formatLogDetails(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (typeof val === "object") {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return "";
    return entries.map(([k, v]) => `${k}=${String(v ?? "")}`).join(", ");
  }
  return String(val);
}

export default function AdminActivityLogsPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const { data: logsData, isLoading } = useQuery<
    ActivityLogItem[] | { items: ActivityLogItem[] }
  >({
    queryKey: ["admin", "activity-logs"],
    queryFn: () =>
      api.get<ActivityLogItem[] | { items: ActivityLogItem[] }>(
        "/v1/admin/activity-logs?limit=200"
      ),
    enabled: isSuperAdmin,
  });

  if (!isSuperAdmin) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-xs text-red-800">
        Access Restricted: Only the Super Admin can view global administrative
        audit logs.
      </div>
    );
  }

  const logs = Array.isArray(logsData) ? logsData : logsData?.items || [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-xs font-extrabold text-[#1E3A8A]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Super Admin Exclusive • Global Audit Trail
        </span>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
          Administrative Activity Audit Logs ({logs.length})
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Permanent audit trail of all Super Admin and Fee Admin actions across
          fee collection, invoice generation, payment date corrections, monthly
          absences, and account changes.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Administrator &amp; ID</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading audit logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No administrative activity logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {String(log.created_at || "")
                        .slice(0, 19)
                        .replace("T", " ")}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#1E3A8A]">
                      {String(log.actor || log.actor_name || "PUBLIC")}{" "}
                      {log.actor_admin_id
                        ? `(${String(log.actor_admin_id)})`
                        : ""}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700">
                      {String(log.role || log.actor_role || "PUBLIC")}
                    </td>
                    <td className="py-3 px-4">
                      <span className="rounded-md bg-blue-50 text-[#2563EB] px-2 py-0.5 font-mono font-bold">
                        {String(log.action || "")}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {formatLogDetails(log.target)}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {formatLogDetails(log.details)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
