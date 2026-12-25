import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Navigation from '../components/navigation';
import HeroSection from '../components/hero-section';
import AboutSection from '../components/about-section';
import SkillsSection from '../components/skills-section';
import ProjectsSection from '../components/projects-section';
import ExperienceSection from '../components/experience-section';
import ContactSection from '../components/contact-section';

export default function Home() {
  const [night, setNight] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', night);
  }, [night]);

  return (
    <MotionConfig reducedMotion="user">
      <Navigation night={night} onNightChange={setNight} />
      <main>
        <HeroSection night={night} />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
      <footer className="border-t px-5 py-8 text-center text-base text-muted-foreground">
        &copy; {new Date().getFullYear()} Tanisha Sharma. Made with love and lots of chai.
      </footer>
    </MotionConfig>
  );
}
