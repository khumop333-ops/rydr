import {z} from "zod";
const place=z.object({label:z.string().min(1).max(240),address:z.string().min(1).max(300),lat:z.number().nullable(),lng:z.number().nullable()});
export const handoffCreateSchema=z.object({tripId:z.string().uuid().optional(),provider:z.string().min(1).max(40),serviceName:z.string().min(1).max(100),origin:place,destination:place,quotedFareZar:z.number().positive(),currency:z.literal("ZAR"),etaPickupMins:z.number().int().nonnegative().nullable(),estimatedArrivalTime:z.string().max(60).nullable(),distanceKm:z.number().nonnegative().nullable(),durationMins:z.number().nonnegative().nullable(),launchedAt:z.string().datetime()});
export const handoffConfirmSchema=z.object({actualFareZar:z.number().positive().max(100000)});
