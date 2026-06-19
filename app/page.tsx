import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { SDK } from "@/components/landing/SDK";
import { Pipeline } from "@/components/landing/Pipeline";
import { Features } from "@/components/landing/Features";
import { Pricing } from "@/components/landing/Pricing";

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
      <Features />
      <Pricing />
    </>
  );
}
