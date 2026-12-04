import React from 'react';
import Header from '../components/common/Header';
import HeroSection from '../components/home/HeroSection';
import DetectionSignals from '../components/home/DetectionSignals';
import ArchitectureSection from '../components/home/ArchitectureSection';
import TeamSection from '../components/home/TeamSection';
import Footer from '../components/common/Footer';

export default function ShowcasePage() {
  return (
    <div className="showcase-page">
      <Header />
      <main>
        <HeroSection />
        <DetectionSignals />
        <ArchitectureSection />
        <TeamSection />
      </main>
      <Footer />
    </div>
  );
}
