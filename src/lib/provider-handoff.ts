import type {Point,ProviderId} from "./quotes/types";

type Handoff = {appUrl:string;androidIntent:string;storeUrl:string;webUrl:string};
const enc=encodeURIComponent;

export function providerHandoff(provider:ProviderId,origin:Point,destination:Point):Handoff|null {
  const pickup=`pickup[latitude]=${origin.lat}&pickup[longitude]=${origin.lng}&pickup[nickname]=${enc(origin.label)}`;
  const dropoff=`dropoff[latitude]=${destination.lat}&dropoff[longitude]=${destination.lng}&dropoff[nickname]=${enc(destination.label)}`;
  if(provider==="uber"){
    const query=`action=setPickup&${pickup}&${dropoff}`;
    const web=`https://m.uber.com/ul/?${query}`;
    return {appUrl:`uber://?${query}`,androidIntent:`intent://?${query}#Intent;scheme=uber;package=com.ubercab;S.browser_fallback_url=${enc("https://play.google.com/store/apps/details?id=com.ubercab")};end`,storeUrl:"https://apps.apple.com/app/uber-request-a-ride/id368677368",webUrl:web};
  }
  if(provider==="bolt"){
    const query=`pickup_latitude=${origin.lat}&pickup_longitude=${origin.lng}&destination_latitude=${destination.lat}&destination_longitude=${destination.lng}`;
    return {appUrl:`bolt://ride?${query}`,androidIntent:`intent://ride?${query}#Intent;scheme=bolt;package=ee.mtakso.client;S.browser_fallback_url=${enc("https://play.google.com/store/apps/details?id=ee.mtakso.client")};end`,storeUrl:"https://apps.apple.com/app/bolt-request-a-ride/id675033630",webUrl:"https://bolt.eu/en-za/"};
  }
  if(provider==="indrive"){
    const query=`pickup_latitude=${origin.lat}&pickup_longitude=${origin.lng}&destination_latitude=${destination.lat}&destination_longitude=${destination.lng}`;
    return {appUrl:`indrive://ride?${query}`,androidIntent:`intent://ride?${query}#Intent;scheme=indrive;package=sinet.startup.inDriver;S.browser_fallback_url=${enc("https://play.google.com/store/apps/details?id=sinet.startup.inDriver")};end`,storeUrl:"https://apps.apple.com/app/indrive-save-on-city-rides/id780125801",webUrl:"https://indrive.com/"};
  }
  return null;
}

export function openProviderApp(provider:ProviderId,origin:Point,destination:Point){
  const handoff=providerHandoff(provider,origin,destination);
  if(!handoff)return {opened:false,reason:"No app handoff is available for this provider"};
  const ua=navigator.userAgent;
  if(/Android/i.test(ua)){
    // Android intent URLs target the exact installed package and fall back to its Play Store listing, never a booking website.
    window.location.href=handoff.androidIntent;
    return {opened:true};
  }
  if(/iPhone|iPad|iPod/i.test(ua)){
    const started=Date.now();
    window.location.href=handoff.appUrl;
    // If iOS keeps this page visible, the app is not installed. Send the rider to the App Store instead of a provider website.
    window.setTimeout(()=>{if(document.visibilityState==="visible"&&Date.now()-started<2600)window.location.href=handoff.storeUrl},1400);
    return {opened:true};
  }
  // Native ride apps cannot be launched from a desktop browser. Do not silently send the rider to a booking website.
  return {opened:false,reason:`Open RYDR on your phone to launch the ${provider === "indrive" ? "inDrive" : provider[0].toUpperCase()+provider.slice(1)} app`};
}
