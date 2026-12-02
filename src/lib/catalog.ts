export type ReservationStatus = "Në pritje" | "Pranuar" | "Refuzuar" | "Përfunduar";

export type Reservation = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  carModel: string;
  service: string;
  date: string;
  time: string;
  status: ReservationStatus;
  createdAt: string;
};
