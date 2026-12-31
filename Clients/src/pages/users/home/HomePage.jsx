import HeroSection from "@/components/users/home/HeroSection";
import PlanPreview from "@/components/users/home/PlanPreview";
import HowItWorks from "@/components/users/home/HowItWorks";
import TestimonialsSection from "@/components/users/home/TestimonialsSection";
import FAQSection from "@/components/users/home/FAQSection";

export default function HomePage() {
  // UserLayout provides the public navbar and footer around the landing page sections.
  return (
    <>
      <HeroSection />
      <PlanPreview />
      <HowItWorks />
      <TestimonialsSection />
      <FAQSection />
    </>
  );
}
