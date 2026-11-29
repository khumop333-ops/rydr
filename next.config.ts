import type { NextConfig } from "next";
const nextConfig: NextConfig = {reactStrictMode:true, experimental:{optimizePackageImports:["lucide-react"]}, async headers(){return [{source:"/(.*)",headers:[{key:"X-Content-Type-Options",value:"nosniff"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},{key:"Permissions-Policy",value:"geolocation=(self)"}]}]}};
export default nextConfig;
