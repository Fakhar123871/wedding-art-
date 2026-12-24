import { Hero } from "@/components/home/Hero";
import { SignatureGallery } from "@/components/signature/SignatureGallery";
import {
  ExtrasSection,
  FloatingWhatsApp,
  MomentsSection,
  PartnerBanner,
} from "@/components/home/LandingSections";
import { ComparisonSection } from "@/components/home/ComparisonSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { HomeFaq } from "@/components/home/HomeFaq";
import { FinalCta } from "@/components/home/FinalCta";

/**
 * One landing page for the whole studio: hero, the live design
 * collection, occasions, extras, comparison, process, price, partners,
 * questions and the closing invitation.
 */
export default function HomePage() {
  return (
    <div className="landing">
      <Hero />
      <SignatureGallery />
      <MomentsSection />
      <ExtrasSection />
      <ComparisonSection />
      <HowItWorksSection />
      <PartnerBanner />
      <HomeFaq />
      <FinalCta />
      <FloatingWhatsApp />
    </div>
  );
}
