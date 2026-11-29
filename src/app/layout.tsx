import type {Metadata,Viewport} from "next";import "./globals.css";import "leaflet/dist/leaflet.css";
export const metadata:Metadata={title:"VukaRide — Compare rides. Move smarter.",description:"Compare estimated ride prices and pickup times across South Africa.",manifest:"/manifest.webmanifest",icons:{icon:"/icon.svg"}};
export const viewport:Viewport={themeColor:"#152016",width:"device-width",initialScale:1,maximumScale:1,viewportFit:"cover"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en-ZA"><body>{children}</body></html>}
