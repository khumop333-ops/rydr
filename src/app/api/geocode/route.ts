import {NextResponse} from "next/server";
import {z} from "zod";
import {localPlaceSearch} from "@/lib/sa-places";

const querySchema=z.string().trim().min(2).max(120);
const SA_VIEWBOX="16.344976,-22.125030,32.830120,-34.833000";

export async function GET(request:Request){
  const parsed=querySchema.safeParse(new URL(request.url).searchParams.get("q")||"");
  if(!parsed.success)return NextResponse.json({results:[]});
  const local=localPlaceSearch(parsed.data);
  try{
    const params=new URLSearchParams({q:parsed.data,format:"jsonv2",addressdetails:"1",limit:"6",countrycodes:"za",bounded:"1",viewbox:SA_VIEWBOX});
    const response=await fetch(`https://nominatim.openstreetmap.org/search?${params}`,{headers:{"User-Agent":"RYDR/1.0 (South African ride comparison)","Accept-Language":"en-ZA,en"},next:{revalidate:86400}});
    if(!response.ok)throw new Error("Location search is temporarily unavailable");
    const data=await response.json() as Array<{place_id:number;display_name:string;lat:string;lon:string;type:string}>;
    const remote=data.map(x=>({id:String(x.place_id),label:x.display_name,lat:Number(x.lat),lng:Number(x.lon),type:x.type}));
    const seen=new Set(remote.map(x=>x.label));
    return NextResponse.json({results:[...local.filter(x=>!seen.has(x.label)),...remote].slice(0,6)});
  }catch{
    return NextResponse.json({results:local,source:"local-fallback"});
  }
}
