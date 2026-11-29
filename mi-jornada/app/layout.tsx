import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Mi Jornada',description:'Tus turnos y horas extra, guardados en tu espacio privado.',icons:{icon:'/jornada/icon.svg'}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>;}
