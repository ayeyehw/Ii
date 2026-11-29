import {art as previousArt} from './pet-art.js';
const paths={
 burger:'<path d="M7 18c1-7 7-11 17-11s16 4 17 11Z" fill="#d7ac6a"/><path d="M8 22h32l-5 5-9-3-9 3-9-2" fill="#8da47b"/><path d="M8 29h32v5H8Z" fill="#856147"/><path d="M8 37h32c0 5-5 6-16 6S8 42 8 37Z" fill="#d7ac6a"/><path d="m18 13 2 1m8-2 2 1m-6 3 2 1"/>',
 mule:'<path d="M12 16h23l-3 25H16Z" fill="#bc8d6a"/><path d="M35 20c14-2 11 16-2 12M14 16c0-4 19-4 21 0"/><path d="m26 22 4-17 6-2"/><path d="M12 20a8 8 0 0 1-5-12 8 8 0 0 1 13 6" fill="#a8b580"/>',
 bath:'<path d="M5 24h38l-5 14H12Z" fill="#a6b7b6"/><path d="M12 38v4m24-4v4M9 24V12c0-8 12-8 12-1"/><circle cx="29" cy="16" r="5" fill="#eee8d6"/><circle cx="37" cy="9" r="3" fill="#eee8d6"/>',
 heart:'<path d="M24 41S5 29 5 17C5 5 20 4 24 14 29 4 43 5 43 17c0 12-19 24-19 24Z" fill="#c99c91"/>',
 energy:'<path d="m27 3-17 24h12l-2 18 18-26H26Z" fill="#c8b37a"/>',
 game:'<path d="M14 13h20c7 0 11 20 8 24-3 4-10-7-12-7H18C14 31 8 41 5 37 2 33 6 13 14 13Z" fill="#a3aaa0"/><path d="M12 20v10m-5-5h10"/><circle cx="33" cy="22" r="1"/><circle cx="37" cy="27" r="1"/>',
 hanger:'<path d="M20 12c0-8 13-8 13 0 0 4-9 7-9 10L5 35c-2 2 0 5 3 5h32c3 0 5-3 3-5L24 22"/>',
 moon:'<path d="M36 35A19 19 0 0 1 17 4a19 19 0 1 0 19 31Z" fill="#cfbb86"/>',
 sun:'<circle cx="24" cy="24" r="10" fill="#cdb279"/><path d="M24 3v5m0 32v5M3 24h5m32 0h5M9 9l4 4m22 22 4 4M9 39l4-4m22-22 4-4"/>',
 star:'<path d="m24 4 6 12 14 2-10 10 2 15-12-7-12 7 2-15L4 18l14-2Z" fill="#c9b781"/>',
 coin:'<circle cx="24" cy="24" r="18" fill="#cdb47c"/><circle cx="24" cy="24" r="13"/><path d="m24 14 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#f2e5c6"/>',
 back:'<path d="m21 10-14 14 14 14M8 24h34"/>',
 sound:'<path d="M8 18h8L28 8v32L16 30H8ZM34 16c5 4 5 12 0 16m5-22c9 8 9 20 0 28"/>',
 muted:'<path d="M7 18h8L27 8v32L15 30H7Zm27 0 10 12m0-12L34 30"/>',
 close:'<path d="m12 12 24 24m0-24L12 36"/>',
 check:'<path d="m9 24 10 10L40 12"/>',
 menu:'<circle cx="11" cy="24" r="2"/><circle cx="24" cy="24" r="2"/><circle cx="37" cy="24" r="2"/>'
};
export function art(name){return paths[name]?'<svg viewBox="0 0 48 48" fill="none" stroke="#5b655b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>':previousArt(name);}
