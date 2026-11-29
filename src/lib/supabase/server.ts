import {createServerClient} from "@supabase/ssr";import {cookies} from "next/headers";
export function configured(){return !!(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)}
export async function supabaseServer(){if(!configured())return null;const store=await cookies();return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{cookies:{getAll:()=>store.getAll(),setAll(items){try{items.forEach(({name,value,options})=>store.set(name,value,options))}catch{}}}})}
export async function currentUser(){const s=await supabaseServer();if(!s)return {supabase:null,user:null};const {data:{user}}=await s.auth.getUser();return {supabase:s,user};}
