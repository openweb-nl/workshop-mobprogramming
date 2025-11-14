"use client";
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api, type Event } from "../../../../lib/api";
import Input from "../../../../components/ui/Input";
import Select from "../../../../components/ui/Select";
import Button from "../../../../components/ui/Button";

type Props = {
  initial?: Partial<Event> & { id?: number };
  mode: "create" | "edit";
};

const statusOptions = ["DRAFT", "PUBLIC", "DISABLED"] as const;
const formatOptions = ["IN_PERSON", "HYBRID", "ONLINE"] as const;

export default function EventForm({ initial, mode }: Props) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [capacity, setCapacity] = useState<number | "">(initial?.capacity ?? "");
  const [startDate, setStartDate] = useState<string>(
    initial?.startDate ? toLocalInput(initial.startDate) : ""
  );
  const [endDate, setEndDate] = useState<string>(
    initial?.endDate ? toLocalInput(initial.endDate) : ""
  );
  const [status, setStatus] = useState<string>(initial?.status ?? "DRAFT");
  const [format, setFormat] = useState<string>(initial?.format ?? "IN_PERSON");
  const [tags, setTags] = useState<string>((initial?.tags ?? []).map((t) => t.name).join(","));
  const [photoUrl, setPhotoUrl] = useState<string>(initial?.photoUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<null | { t: "ok" | "err"; m: string }>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!name.trim()) {
      setMessage({ t: "err", m: "Name is required." });
      return;
    }
    setBusy(true);
    try {
      const payload: Omit<Event, 'id'> = {
        name: name.trim(),
        location: location.trim() || undefined,
        capacity: capacity === "" ? undefined : Number(capacity),
        startDate: startDate ? new Date(startDate).toISOString() : undefined,
        endDate: endDate ? new Date(endDate).toISOString() : undefined,
        status: status as Event["status"],
        format: format as Event["format"],
        tags: parseTags(tags),
        photoUrl: photoUrl || undefined,
      };
      if (mode === "create") {
        const created = await api.createEvent(payload as Omit<Event, "id">);
        setMessage({ t: "ok", m: "Event created." });
        router.push(`/admin/events/${created.id}`);
      } else {
        const updated = await api.updateEvent({ id: initial?.id as number, ...payload });
        setMessage({ t: "ok", m: "Event updated." });
        // stay on page
        setPhotoUrl(updated.photoUrl || "");
      }
    } catch (err) {
      setMessage({ t: "err", m: "Save failed. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function onUploadPhoto(file: File) {
    try {
      const id = initial?.id;
      if (!id) {
        // For create mode without id, just preview the local URL
        const url = URL.createObjectURL(file);
        setPhotoUrl(url);
        return;
      }
      const res = await api.uploadEventImage(id, file);
      setPhotoUrl(res.url);
      setMessage({ t: "ok", m: "Image uploaded." });
    } catch {
      setMessage({ t: "err", m: "Image upload failed." });
    }
  }

  async function onDelete() {
    if (mode !== "edit" || !initial?.id) return;
    if (!confirm("Delete this event? This cannot be undone.")) return;
    try {
      setBusy(true);
      await api.deleteEvent(initial.id);
      router.push("/admin");
    } catch {
      setMessage({ t: "err", m: "Delete failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-2xl gap-3">
      <div className="grid gap-1">
        <label className="text-sm">Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="grid gap-1">
        <label className="text-sm">Location</label>
        <Input value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      <div className="grid gap-1">
        <label className="text-sm">Capacity</label>
        <Input type="number" min={0} value={capacity as number | undefined} onChange={(e) => setCapacity((e.target as HTMLInputElement).value === "" ? "" : Number((e.target as HTMLInputElement).value))} />
      </div>
      <div className="grid gap-1 sm:grid-cols-2 sm:gap-3">
        <div className="grid gap-1">
          <label className="text-sm">Start</label>
          <Input type="datetime-local" value={startDate} onChange={(e) => setStartDate((e.target as HTMLInputElement).value)} />
        </div>
        <div className="grid gap-1">
          <label className="text-sm">End</label>
          <Input type="datetime-local" value={endDate} onChange={(e) => setEndDate((e.target as HTMLInputElement).value)} />
        </div>
      </div>
      <div className="grid gap-1 sm:grid-cols-2 sm:gap-3">
        <div className="grid gap-1">
          <label className="text-sm">Status</label>
          <Select value={status} onChange={(e) => setStatus((e.target as HTMLSelectElement).value)}>
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>
        <div className="grid gap-1">
          <label className="text-sm">Format</label>
          <Select value={format} onChange={(e) => setFormat((e.target as HTMLSelectElement).value)}>
            {formatOptions.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid gap-1">
        <label className="text-sm">Tags (comma separated)</label>
        <Input value={tags} onChange={(e) => setTags((e.target as HTMLInputElement).value)} />
      </div>
      <div className="grid gap-1">
        <label className="text-sm">Image</label>
        {photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="Event" className="h-auto w-full max-w-sm rounded-md" />
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onUploadPhoto(f);
          }}
          className="rounded-md border border-border bg-background px-3 py-2"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={busy}>
          {busy ? (mode === "create" ? "Creating…" : "Saving…") : mode === "create" ? "Create" : "Save"}
        </Button>
        {mode === "edit" && initial?.id ? (
          <Button type="button" onClick={onDelete} disabled={busy} variant="outline" size="md">
            Delete
          </Button>
        ) : null}
        {message && (
          <span className={message.t === "ok" ? "text-green-600 text-sm" : "text-red-600 text-sm"}>{message.m}</span>
        )}
      </div>
    </form>
  );
}

function parseTags(input: string): Event["tags"] {
  const parts = (input || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  let id = 1;
  return parts.map((name) => ({ id: id++, name }));
}

function toLocalInput(iso: string): string {
  try {
    const d = new Date(iso);
    // toISOString returns Z; for input we need local without Z and seconds
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return "";
  }
}
