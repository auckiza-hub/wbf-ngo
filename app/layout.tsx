import type { Metadata } from "next";
import "./globals.css";
import "./glass.css";
import "./typography.css";
import "./portal.css";
import "./navigation.css";
import "./brand.css";
import "./home-banner.css";
import "./about-banner.css";
import "./location.css";
import "./page-theme.css";
import "./approach-banner.css";
import "./auth-emerald.css";
import "./store.css";
import "./account-dashboard.css";
import "./admin-dashboard.css";
import "./admin-gallery.css";
import "./appointments.css";
import "./store-checkout.css";
import "./downloads.css";
import "./header-actions.css";
import "./header-glass.css";
import "./partner-logos.css";
import "./team.css";
import "./partner-login.css";
import "./partner-application.css";
import "./contribute.css";
import "./banner-layout.css";
import "./motion.css";
import "./foundation-pages.css";
import "./profile-content.css";
import "./public-typography.css";
import "./mobile.css";
import "./mobile-app.css";
import "./header-white.css";
import "./header-search.css";
import "./stories-motion.css";
import "./happy-interns.css";
import "./legal.css";
import "./appointment-page.css";
import "./store-wellness.css";
import "./warm-theme.css";
import "./realistic-icons.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:5173")),
  title: {
    default: "Well Being Foundation — Growing Together",
    template: "%s | Well Being Foundation",
  },
  description:
    "A community-centered foundation working across education, health, women’s empowerment and sustainable development.",
  icons: {
    icon: "/brand/wbf-logo.png",
    shortcut: "/brand/wbf-logo.png",
    apple: "/brand/wbf-logo.png",
  },
  openGraph: {
    title: "Well Being Foundation",
    description: "People. Purpose. Possibility.",
    type: "website",
    images: ["/images/hero.jpg"],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
