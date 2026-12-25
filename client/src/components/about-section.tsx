import { GraduationCap, MapPin, Rocket } from 'lucide-react';
import Reveal from './reveal';

const stats = [
  { value: '20+', label: 'Projects Completed' },
  { value: '1.5+', label: 'Years Experience' },
  { value: '20+', label: 'Technologies' },
  { value: '1', label: 'Publications' },
];

export default function AboutSection() {
  return (
    <section id="about" className="page-section">
      <Reveal>
        <h2 className="section-title">About me</h2>
        <p className="mt-3 text-xl text-muted-foreground">Algorithms, Ambition, and Adaptive Solutions</p>
      </Reveal>
      <div className="mt-10 grid gap-12 md:grid-cols-[1.7fr_1fr] md:gap-20">
        <Reveal className="max-w-[65ch] space-y-5">
          <p>
            Currently pursuing my Master of Computing with a specialization in Machine Learning at The Australian National University. With 1.8 years of professional experience at Nagarro, I've architected enterprise-scale solutions and optimized systems for critical business operations.
          </p>
          <p>
            I operate at the intersection of artificial intelligence and real-world impact, from engineering hybrid algorithms for medical diagnostics to developing classification systems for astrophysics research. Whether building neural networks to detect cosmic phenomena or creating automated systems for rocket testing operations, I translate complex problems into elegant solutions. This portfolio isn't just a showcase of technical skills—it's a testament to how I turn innovative ideas into working systems.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-muted-foreground">
            <li className="flex items-center gap-2"><MapPin className="h-5 w-5" /> ACT, Australia</li>
            <li className="flex items-center gap-2"><GraduationCap className="h-5 w-5" /> Computing, ANU</li>
            <li className="flex items-center gap-2"><Rocket className="h-5 w-5" /> Tech Enthusiast</li>
          </ul>
        </Reveal>
        <Reveal>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-1 md:gap-y-5">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse md:flex-row-reverse md:items-baseline md:justify-end md:gap-4">
                <dt className="text-muted-foreground">{stat.label}</dt>
                <dd className="text-5xl leading-none md:w-24">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
