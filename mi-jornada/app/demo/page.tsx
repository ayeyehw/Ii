import { redirect } from 'next/navigation';
export const dynamic = 'force-dynamic';
// Enlace corto para presentaciones: abre la demostración con datos de ejemplo.
export default function Demo(){redirect('/jornada/?demo=1');}
