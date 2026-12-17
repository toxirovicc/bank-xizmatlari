export interface Service {
  id: string;
  title: string;
  description: string;
  duration: number; // minutes
  icon: string; // Ionicons name
}

export interface Booking {
  id: string;
  service_title: string;
  branch: string;
  time_slot: string;
  queue_number: string;
  created_at: string;
}
