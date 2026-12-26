import { profile } from "@/lib/data";

export const dynamic = "force-static";

export function GET() {
  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Faris;Salman;;;",
    "FN:" + profile.name,
    "TITLE:" + profile.role,
    "TEL;TYPE=CELL:" + profile.phone.replace(/\s/g, ""),
    "EMAIL;TYPE=INTERNET:" + profile.email,
    "URL:" + profile.linkedin,
    "URL:" + profile.github,
    "END:VCARD",
    "",
  ].join("\r\n");
  return new Response(card, { headers: {
    "Content-Type": "text/vcard; charset=utf-8",
    "Content-Disposition": 'attachment; filename="Salman-Faris.vcf"',
  } });
}
