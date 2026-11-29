import {NextResponse} from "next/server";
import {z} from "zod";
import {localPlaceSearch} from "@/lib/sa-places";

const querySchema=z.string().trim().min(2).max(160);
const SA_VIEWBOX="16.344976,-22.125030,32.830120,-34.833000";
type Place={id:string;label:string;lat:number;lng:number;type:string;precision?:string;score?:number;source:string};

async function searchArcGis(query:string):Promise<Place[]>{
  const params=new URLSearchParams({SingleLine:query,f:"json",countryCode:"ZAF",maxLocations:"8",outFields:"Match_addr,Addr_type",forStorage:"false"});
  const response=await fetch(`https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?${params}`,{next:{revalidate:86400}});
  if(!response.ok)throw new Error("ArcGIS unavailable");
  const data=await response.json() as {candidates?:Array<{address:string;location:{x:number;y:number};score:number;attributes:{Addr_type?:string}}>};
  return (data.candidates||[]).filter(x=>x.score>=70).map((x,index)=>({id:`esri-${x.location.y}-${x.location.x}-${index}`,label:x.address,lat:x.location.y,lng:x.location.x,type:x.attributes.Addr_type||"address",precision:x.attributes.Addr_type||"address",score:x.score,source:"esri"}));
}

async function searchOpenStreetMap(query:string):Promise<Place[]>{
  const params=new URLSearchParams({q:query,format:"jsonv2",addressdetails:"1",limit:"8",countrycodes:"za",bounded:"1",viewbox:SA_VIEWBOX});
  const response=await fetch(`https://nominatim.openstreetmap.org/search?${params}`,{headers:{"User-Agent":"RYDR/1.0 (South African ride comparison)","Accept-Language":"en-ZA,en"},next:{revalidate:86400}});
  if(!response.ok)throw new Error("OpenStreetMap unavailable");
  const data=await response.json() as Array<{place_id:number;display_name:string;lat:string;lon:string;type:string}>;
  return data.map(x=>({id:`osm-${x.place_id}`,label:x.display_name,lat:Number(x.lat),lng:Number(x.lon),type:x.type,precision:x.type,source:"openstreetmap"}));
}

export async function GET(request:Request){
  const parsed=querySchema.safeParse(new URL(request.url).searchParams.get("q")||"");
  if(!parsed.success)return NextResponse.json({results:[]});
  const local:Place[]=localPlaceSearch(parsed.data).map(x=>({...x,source:"rydr"}));
  const [esriResult,osmResult]=await Promise.allSettled([searchArcGis(parsed.data),searchOpenStreetMap(parsed.data)]);
  const esri=esriResult.status==="fulfilled"?esriResult.value:[];
  const osm=osmResult.status==="fulfilled"?osmResult.value:[];
  const ordered=[...esri,...local,...osm];
  const unique:Place[]=[];
  for(const place of ordered){
    const duplicate=unique.some(existing=>Math.abs(existing.lat-place.lat)<.00015&&Math.abs(existing.lng-place.lng)<.00015);
    if(!duplicate)unique.push(place);
    if(unique.length===8)break;
  }
  return NextResponse.json({results:unique,providers:{primary:"Esri World Geocoding",secondary:"OpenStreetMap"},degraded:esri.length===0});
}
