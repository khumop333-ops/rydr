import {z} from "zod";
export const point=z.object({label:z.string().min(1).max(160),lat:z.number().min(-36).max(-21),lng:z.number().min(16).max(34)});
export const quotesSchema=z.object({origin:point,destination:point,providers:z.array(z.enum(["uber","bolt","indrive","local"])).min(1),peak:z.boolean().optional()});
export const tripSchema=z.object({origin_label:z.string(),origin_lat:z.number(),origin_lng:z.number(),dest_label:z.string(),dest_lat:z.number(),dest_lng:z.number(),distance_km:z.number(),duration_mins:z.number(),quotes_json:z.any(),selected_provider:z.string(),selected_service:z.string(),selected_fare_zar:z.number()});
export const placeSchema=z.object({label:z.string().min(1),address:z.string().min(1),lat:z.number(),lng:z.number(),category:z.enum(["home","work","other"]).default("other")});
export const alertSchema=z.object({route_name:z.string().min(1),origin_lat:z.number(),origin_lng:z.number(),dest_lat:z.number(),dest_lng:z.number(),target_max_zar:z.number().positive(),notify_email:z.string().email()});
