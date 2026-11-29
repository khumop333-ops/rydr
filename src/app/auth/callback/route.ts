import {NextResponse} from "next/server";import {supabaseServer} from "@/lib/supabase/server";
export async function GET(request:Request){const url=new URL(request.url),code=url.searchParams.get("code"),next=url.searchParams.get("next")||"/";if(code){const s=await supabaseServer();await s?.auth.exchangeCodeForSession(code)}return NextResponse.redirect(new URL(next,url.origin))}
