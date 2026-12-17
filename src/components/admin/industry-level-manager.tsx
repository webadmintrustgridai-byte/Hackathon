import { useState } from "react";
import {
  getIndustries,
  saveIndustry,
  deleteIndustry,
  getLevels,
  saveLevel,
  deleteLevel,
  slugify,
} from "@/lib/hackathons/data";
import type { EntityStatus, Industry, Level } from "@/lib/hackathons/types";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

interface IndustryFormState {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  image: string;
  status: EntityStatus;
  displayOrder: number;
}

function emptyIndustryForm(): IndustryFormState {
  return { id: "", slug: "", name: "", description: "", icon: "", image: "", status: "ACTIVE", displayOrder: 0 };
}

function industryToForm(i: Industry): IndustryFormState {
  return { id: i.id, slug: i.slug, name: i.name, description: i.description, icon: i.icon ?? "", image: i.image ?? "", status: i.status, displayOrder: i.displayOrder };
}

export function IndustriesManager() {
  const [version, setVersion] = useState(0);
  const [form, setForm] = useState<IndustryFormState | null>(null);
  const [msg, setMsg] = useState("");
  const refresh = () => setVersion((v) => v + 1);
  const industries = getIndustries();
  void version;

  const handleImageUpload = async (file: File | undefined) => {
    if (!file || !form) return;
    const dataUrl = await readFileAsDataUrl(file);
    setForm({ ...form, image: dataUrl });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const slug = slugify(form.slug || form.name);
    const id = form.id || slug;
    saveIndustry({
      id,
      slug,
      name: form.name,
      description: form.description,
      icon: form.icon || undefined,
      image: form.image || undefined,
      status: form.status,
      displayOrder: Number(form.displayOrder) || 0,
    });
    setMsg("✓ Industry saved.");
    setForm(null);
    refresh();
  };

  const handleDelete = (industry: Industry) => {
    if (!window.confirm(`Delete industry "${industry.name}"? Hackathons already assigned to it will keep showing its name.`)) return;
    deleteIndustry(industry.id);
    setMsg("✓ Industry deleted.");
    refresh();
  };

  const toggleStatus = (industry: Industry) => {
    saveIndustry({ ...industry, status: industry.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" });
    refresh();
  };

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-sm bg-level-green/15 border border-level-green/30 p-3 text-xs text-level-green font-semibold">{msg}</div>}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">🏭 Industries</h2>
        <button onClick={() => setForm(emptyIndustryForm())} className="rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
          + Add Industry
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="panel grid grid-cols-1 gap-3 bg-card border-border p-5 sm:grid-cols-2 lg:grid-cols-4">
          <input required placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          <input placeholder="Slug (auto)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          <input placeholder="Icon (emoji)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          <input type="number" placeholder="Display order" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          <textarea required placeholder="Description *" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none sm:col-span-2 lg:col-span-4" />
          <div className="sm:col-span-2">
            <label className="label-mono mb-1 block text-foreground text-xs">Industry Image</label>
            <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" onChange={(e) => handleImageUpload(e.target.files?.[0])} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          </div>
          {form.image && <img src={form.image} alt="Preview" className="h-16 w-24 rounded-sm border border-border object-cover" />}
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as EntityStatus })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none">
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-4">
            <button type="button" onClick={() => setForm(null)} className="rounded-sm border border-border px-5 py-2 text-xs font-semibold text-foreground hover:bg-secondary">Cancel</button>
            <button type="submit" className="rounded-sm bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">Save Industry</button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {industries.map((i) => (
          <div key={i.id} className="panel p-4 bg-card border-border">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-lg">{i.icon}</span>
                <span className="ml-1 text-sm font-bold text-foreground">{i.name}</span>
              </div>
              <span className={`rounded-sm border px-2 py-0.5 text-[10px] font-bold ${i.status === "ACTIVE" ? "border-level-green/40 bg-level-green/10 text-level-green" : "border-border text-muted-foreground"}`}>
                {i.status}
              </span>
            </div>
            {i.image && <img src={i.image} alt={i.name} className="mt-2 h-20 w-full rounded-sm border border-border object-cover" />}
            <p className="mt-2 text-[11px] text-muted-foreground">{i.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button onClick={() => setForm(industryToForm(i))} className="rounded-sm border border-border px-2.5 py-1 text-[10px] font-semibold text-foreground hover:bg-secondary">Edit</button>
              <button onClick={() => toggleStatus(i)} className="rounded-sm border border-border px-2.5 py-1 text-[10px] font-semibold text-foreground hover:bg-secondary">
                {i.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </button>
              <button onClick={() => handleDelete(i)} className="rounded-sm border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-[10px] font-semibold text-destructive hover:bg-destructive/20">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface LevelFormState {
  id: string;
  slug: string;
  name: string;
  description: string;
  status: EntityStatus;
  displayOrder: number;
}

function emptyLevelForm(): LevelFormState {
  return { id: "", slug: "", name: "", description: "", status: "ACTIVE", displayOrder: 0 };
}

function levelToForm(l: Level): LevelFormState {
  return { id: l.id, slug: l.slug, name: l.name, description: l.description ?? "", status: l.status, displayOrder: l.displayOrder };
}

export function LevelsManager() {
  const [version, setVersion] = useState(0);
  const [form, setForm] = useState<LevelFormState | null>(null);
  const [msg, setMsg] = useState("");
  const refresh = () => setVersion((v) => v + 1);
  const levels = getLevels();
  void version;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const slug = slugify(form.slug || form.name);
    const id = form.id || slug;
    saveLevel({ id, slug, name: form.name, description: form.description || undefined, status: form.status, displayOrder: Number(form.displayOrder) || 0 });
    setMsg("✓ Level saved.");
    setForm(null);
    refresh();
  };

  const handleDelete = (level: Level) => {
    if (!window.confirm(`Delete level "${level.name}"?`)) return;
    deleteLevel(level.id);
    setMsg("✓ Level deleted.");
    refresh();
  };

  const toggleStatus = (level: Level) => {
    saveLevel({ ...level, status: level.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" });
    refresh();
  };

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-sm bg-level-green/15 border border-level-green/30 p-3 text-xs text-level-green font-semibold">{msg}</div>}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">🎓 Participant Levels</h2>
        <button onClick={() => setForm(emptyLevelForm())} className="rounded-sm bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
          + Add Level
        </button>
      </div>

      {form && (
        <form onSubmit={handleSave} className="panel grid grid-cols-1 gap-3 bg-card border-border p-5 sm:grid-cols-2 lg:grid-cols-4">
          <input required placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          <input placeholder="Slug (auto)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          <input type="number" placeholder="Display order" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as EntityStatus })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none">
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-sm border border-input bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none sm:col-span-2 lg:col-span-4" />
          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-4">
            <button type="button" onClick={() => setForm(null)} className="rounded-sm border border-border px-5 py-2 text-xs font-semibold text-foreground hover:bg-secondary">Cancel</button>
            <button type="submit" className="rounded-sm bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">Save Level</button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {levels.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 panel p-3 bg-card border-border">
            <div>
              <span className="text-sm font-bold text-foreground">{l.name}</span>
              <span className={`ml-2 rounded-sm border px-2 py-0.5 text-[10px] font-bold ${l.status === "ACTIVE" ? "border-level-green/40 bg-level-green/10 text-level-green" : "border-border text-muted-foreground"}`}>
                {l.status}
              </span>
              {l.description && <p className="text-[11px] text-muted-foreground">{l.description}</p>}
            </div>
            <div className="flex gap-1.5">
              <button onClick={() => setForm(levelToForm(l))} className="rounded-sm border border-border px-2.5 py-1 text-[10px] font-semibold text-foreground hover:bg-secondary">Edit</button>
              <button onClick={() => toggleStatus(l)} className="rounded-sm border border-border px-2.5 py-1 text-[10px] font-semibold text-foreground hover:bg-secondary">
                {l.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </button>
              <button onClick={() => handleDelete(l)} className="rounded-sm border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-[10px] font-semibold text-destructive hover:bg-destructive/20">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
