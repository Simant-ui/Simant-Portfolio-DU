"use client";

import React, { useEffect, useState } from "react";
import { Globe, Plus, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { cn } from "@/lib/utils";

type CmsTab = "contact" | "projects" | "experiences" | "education" | "technologies" | "services" | "sections";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CmsRecord = Record<string, any> & { id: string; showOnWebsite?: boolean; published?: boolean };

function VisibilitySwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 text-xs font-medium shrink-0"
    >
      <span
        className={cn(
          "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
          checked ? "bg-emerald-500" : "bg-slate-500/40"
        )}
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform",
            checked ? "translate-x-4.5" : "translate-x-1"
          )}
        />
      </span>
      <span className={checked ? "text-emerald-400" : "text-[var(--text-secondary)]"}>
        {checked ? "Visible on Website" : "Hidden"}
      </span>
    </button>
  );
}

function CmsInner() {
  const [tab, setTab] = useState<CmsTab>("projects");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const [projects, setProjects] = useState<CmsRecord[]>([]);
  const [experiences, setExperiences] = useState<CmsRecord[]>([]);
  const [education, setEducation] = useState<CmsRecord[]>([]);
  const [technologies, setTechnologies] = useState<CmsRecord[]>([]);
  const [services, setServices] = useState<CmsRecord[]>([]);
  const [sectionVis, setSectionVis] = useState<Record<string, boolean>>({});
  const [contact, setContact] = useState({ phone: "+977 9824718666", email: "Shrestha.finance2082@gmail.com", location: "Nepal", company: "API IT Solution", companyUrl: "https://apitsolution.com.np/", profileImageUrl: "/images/simant-profile-card.jpg" });

  // Quick-add form state
  const [newTitle, setNewTitle] = useState("");
  const [newSub, setNewSub] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const loadAll = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/cms", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setProjects(json.projects || []);
      setExperiences(json.experiences || []);
      setEducation(json.education || []);
      setTechnologies(json.technologies || []);
      setServices(json.services || []);
      setSectionVis(json.sectionVisibility || {});
      if (json.profile) {
        setContact({
          phone: json.profile.socialLinks?.phone || "+977 9824718666",
          email: json.profile.socialLinks?.email || "Shrestha.finance2082@gmail.com",
          location: json.profile.location || "Nepal",
          company: json.profile.company || "API IT Solution",
          companyUrl: json.profile.companyUrl || "https://apitsolution.com.np/",
          profileImageUrl: json.profile.profileImageUrl || "/images/simant-profile-card.jpg",
        });
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleItem = async (kind: string, id: string, nextVal: boolean) => {
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, data: { showOnWebsite: nextVal } }),
    });
    if (res.ok) {
      flash(nextVal ? "Now visible on live website." : "Hidden from public website (kept safely in MongoDB).");
      loadAll();
    } else {
      flash("Failed to update visibility.");
    }
  };

  const removeItem = async (kind: string, id: string) => {
    if (!confirm("Delete this record permanently?")) return;
    const res = await fetch(`/api/admin/cms?kind=${kind}&id=${id}`, { method: "DELETE" });
    if (res.ok) {
      flash("Record deleted.");
      loadAll();
    }
  };

  const addRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    let data: Record<string, unknown> = { showOnWebsite: true, published: true };
    if (tab === "projects") {
      data = { ...data, title: newTitle, category: newSub || "Web Project", url: newUrl || "https://example.com", shortDescription: newSub || "Live web project.", index: String(projects.length + 1).padStart(2, "0") };
    } else if (tab === "experiences") {
      data = { ...data, company: newTitle, jobTitle: newSub, companyUrl: newUrl, status: "Currently Working" };
    } else if (tab === "education") {
      data = { ...data, institution: newTitle, degree: newSub, currentlyStudying: true };
    } else if (tab === "technologies") {
      data = { name: newTitle, category: newSub || "General", confirmed: true, showOnWebsite: true };
    } else if (tab === "services") {
      data = { ...data, title: newTitle, description: newSub || "Professional digital service." };
    }

    const res = await fetch("/api/admin/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: tab, data }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewSub("");
      setNewUrl("");
      flash("Added and synced to MongoDB!");
      loadAll();
    }
  };

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "profile", data: contact }),
    });
    if (res.ok) flash("Contact details saved & live!");
  };

  const toggleSection = async (key: string) => {
    const next = { ...sectionVis, [key]: sectionVis[key] === false };
    setSectionVis(next);
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "sectionVisibility", data: next }),
    });
    if (res.ok) flash("Section visibility updated.");
  };

  const activeList =
    tab === "projects" ? projects :
    tab === "experiences" ? experiences :
    tab === "education" ? education :
    tab === "technologies" ? technologies :
    tab === "services" ? services : [];

  const inputCls = "rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-xs focus:border-violet-500 focus:outline-none";

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["projects", "Projects"],
            ["experiences", "Companies & Experience"],
            ["education", "Education"],
            ["technologies", "Technologies"],
            ["services", "Services"],
            ["contact", "Contact Details"],
            ["sections", "Section Visibility"],
          ] as [CmsTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-semibold transition",
              tab === id ? "bg-violet-600 text-white" : "border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading CMS records...</p>
      ) : tab === "contact" ? (
        <form onSubmit={saveContact} className="glass-card rounded-2xl p-6 max-w-xl space-y-4">
          <h2 className="font-display text-lg font-bold">Public Contact Information</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Phone Number</label>
              <input className={cn(inputCls, "w-full")} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Public Email</label>
              <input type="email" className={cn(inputCls, "w-full")} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Location</label>
              <input className={cn(inputCls, "w-full")} value={contact.location} onChange={(e) => setContact({ ...contact, location: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Current Company</label>
              <input className={cn(inputCls, "w-full")} value={contact.company} onChange={(e) => setContact({ ...contact, company: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Profile Card Image URL (About Me)</label>
              <div className="flex gap-2">
                <input className={cn(inputCls, "flex-1")} value={contact.profileImageUrl} onChange={(e) => setContact({ ...contact, profileImageUrl: e.target.value })} placeholder="/images/simant-profile-card.jpg or https://..." />
                <button
                  type="button"
                  onClick={() => setContact({ ...contact, profileImageUrl: "" })}
                  className="rounded-xl border border-rose-500/30 px-3 py-2 text-[11px] font-medium text-rose-400 hover:bg-rose-500/10"
                >
                  Remove
                </button>
              </div>
              {contact.profileImageUrl && (
                <div className="mt-2 h-28 w-full overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                  <img src={contact.profileImageUrl} alt="Profile card preview" className="h-full w-full object-cover object-center" />
                </div>
              )}
            </div>
          </div>
          <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-semibold text-white">
            <Save className="h-3.5 w-3.5" /> Save Contact Info
          </button>
        </form>
      ) : tab === "sections" ? (
        <div className="glass-card rounded-2xl p-6 max-w-xl space-y-3">
          <h2 className="font-display text-lg font-bold mb-2">Section Visibility</h2>
          {["about", "education", "experience", "projects", "expertise", "technologies", "services", "collaboration"].map((key) => (
            <div key={key} className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)] last:border-0">
              <span className="capitalize text-sm font-medium">{key}</span>
              <VisibilitySwitch checked={sectionVis[key] !== false} onChange={() => toggleSection(key)} />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Quick Add */}
          <form onSubmit={addRecord} className="glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input required placeholder={tab === "projects" ? "Project Name" : tab === "experiences" ? "Company Name" : tab === "education" ? "Institution Name" : "Name / Title"} value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className={inputCls} />
            <input placeholder={tab === "projects" ? "Category" : tab === "experiences" ? "Job Title" : tab === "education" ? "Degree / Field" : "Category / Description"} value={newSub} onChange={(e) => setNewSub(e.target.value)} className={inputCls} />
            <input placeholder="Website URL (optional)" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} className={inputCls} />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> Add Record
            </button>
          </form>

          {/* Records with Show on Website toggle */}
          <div className="space-y-3">
            {activeList.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
                No records yet. Add one above to manage its website visibility.
              </div>
            ) : (
              activeList.map((item) => {
                const label = item.title || item.company || item.institution || item.name || "Untitled";
                const sub = item.category || item.jobTitle || item.degree || item.description || "";
                return (
                  <div key={item.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm flex items-center gap-2">
                        {label}
                        {item.url && (
                          <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400">
                            <Globe className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </p>
                      {sub && <p className="text-xs text-[var(--text-secondary)] truncate">{sub}</p>}
                    </div>
                    <div className="flex items-center gap-4">
                      <VisibilitySwitch
                        checked={item.showOnWebsite !== false}
                        onChange={(next) => toggleItem(tab, item.id, next)}
                      />
                      <button type="button" onClick={() => removeItem(tab, item.id)} className="text-rose-400 hover:text-rose-300" aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminCmsPage() {
  return (
    <AdminShell title="Website CMS & Visibility" subtitle="Toggle Show on Website ON/OFF for any record without redeployment">
      <CmsInner />
    </AdminShell>
  );
}
