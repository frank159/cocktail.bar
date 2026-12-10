import Header from "./componentes/Header/Header";
import ReservationProvider from "./componentes/reservation/ReservationProvider";
import HeroSection from "./pages/heroSection/HeroSection";
import MainSections from "./pages/mainSections/MainSections";

export default function Home() {
  return (
    <ReservationProvider>
      <Header />
      <HeroSection />
      <MainSections />
    </ReservationProvider>
  );
}
