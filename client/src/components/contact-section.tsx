import { useState } from 'react';
import { Cloud, Github, Linkedin, Mail, MapPin, Send } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { useToast } from '../hooks/use-toast';
import Reveal from './reveal';

const EMAIL = 'tanishaofficial30@gmail.com';

const socialLinks = [
  { icon: Github, label: 'GitHub', url: 'https://github.com/TanishaSharma01' },
  { icon: Linkedin, label: 'LinkedIn', url: 'https://www.linkedin.com/in/tanisha-sharma-465aa71b6/' },
  { icon: Cloud, label: 'Google Cloud Skills', url: 'https://www.cloudskillsboost.google/public_profiles/b04b5108-59f9-4ad6-bc54-13cd652522e4' },
];

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    
    try {
      // Pass the actual form data to EmailJS
      await emailjs.send(
        "service_cz72mgd", 
        "template_3g8xnwc", 
        {
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message
        },
        "DkTSYj_nCo6V40-nm" // public key
      );
      
      toast({
        title: "Message sent!",
        description: "Thank you for your message! I'll get back to you soon.",
      });
      
      // Reset form
      setFormData({ name: '', email: '', subject: '', message: '' });
      
    } catch (error) {
      console.error('EmailJS error:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSending(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <section id="contact" className="page-section">
      <div className="grid gap-12 md:grid-cols-[1fr_1.3fr] md:gap-20">
        <Reveal>
          <h2 className="section-title">Let's connect</h2>
          <ul className="mt-8 space-y-4">
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 shrink-0" />
              <a href={`mailto:${EMAIL}`} className="text-link break-all">{EMAIL}</a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-5 w-5 shrink-0" /> ACT, Australia
            </li>
            {socialLinks.map((social) => (
              <li key={social.label} className="flex items-center gap-3">
                <social.icon className="h-5 w-5 shrink-0" />
                <a href={social.url} target="_blank" rel="noopener noreferrer" className="text-link">{social.label}</a>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal>
          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-card p-6 text-card-foreground sm:p-8">
            <div>
              <label htmlFor="name" className="mb-1.5 block">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="field"
                placeholder="Your Name"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="field"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label htmlFor="subject" className="mb-1.5 block">
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                required
                className="field"
                placeholder="Project Discussion"
              />
            </div>
            <div>
              <label htmlFor="message" className="mb-1.5 block">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={5}
                className="field resize-y"
                placeholder="Hi Tanisha, I would like to discuss..."
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Send className="h-5 w-5" />
              {sending ? 'Sending...' : 'Send message'}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
