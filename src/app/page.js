import { Navbar } from "@/components/landing/Navbar";
import { LandingPage } from "@/components/landing/LandingPage";
import { Footer } from "@/components/landing/Footer";

export default function Home() {
  return (
    <div>
      <Navbar />
      <main>
        <LandingPage />
      </main>
      <Footer />
    </div>
  );
}
