"use client";
import { useState } from 'react';
import type { Subscription } from '../../../../lib/api';
import { api } from '../../../../lib/api';

type Props = {
  initial: Subscription[];
  eventId: number;
};

export default function SubscriptionsTable({ initial, eventId }: Props) {
  const [rows, setRows] = useState<Subscription[]>(initial);
  const [busyId, setBusyId] = useState<number | null>(null);

  async function onDelete(id: number) {
    if (!confirm('Delete this subscription?')) return;
    try {
      setBusyId(id);
      await api.deleteSubscription(id);
      setRows((r) => r.filter((x) => x.id !== id));
    } catch {
      alert('Delete failed.');
    } finally {
      setBusyId(null);
    }
  }

  if (rows.length === 0) {
    return <div className="p-4 text-foreground/80">No subscriptions yet.</div>;
  }

  return (
    <ul className="divide-y divide-border">
      {rows.map((s) => (
        <li key={s.id} className="grid gap-1 p-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <div className="font-medium">{s.email}</div>
            <div className="text-sm text-foreground/70">Quantity: {s.quantity}</div>
          </div>
          <div className="flex gap-2 justify-start sm:justify-end">
            <button
              type="button"
              onClick={() => onDelete(s.id)}
              disabled={busyId === s.id}
              className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-70"
            >
              {busyId === s.id ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
