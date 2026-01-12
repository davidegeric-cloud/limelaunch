
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  category: string;
  description: string;
  website: string;
  email: string;
  logo: string;
  location: string;
  isPublished: boolean;
  createdAt: number;
}

export type AppView = 'home' | 'browse' | 'register' | 'success';

export interface RegistrationData {
  name: string;
  category: string;
  description: string;
  website: string;
  email: string;
  location: string;
  logo: string;
}

export const CATEGORIES = [
  'Technology',
  'Retail',
  'Food & Beverage',
  'Healthcare',
  'Finance',
  'Education',
  'Real Estate',
  'Marketing',
  'Other'
];
