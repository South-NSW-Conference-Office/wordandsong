export interface Registration {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  room: 'shared' | 'private';
  referral: string;
  submittedAt: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}
