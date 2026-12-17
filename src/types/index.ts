export interface Service {
  id: string;
  title: string;
  description: string;
  duration: number; // minutes
  icon: string; // Ionicons name
}

// Update the Booking type to include customer_name
export interface Booking {
  id: string;
  service_title: string;
  branch: string;
  time_slot: string;
  queue_number: string;
  customer_name: string;
  created_at: string;
}
