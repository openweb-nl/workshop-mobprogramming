import type { ID, Event, Subscription, User } from './types';

export interface ApiClient {
  // Events
  createEvent(e: Omit<Event, 'id'>): Promise<Event>;
  updateEvent(e: Event): Promise<Event>;
  getEventById(id: ID): Promise<Event>;
  deleteEvent(id: ID): Promise<void>;
  findEventsByStatus(status?: string): Promise<Event[]>;
  findEventsByTags(tags?: string[]): Promise<Event[]>;
  uploadEventImage(eventId: ID, file: File | Blob): Promise<{ url: string }>;

  // Subscriptions
  createSubscription(s: Omit<Subscription, 'id'>): Promise<Subscription>;
  getSubscriptionById(id: ID): Promise<Subscription>;
  deleteSubscription(id: ID): Promise<void>;
  findSubscriptionsByEventId(eventId: ID): Promise<Subscription[]>;

  // Users (minimal for now)
  login?(username: string, password: string): Promise<string>; // token (mock)
  logout?(): Promise<void>;
  getUserByName?(username: string): Promise<User>;
}
