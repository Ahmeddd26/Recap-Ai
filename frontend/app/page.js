import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import HowItWorks from '@/components/HowItWorks';
import FeatureGrid from '@/components/FeatureGrid';
import Testimonials from '@/components/Testimonials';
import PricingPreview from '@/components/PricingPreview';
import CTASection from '@/components/CTASection';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <FeatureGrid />
        <Testimonials />
        <PricingPreview />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
