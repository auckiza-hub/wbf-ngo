export const appointmentStatuses = [
  "requested",
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export const appointmentTopics = [
  "Partnership & CSR",
  "Volunteering",
  "Internships & learning",
  "Community programmes",
  "General enquiry",
] as const;
export const appointmentFormats = [
  "Phone call",
  "Video meeting",
  "In-person meeting",
] as const;
export const appointmentReference = (id: string) =>
  "APT-" + id.slice(0, 8).toUpperCase();
export type Appointment = {
  id: string;
  title: string;
  name: string;
  email: string;
  phone: string;
  starts_at: string;
  duration: number;
  location: string;
  notes: string;
  status: (typeof appointmentStatuses)[number];
};

export function appointmentLocalTime(iso: string) {
  return new Date(new Date(iso).getTime() + 330 * 60000)
    .toISOString()
    .slice(0, 16);
}
