import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { PageLoader } from "@/components/landing/CompylerLogo";

export default function LandingPage() {
  return (
    <>
      <PageLoader />
      <Navbar />
      <Hero />
      <Features />
    </>
  );
}
