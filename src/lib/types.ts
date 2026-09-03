export type BatchKey = 'fall' | 'winter';

export interface Registration {
  id: string;
  /** Which intake they applied for. Optional so records written before this
   *  field existed still parse; new submissions always set it. */
  batch?: BatchKey;
  name: string;
  email: string;
  /** No longer collected by the application form; kept optional so records
   *  written while these fields existed still parse. */
  phone?: string;
  country: string;
  room?: 'shared' | 'private';
  referral: string;
  submittedAt: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}
