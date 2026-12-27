import "./globals.css";
import StoreProvider from "@/store/StoreProvider";
import { profile } from "@/lib/data";

import { profilePage } from "@/lib/profile-page";
import { site } from "@/lib/site";
import type { Metadata } from "next";

const title = profile.name + " | Full-stack Developer";
const image = new URL("/social.png", site).href;
export const metadata: Metadata = {
  metadataBase: site,
  title,
  alternates: { canonical: "/" },
  openGraph: {
    title, description: profile.intro, url: site.href, type: "website",
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description: profile.intro, images: [image] },
  description: profile.intro,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="no-scrollbar scheme-dark motion-safe:snap-y motion-safe:snap-proximity motion-safe:scroll-smooth">
      {/* Browser extensions can add body attributes before React hydrates. */}
      <body suppressHydrationWarning className="bg-page font-sans leading-normal text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePage).replace(/</g, "\\u003c") }}/>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
