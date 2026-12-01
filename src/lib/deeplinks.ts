export type HandoffProvider="bolt"|"uber"|"indrive"|string;
export type HandoffPlace={label:string;address:string;lat:number|null;lng:number|null};
export type RideHandoffPayload={tripId?:string;provider:HandoffProvider;serviceName:string;origin:HandoffPlace;destination:HandoffPlace;quotedFareZar:number;currency:"ZAR";etaPickupMins:number|null;estimatedArrivalTime:string|null;distanceKm:number|null;durationMins:number|null;launchedAt:string};
export type ProviderDeepLink={primaryUrl:string;nativeUrl:string;fallbackWebUrl:string;appStoreUrl:string;playStoreUrl:string;shareSummaryText:string;supportsTripParameters:boolean};
const enc=encodeURIComponent;
const coordinates=(place:HandoffPlace)=>place.lat!==null&&place.lng!==null;
export function buildProviderDeepLink(payload:RideHandoffPayload):ProviderDeepLink{
  const provider=payload.provider.toLowerCase();
  const shareSummaryText=`Provider: ${provider==="indrive"?"inDrive":provider[0]?.toUpperCase()+provider.slice(1)} (${payload.serviceName}) | From: ${payload.origin.label} | To: ${payload.destination.label} | Est. Fare: R${payload.quotedFareZar.toFixed(2)} | Pickup: ${payload.etaPickupMins??"—"} min`;
  if(provider==="uber"){
    const valid=coordinates(payload.origin)&&coordinates(payload.destination);
    const query=valid?`action=setPickup&pickup[latitude]=${payload.origin.lat}&pickup[longitude]=${payload.origin.lng}&pickup[nickname]=${enc(payload.origin.label)}&dropoff[latitude]=${payload.destination.lat}&dropoff[longitude]=${payload.destination.lng}&dropoff[nickname]=${enc(payload.destination.label)}`:"action=setPickup&pickup=my_location";
    return {nativeUrl:`uber://?${query}`,primaryUrl:`uber://?${query}`,fallbackWebUrl:`https://m.uber.com/ul/?${query}`,appStoreUrl:"https://apps.apple.com/app/uber-request-a-ride/id368677368",playStoreUrl:"https://play.google.com/store/apps/details?id=com.ubercab",shareSummaryText,supportsTripParameters:valid};
  }
  if(provider==="bolt"){
    const valid=coordinates(payload.origin)&&coordinates(payload.destination);
    // Bolt does not document a stable public consumer deep-link contract. These are best-effort hints; checkout remains controlled by Bolt.
    const query=valid?`pickup_latitude=${payload.origin.lat}&pickup_longitude=${payload.origin.lng}&destination_latitude=${payload.destination.lat}&destination_longitude=${payload.destination.lng}`:"";
    return {nativeUrl:`bolt://ride${query?`?${query}`:""}`,primaryUrl:`bolt://ride${query?`?${query}`:""}`,fallbackWebUrl:`https://bolt.eu/en-za/${query?`?${query}`:""}`,appStoreUrl:"https://apps.apple.com/app/bolt-request-a-ride/id675033630",playStoreUrl:"https://play.google.com/store/apps/details?id=ee.mtakso.client",shareSummaryText,supportsTripParameters:valid};
  }
  if(provider==="indrive"){
    const valid=coordinates(payload.origin)&&coordinates(payload.destination),query=valid?`pickup_latitude=${payload.origin.lat}&pickup_longitude=${payload.origin.lng}&destination_latitude=${payload.destination.lat}&destination_longitude=${payload.destination.lng}`:"";
    return {nativeUrl:`indrive://ride${query?`?${query}`:""}`,primaryUrl:`indrive://ride${query?`?${query}`:""}`,fallbackWebUrl:"https://indrive.com/",appStoreUrl:"https://apps.apple.com/app/indrive-save-on-city-rides/id780125801",playStoreUrl:"https://play.google.com/store/apps/details?id=sinet.startup.inDriver",shareSummaryText,supportsTripParameters:valid};
  }
  return {nativeUrl:"",primaryUrl:"",fallbackWebUrl:"",appStoreUrl:"",playStoreUrl:"",shareSummaryText,supportsTripParameters:false};
}
export function launchProvider(payload:RideHandoffPayload,onFallback?:()=>void){
  const link=buildProviderDeepLink(payload),ua=navigator.userAgent;
  if(!link.primaryUrl)return {launched:false,error:"This provider has no configured app handoff"};
  let hidden=false;const markHidden=()=>{if(document.visibilityState==="hidden")hidden=true};document.addEventListener("visibilitychange",markHidden,{once:true});
  const fallback=window.setTimeout(()=>{document.removeEventListener("visibilitychange",markHidden);if(!hidden){onFallback?.();window.location.href=link.fallbackWebUrl}},1800);
  window.addEventListener("pagehide",()=>window.clearTimeout(fallback),{once:true});
  if(/Android/i.test(ua)){
    const packageName=payload.provider==="uber"?"com.ubercab":payload.provider==="bolt"?"ee.mtakso.client":"sinet.startup.inDriver";
    const withoutScheme=link.nativeUrl.replace(/^[^:]+:\/\//,"");
    window.location.href=`intent://${withoutScheme}#Intent;scheme=${payload.provider};package=${packageName};S.browser_fallback_url=${enc(link.fallbackWebUrl)};end`;
  }else window.location.href=link.primaryUrl;
  return {launched:true};
}
