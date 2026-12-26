"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { PIPELINE_STAGES, priorityBadgeClass } from "@/lib/crm-constants";
import { cn } from "@/lib/utils";

interface LeadItem {
  id: string;
  leadCode: string;
  contactName: string;
  companyName: string;
  title: string;
  email: string;
  priority: string;
  stage: string;
  followUpDate: string;
}

const BOARD_STAGES = PIPELINE_STAGES.slice(0, 6); // Focused primary columns on screen, all 12 selectable

function LeadsInner() {
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [newLead, setNewLead] = useState({ contactName: "", email: "", title: "", companyName: "" });

  const load = async () => {
    const res = await fetch("/api/admin/leads");
    if (res.ok) {
      const json = await res.json();
      setLeads(json.leads || []);
    }
  };

  useEffect(() => { load(); }, []);

  const moveStage = async (id: string, stage: string) => {
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stage }),
    });
    load();
  };

  const createLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newLead, leadSource: "Manual" }),
    });
    if (res.ok) {
      setNewLead({ contactName: "", email: "", title: "", companyName: "" });
      setShowNew(false);
      load();
    }
  };

  return (
    <>
      <div className="mb-5 flex justify-end">
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Add Manual Lead
        </button>
      </div>

      {showNew && (
        <form onSubmit={createLead} className="glass-card rounded-2xl p-5 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input required placeholder="Contact Name" value={newLead.contactName} onChange={(e) => setNewLead({ ...newLead, contactName: e.target.value })} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
          <input required type="email" placeholder="Email" value={newLead.email} onChange={(e) => setNewLead({ ...newLead, email: e.target.value })} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
          <input placeholder="Opportunity Title" value={newLead.title} onChange={(e) => setNewLead({ ...newLead, title: e.target.value })} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white">Create Lead</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {BOARD_STAGES.map((stage) => {
          const items = leads.filter((l) => l.stage === stage);
          return (
            <div key={stage} className="glass-card rounded-2xl p-4 space-y-3 min-h-[200px]">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xs font-bold uppercase tracking-wider">{stage}</h2>
                <span className="font-mono-tech text-xs text-[var(--text-secondary)]">{items.length}</span>
              </div>
              {items.length === 0 ? (
                <p className="text-[11px] text-[var(--text-secondary)] py-4">No leads in this stage.</p>
              ) : (
                items.map((lead) => (
                  <div key={lead.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/70 p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold">{lead.contactName}</p>
                        <p className="text-[11px] text-[var(--text-secondary)]">{lead.title || lead.companyName || lead.email}</p>
                      </div>
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10px]", priorityBadgeClass(lead.priority))}>
                        {lead.priority}
                      </span>
                    </div>
                    <select
                      aria-label={`Change stage for ${lead.contactName}`}
                      value={lead.stage}
                      onChange={(e) => moveStage(lead.id, e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-1 text-[11px]"
                    >
                      {PIPELINE_STAGES.map((ps) => <option key={ps} value={ps}>{ps}</option>)}
                    </select>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function AdminLeadsPage() {
  return (
    <AdminShell title="Leads & Kanban Pipeline" subtitle="Drag or select stage to advance business opportunities">
      <LeadsInner />
    </AdminShell>
  );
}
