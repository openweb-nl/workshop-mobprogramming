// Types and enums aligned to the OpenAPI schemas in .junie/swagger.yaml

export type ID = number;

export type EventStatus = 'DRAFT' | 'PUBLIC' | 'DISABLED';
export type EventFormat = 'IN_PERSON' | 'HYBRID' | 'ONLINE';

export interface Tag {
  id: ID;
  name: string;
}

export interface Category {
  id: ID;
  name: string;
}

export interface Event {
  id: ID;
  name: string;
  location?: string;
  capacity?: number;
  startDate?: string; // ISO 8601
  endDate?: string; // ISO 8601
  category?: Category;
  tags?: Tag[];
  status?: EventStatus;
  format?: EventFormat;
  /** Convenience field used in FE; not present in spec but referenced in plan */
  photoUrl?: string;
  /** Optional long-form description for mock data (2 paragraphs recommended). */
  description?: string;
}

export interface Subscription {
  id: ID;
  eventId: ID;
  quantity: number;
  email: string;
}

export interface User {
  id: ID;
  username: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  phone?: string;
  userStatus?: number;
}

export interface ApiError {
  code: string;
  message: string;
}
