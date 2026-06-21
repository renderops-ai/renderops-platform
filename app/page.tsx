import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { SDK } from "@/components/landing/SDK";
import { Infrastructure } from "@/components/landing/Infrastructure";
import { Pipeline } from "@/components/landing/Pipeline";
import { Metrics } from "@/components/landing/Metrics";
import { ProgrammaticControl } from "@/components/landing/ProgrammaticControl";
import { Testimonials } from "@/components/landing/Testimonials";
import { FinalCTA, Footer } from "@/components/landing/FinalCTA";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <>
      <Navbar />
      <Hero />
      <SDK />
      <Pipeline />
      <Metrics />
      <ProgrammaticControl />
      <Infrastructure />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </>
  );
}
