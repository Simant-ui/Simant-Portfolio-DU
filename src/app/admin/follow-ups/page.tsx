"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { cn } from "@/lib/utils";

interface FollowUp {
  id: string;
  contactName: string;
  referenceId: string;
  followUpDate: string;
  followUpTime: string;
  contactMethod: string;
  notes: string;
  completed: boolean;
}

function FollowUpsInner() {
  const [items, setItems] = useState<FollowUp[]>([]);
  const [form, setForm] = useState({ contactName: "", followUpDate: "", followUpTime: "10:00", contactMethod: "Email", notes: "" });

  const load = async () => {
    const res = await fetch("/api/admin/follow-ups");
    if (res.ok) {
      const json = await res.json();
      setItems(json.followUps || []);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/follow-ups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ contactName: "", followUpDate: "", followUpTime: "10:00", contactMethod: "Email", notes: "" });
      load();
    }
  };

  const toggle = async (id: string, completed: boolean) => {
    await fetch("/api/admin/follow-ups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed: !completed }),
    });
    load();
  };

  return (
    <>
      <form onSubmit={create} className="glass-card rounded-2xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input required placeholder="Contact Name" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
        <input required type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
        <input type="time" value={form.followUpTime} onChange={(e) => setForm({ ...form, followUpTime: e.target.value })} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
        <input placeholder="Notes..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white">
          <Plus className="h-3.5 w-3.5" /> Schedule
        </button>
      </form>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
            No follow-ups scheduled yet.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className={cn("font-semibold text-sm", item.completed && "line-through opacity-50")}>{item.contactName}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {item.followUpDate} {item.followUpTime} · {item.contactMethod}
                  {item.notes ? ` — ${item.notes}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggle(item.id, item.completed)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition",
                  item.completed
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                    : "border-[var(--border-subtle)] hover:border-emerald-500/40"
                )}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {item.completed ? "Completed" : "Mark Done"}
              </button>
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default function AdminFollowUpsPage() {
  return (
    <AdminShell title="Follow-ups" subtitle="Dashboard-based reminders for ideas, inquiries, partnerships & leads">
      <FollowUpsInner />
    </AdminShell>
  );
}
