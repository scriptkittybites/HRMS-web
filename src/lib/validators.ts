import { z } from "zod";

export const dateRangeSchema = z
  .object({
    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date"),
    checkOut: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date"),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: "Check-out must be after check-in",
    path: ["checkOut"],
  });

export const publicBookingSchema = z
  .object({
    roomId: z.string().uuid("Invalid room selection"),
    guestName: z
      .string()
      .trim()
      .min(2, "Please enter your full name")
      .max(100, "Name is too long"),
    guestEmail: z.string().trim().email("Please enter a valid email address"),
    guestPhone: z
      .string()
      .trim()
      .min(6, "Please enter a valid phone number")
      .max(25, "Phone number is too long"),
    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date"),
    checkOut: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date"),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: "Check-out date must be after check-in date",
    path: ["checkOut"],
  });

export type PublicBookingInput = z.infer<typeof publicBookingSchema>;
