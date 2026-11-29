export type ProviderId = "uber"|"bolt"|"indrive"|"local";
export type Point = {label:string;lat:number;lng:number};
export type QuoteRequest = {origin:Point;destination:Point;providers:ProviderId[];peak?:boolean};
export type RideQuote = {id:string;provider:ProviderId;providerName:string;service:string;tier:"best"|"standard"|"budget"|"xl"|"share";fare:number;fareMax?:number;pickupMins:number;tripMins:number;arriveAt:string;tags:string[];negotiable?:boolean;deeplink:string;webFallback:string;dataSource?:"estimated"|"operator_observed"|"community_observed"|"official_partner";observedAt?:string;confidence?:number};
export type RouteInfo = {distanceKm:number;durationMins:number;geometry:[number,number][];source:"live-route"|"haversine-fallback"};
export interface ProviderQuoteAdapter { id:ProviderId; quote(route:RouteInfo, request:QuoteRequest):RideQuote[]; }
