"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, X, Check, Loader2 } from "lucide-react";
import type { Charity } from "@/types/domain";
import Image from "next/image";

export function CharityManager({ charities }: { charities: Charity[] }) {
  const [isEditing, setIsEditing] = useState<string | "new" | null>(null);
  const [formData, setFormData] = useState<Partial<Charity>>({});
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const startEdit = (charity: Charity) => {
    setIsEditing(charity.id);
    setFormData(charity);
  };

  const startNew = () => {
    setIsEditing("new");
    setFormData({
      name: "",
      slug: "",
      description: "",
      category: "",
      countryCode: "US",
      logoUrl: "",
      websiteUrl: "",
    });
  };

  const cancelEdit = () => {
    setIsEditing(null);
    setFormData({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);

    try {
      const method = isEditing === "new" ? "POST" : "PATCH";
      const response = await fetch("/api/admin/charities", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Operation failed");
      
      setIsEditing(null);
      // reload data
      window.location.reload(); 
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error");
    } finally {
      setIsPending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this charity?")) return;
    setIsPending(true);

    try {
      const response = await fetch(`/api/admin/charities?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Delete failed");
      window.location.reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Charities</h2>
        <Button onClick={startNew} className="rounded-full bg-sun font-bold text-ink hover:bg-sun/90">
          <Plus className="mr-2 h-4 w-4" /> Add Charity
        </Button>
      </div>

      <div className="grid gap-6">
        {(isEditing === "new") && (
          <form onSubmit={handleSubmit}>
            <Card className="p-6 border-sun/30 bg-sun/5">
              <div className="grid gap-4 md:grid-cols-2">
                <Input placeholder="Name" required value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} />
                <Input placeholder="Slug" required value={formData.slug || ""} onChange={e => setFormData({...formData, slug: e.target.value})} />
                <Input placeholder="Category" required value={formData.category || ""} onChange={e => setFormData({...formData, category: e.target.value})} />
                <Input placeholder="Website URL" required value={formData.websiteUrl || ""} onChange={e => setFormData({...formData, websiteUrl: e.target.value})} />
                <Input placeholder="Logo URL (Unsplash or direct)" required value={formData.logoUrl || ""} onChange={e => setFormData({...formData, logoUrl: e.target.value})} />
                <Input placeholder="Country Code (e.g. US)" required value={formData.countryCode || ""} onChange={e => setFormData({...formData, countryCode: e.target.value})} />
                <Textarea placeholder="Description" required className="md:col-span-2" value={formData.description || ""} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={cancelEdit}>Cancel</Button>
                <Button type="submit" disabled={isPending} className="bg-sun text-ink font-bold">
                  {isPending ? <Loader2 className="animate-spin h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />} Create
                </Button>
              </div>
            </Card>
          </form>
        )}

        {charities.map((charity) => (
          isEditing === charity.id ? (
            <form key={charity.id} onSubmit={handleSubmit}>
              <Card className="p-6 border-sun/30 bg-sun/5" key={charity.id}>
                <div className="grid gap-4 md:grid-cols-2">
                  <Input placeholder="Name" required value={formData.name || ""} onChange={e => setFormData({...formData, name: e.target.value})} />
                  <Input placeholder="Category" required value={formData.category || ""} onChange={e => setFormData({...formData, category: e.target.value})} />
                  <Input placeholder="Website URL" required value={formData.websiteUrl || ""} onChange={e => setFormData({...formData, websiteUrl: e.target.value})} />
                  <Input placeholder="Logo URL" required value={formData.logoUrl || ""} onChange={e => setFormData({...formData, logoUrl: e.target.value})} />
                  <Textarea placeholder="Description" required className="md:col-span-2" value={formData.description || ""} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={cancelEdit}>Cancel</Button>
                  <Button type="submit" disabled={isPending} className="bg-sun text-ink font-bold">
                    {isPending ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Changes"}
                  </Button>
                </div>
              </Card>
            </form>
          ) : (
            <Card key={charity.id} className="p-4 bg-white/2 hover:bg-white/4 transition-colors">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-white/10 flex-shrink-0">
                  {charity.logoUrl && <Image src={charity.logoUrl} alt={charity.name} fill className="object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg truncate">{charity.name}</h3>
                  <p className="text-sm text-muted line-clamp-1">{charity.description}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => startEdit(charity)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300 hover:bg-red-400/10" onClick={() => handleDelete(charity.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          )
        ))}
      </div>
    </div>
  );
}
