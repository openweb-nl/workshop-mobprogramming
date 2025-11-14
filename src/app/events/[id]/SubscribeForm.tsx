"use client";
import { useState, FormEvent } from 'react';
import { api } from '../../../lib/api';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

export default function SubscribeForm({ eventId, remaining }: { eventId: number; remaining: number }) {
  const [email, setEmail] = useState("");
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<null | { type: 'ok' | 'error'; msg: string }>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setStatus({ type: 'error', msg: 'Please enter a valid email.' });
      return;
    }
    if (qty < 1) {
      setStatus({ type: 'error', msg: 'Quantity must be at least 1.' });
      return;
    }
    setSubmitting(true);
    try {
      await api.createSubscription({ eventId, email, quantity: qty });
      setStatus({ type: 'ok', msg: 'You are subscribed! A confirmation email has been sent (simulated).' });
    } catch (err: unknown) {
      const anyErr = err as { code?: string; message?: string } | undefined;
      const code = anyErr?.code || anyErr?.message;
      if (code === 'CAPACITY_EXCEEDED') {
        setStatus({ type: 'error', msg: 'Sorry, this event is full for the requested quantity.' });
      } else {
        setStatus({ type: 'error', msg: 'Subscription failed. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const emailHelpId = 'email-help';
  const qtyHelpId = 'qty-help';

  return (
    <form onSubmit={onSubmit} className="grid max-w-[420px] gap-2" aria-describedby={status ? 'subscription-status' : undefined}>
      <div className="grid gap-1">
        <label className="text-sm" htmlFor="email">Email</label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@example.com"
          aria-describedby={emailHelpId}
        />
        <span id={emailHelpId} className="text-xs text-foreground/70">We’ll send your confirmation to this address.</span>
      </div>
      <div className="grid gap-1">
        <label className="text-sm" htmlFor="qty">Quantity</label>
        <Input
          id="qty"
          type="number"
          min={1}
          max={Math.max(1, remaining)}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          aria-describedby={qtyHelpId}
        />
        <span id={qtyHelpId} className="text-xs text-foreground/70">Max {Math.max(1, remaining)} for this event.</span>
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Subscribing…' : 'Subscribe'}
        </Button>
        <span className="text-xs text-foreground/70">Remaining capacity: {remaining}</span>
      </div>
      {status && (
        <p id="subscription-status" role={status.type === 'error' ? 'alert' : 'status'} className={status.type === 'ok' ? 'text-green-600 m-0' : 'text-red-600 m-0'}>{status.msg}</p>
      )}
    </form>
  );
}
