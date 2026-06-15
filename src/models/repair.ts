import { RepairStatus, RepairPriority } from '@/constants/repair';

export interface Repair {
  id: string;
  room_id: string;
  room_name: string;
  reporter_id: string;
  reporter_name: string;
  title: string;
  description: string;
  equipment: string[];
  priority: RepairPriority;
  status: RepairStatus;
  created_at: string;
  resolved_at?: string;
  resolved_by?: string;
  resolution?: string;
}

export type RepairDraft = Omit<Repair, 'id' | 'status' | 'created_at' | 'room_name' | 'reporter_name'> & {
  id?: string;
};
