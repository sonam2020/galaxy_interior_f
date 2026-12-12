import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Menu, X, Phone, Mail, MapPin, Check
} from 'lucide-react';
import {
  getServices, getProjects, getTestimonials, getBlogs,
  submitEnquiry
} from './services/api';
import SEO from "./components/SEO";
import Admin from './admin/Admin';

const IMG = {
  hero: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=90',
  about: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',
  kitchen: 'meets_comfort.jpeg',
  living: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85',
  bedroom: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85',
  office: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85',
  bath: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1000&q=85'
};

const initialProjects = [
  { id: 1, title: 'Modern Living Room', category: 'Residential', location: 'Wave City, Ghaziabad', image: IMG.living, description: 'A warm, modern living space with layered lighting and thoughtful details.', featured: true },
  { id: 2, title: 'Contemporary Bedroom', category: 'Residential', location: 'Indirapuram, Ghaziabad', image: IMG.bedroom, description: 'A calming bedroom with custom wardrobes and a soft neutral palette.', featured: true },
  { id: 3, title: 'Modular Kitchen', category: 'Kitchen', location: 'Raj Nagar Extension', image: IMG.kitchen, description: 'A practical modular kitchen with premium finishes and smart storage.', featured: true }
];
const initialServices = [
  ['Residential Interior Design', 'Beautiful, comfortable homes tailored to your lifestyle.', IMG.living],
  ['Commercial Interior Design', 'Functional and inspiring workspaces that drive productivity.', IMG.office],
  ['Modular Kitchen Design', 'Stylish, efficient kitchens with space-smart storage.', IMG.kitchen],
  ['Space Planning & Styling', 'Thoughtful layouts, textures and finishing touches.', IMG.bedroom]
];
const initialTestimonials = [
  { id: 1, name: 'A happy homeowner', place: 'Wave City', quote: 'The team understood exactly what we wanted. The finish, detailing and overall experience were wonderful.', published: true }
];
const initialBlogs = [
  { id: 1, title: 'How to Plan a Modular Kitchen in Ghaziabad', category: 'Kitchen Design', date: '2026-11-20', excerpt: 'A practical guide to layouts, storage, finishes and lighting for a kitchen that works beautifully.', published: true }
];

// Case-insensitive field lookup — works regardless of how Google Sheets headers are capitalised
const getVal = (obj, ...keys) => {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const key of keys) {
    const match = Object.keys(obj).find(k => k.toLowerCase() === key.toLowerCase());
    if (match !== undefined && obj[match] !== '' && obj[match] !== null) return obj[match];
  }
  return undefined;
};
const isPublished = value => value === true || String(value).toLowerCase() === 'true' || value === 1 || value === '1';
const imagePath = (value, fallback) => {
  if (!value) return fallback;
  const path = String(value).trim();
  if (!path) return fallback;
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  return path.startsWith('/') ? path : `/${path.replace(/^public\//, '')}`;
};
const normalizeProject = (p, i) => ({
  id: getVal(p, 'id') ?? i + 1,
  title: getVal(p, 'title', 'name') || 'Untitled project',
  category: getVal(p, 'category') || 'Residential',
  location: getVal(p, 'location') || '',
  image: imagePath(getVal(p, 'image'), IMG.living),
  description: getVal(p, 'description', 'details') || '',
  featured: isPublished(getVal(p, 'featured'))
});
const normalizeTestimonial = (t, i) => ({
  id: getVal(t, 'id') ?? i + 1,
  name: getVal(t, 'name') || 'Customer',
  place: getVal(t, 'place', 'location', 'city') || '',
  quote: getVal(t, 'quote', 'review', 'message', 'testimonial') || '',
  published: getVal(t, 'published') == null ? true : isPublished(getVal(t, 'published'))
});
const normalizeBlog = (b, i) => ({
  id: getVal(b, 'id') ?? i + 1,
  title: getVal(b, 'title') || 'Untitled blog',
  category: getVal(b, 'category') || 'Interior Design',
  date: getVal(b, 'date', 'createdAt', 'created_at', 'publishedAt') || '',
  excerpt: getVal(b, 'excerpt', 'description', 'summary', 'content') || '',
  image: getVal(b, 'image', 'thumbnail') || '',
  published: getVal(b, 'published') == null ? true : isPublished(getVal(b, 'published'))
});
const normalizeService = (s, i) => {
  if (Array.isArray(s)) return s;
  return [
    getVal(s, 'name', 'title', 'service') || `Service ${i + 1}`,
    getVal(s, 'description', 'details', 'about') || '',
    imagePath(getVal(s, 'image', 'photo', 'img'), initialServices[i]?.[2] || IMG.living)
  ];
};

function Header() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc]);
  const links = [['Home', '/'], ['About Us', '/about'], ['Services', '/services'], ['Projects', '/projects'], ['Gallery', '/gallery'], ['Blog', '/blog'], ['Contact', '/contact']];
  return <header className="site-header"><div className="nav-wrap">
   <Link to="/" className="logo">
  <img
    src="logo/Galaxy interiors logo 2.webp"
    alt="Galaxy Interiors"
    className="logo-image"
  />
</Link>
    <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'}>{links.map(([n, p]) => <NavLink key={p} to={p} end={p === '/'}>{n}</NavLink>)}<Link className="nav-quote" to="/contact">GET A QUOTE <ArrowUpRight size={14} /></Link></nav>
  </div></header>;
}
function Footer() {
  return <footer className="footer"><div className="container footer-grid">
    <div>
      <Link to="/" className="footer-logo">
  <img
    src="logo/footer_logo.webp"
    alt="Galaxy Interiors"
    className="footer-logo-image"
  />
</Link>
      <p>Thoughtfully designed interiors that reflect your lifestyle and personality.</p></div>
    <div><h4>Explore</h4><Link to="/">Home</Link><Link to="/about">About Us</Link><Link to="/services">Services</Link><Link to="/contact">Contact</Link></div>
    <div><h4>Discover</h4><Link to="/projects">Projects</Link><Link to="/gallery">Gallery</Link><Link to="/blog">Journal</Link><Link to="/contact">Get a quote</Link></div>
    <div><h4>Connect with us</h4><p><Phone size={14} /> +91 98765 43210</p><p><Mail size={14} /> hello@galaxyinteriors.com</p><div className="socials"><a href="https://instagram.com" target="_blank" rel="noreferrer">◎</a><a href="https://facebook.com" target="_blank" rel="noreferrer">f</a><a href="https://linkedin.com" target="_blank" rel="noreferrer">in</a></div></div>
  </div><div className="footer-bottom container"><span>© {new Date().getFullYear()} Galaxy Interiors. All rights reserved.</span><span>Designed with care in Ghaziabad</span></div></footer>;
}
function PageBanner({ title }) {
  return <section className="page-banner"><div className="banner-image" style={{ backgroundImage: `url(${IMG.hero})` }} /><div className="container banner-content"><p>HOME / {title.toUpperCase()}</p><h1>{title}</h1></div></section>;
}
function SectionHead({ eyebrow, title, desc, center = false }) {
  return <div className={`section-head ${center ? 'center' : ''}`}><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{desc && <p>{desc}</p>}</div>;
}
function ProjectCard({ project, onClick }) {
  return <article className="project-card" onClick={onClick}><div className="project-image"><img src={project.image} alt={project.title} /><span className="image-arrow"><ArrowUpRight /></span></div><div className="project-meta"><div><h3>{project.title}</h3><p>{project.category} · {project.location}</p></div><ArrowRight size={19} /></div></article>;
}
function ServiceCard({ service, i }) {
  return <Link to="/services" className="service-card"><img src={service[2]} alt={service[0]} /><div><span>0{i + 1}</span><h3>{service[0]}</h3><p>{service[1]}</p><ArrowUpRight /></div></Link>;
}
function EnquiryForm({ services }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const submit = async e => {
    e.preventDefault();
    setSending(true); setError(''); setSent(false);
    try {
      await submitEnquiry(form);
      setSent(true);
      setForm({ name: '', email: '', phone: '', service: '', message: '' });
    } catch (err) {
      console.error('Enquiry API Error:', err);
      setError(err.message || 'Unable to submit your enquiry. Please try again.');
    } finally {
      setSending(false);
    }
  };
  return <form className="enquiry-form" onSubmit={submit}>
    {sent && <div className="success-msg"><Check size={17} /> Thank you! Your enquiry has been received. We’ll contact you soon.</div>}
    {error && <div className="error-msg">{error}</div>}
    <div className="form-row">
      <label>Your Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Enter your name" /></label>
      <label>Email Address<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
    </div>
    <div className="form-row">
      <label>Phone Number<input required pattern="[0-9+() -]{8,16}" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
      <label>Service Interested In<select value={form.service} onChange={e => setForm({ ...form, service: e.target.value })}><option value="">Select a service</option>{services.map((s, i) => <option key={`${s[0]}-${i}`} value={s[0]}>{s[0]}</option>)}</select></label>
    </div>
    <label>Your Message<textarea required rows="4" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Tell us a little about your project..." /></label>
    <button className="btn btn-dark" type="submit" disabled={sending}>{sending ? 'SENDING...' : 'SEND ENQUIRY'} <ArrowRight size={16} /></button>
  </form>;
}
function Home({ projects, services, testimonials }) {
  const featured = projects.filter(p => p.featured).slice(0, 4);
  return <>
      <SEO
        title="Best Interior Designers in Ghaziabad"
        description="Galaxy Interiors offers modern home interiors, residential interior design, modular kitchens and commercial interior solutions in Ghaziabad, Wave City and Delhi NCR."
        keywords="Interior Designers in Ghaziabad, Home Interior Design, Modular Kitchen Ghaziabad, Residential Interior Design, Commercial Interior Design"
        url="/"
      />
    <section className="hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(35,20,13,.76),rgba(35,20,13,.12)),url(${IMG.hero})` }}><div className="container hero-content"><span className="eyebrow light">GALAXY INTERIORS · GHAZIABAD</span><h1>DESIGNING SPACES.<br />CREATING<br /><em>EXPERIENCES.</em></h1><p>Thoughtfully designed interiors that reflect your lifestyle and personality.</p><div className="hero-actions"><Link className="btn btn-primary" to="/projects">EXPLORE OUR PROJECTS <ArrowRight size={16} /></Link><Link className="btn btn-outline-light" to="/contact">GET IN TOUCH</Link></div></div><div className="hero-note">INTERIORS THAT FEEL LIKE YOU <span>01 — 04</span></div></section>
    <section className="intro-section container"><div className="intro-image"><img src={IMG.kitchen} alt="Modern modular kitchen interior design by Galaxy Interiors in Ghaziabad" /></div><div className="intro-copy"><span className="eyebrow">WELCOME TO GALAXY</span><h2>WHERE ELEGANCE<br />MEETS COMFORT</h2><p>Galaxy Interiors is a creative interior design studio that transforms spaces into beautiful, functional, and aesthetically pleasing environments. We blend thoughtful design with your everyday needs.</p><Link className="text-link" to="/about">DISCOVER MORE <ArrowRight size={15} /></Link></div></section>
    <section className="section container"><SectionHead eyebrow="WHAT WE DO" title="COMPLETE INTERIOR SOLUTIONS" desc="From homes to workplaces, we create spaces that combine creativity, functionality and timeless style." /><div className="services-grid">{services.map((s, i) => <ServiceCard service={s} i={i} key={`${s[0]}-${i}`} />)}</div></section>
    <section className="section projects-section"><div className="container"><div className="section-top">
      <SectionHead eyebrow="FEATURED PROJECTS" title="A GLIMPSE OF OUR WORK" desc="A selection of spaces shaped around the people who live and work in them." />
      <Link className="text-link" to="/projects">VIEW ALL PROJECTS <ArrowRight size={15} /></Link>
      </div><div className="projects-grid">{featured.map(p => <ProjectCard key={p.id} project={p} onClick={() => { window.location.href = '/projects'; }} />)}</div>
      </div></section>
    <section className="approach-band"><div className="container approach-inner"><div><span className="eyebrow light">OUR PROMISE</span><h2>GOOD DESIGN IS<br />FELT EVERY DAY.</h2></div>{[['01', 'Understand your vision'], ['02', 'Thoughtful planning'], ['03', 'Personalised design'], ['04', 'Seamless execution']].map(x => <div className="approach-item" key={x[0]}><span>{x[0]}</span><p>{x[1]}</p></div>)}</div></section>
    <section className="section container"><SectionHead eyebrow="KIND WORDS" title="BUILT ON TRUST, MADE WITH CARE" center /><div className="testimonial-grid">{testimonials.filter(t => t.published).slice(0, 2).map(t => <div className="testimonial" key={t.id}><div className="stars">★★★★★</div><p>“{t.quote}”</p><strong>{t.name}</strong><small>{t.place}</small></div>)}</div>{!testimonials.length && <p className="empty-state">Customer reviews will be added soon.</p>}</section>
    <section className="cta-section"><div className="container cta-inner"><div><span className="eyebrow light">HAVE A PROJECT IN MIND?</span><h2>LET'S CREATE SOMETHING<br />BEAUTIFUL TOGETHER.</h2></div><Link to="/contact" className="btn btn-cream">START A CONVERSATION <ArrowUpRight size={16} /></Link></div></section>
  </>;
}
function About() {
  return <>
  <SEO
  title="About Galaxy Interiors"
  description="Learn about Galaxy Interiors, offering creative residential and commercial interior design solutions in Ghaziabad and Delhi NCR."
  keywords="About Galaxy Interiors, Interior Designers Ghaziabad, Interior Design Company"
  url="/about"
/>
  <PageBanner title="About Us" /><section className="section container split-section"><div className="split-image"><img src={IMG.about} alt="Interior design" /></div><div><span className="eyebrow">OUR STORY</span><h2>WHERE ELEGANCE<br />MEETS COMFORT</h2><p>Galaxy Interiors transforms ordinary spaces into extraordinary experiences. We believe a home should be more than beautiful — it should feel like you. Our approach brings together aesthetics, functionality and your unique lifestyle.</p><p>Based in Ghaziabad, we work with homeowners and businesses across Ghaziabad and Wave City to create considered, comfortable spaces.</p></div></section><section className="container approach-strip">{[['01', 'Understand', 'We listen to your needs and vision.'], ['02', 'Plan', 'We plan every detail with purpose.'], ['03', 'Design', 'We bring your style to life.'], ['04', 'Execute', 'We deliver with care and attention.']].map(a => <div key={a[0]}><span>{a[0]}</span><h3>{a[1]}</h3><p>{a[2]}</p></div>)}</section><section className="section container split-section reverse"><div><span className="eyebrow">OUR PHILOSOPHY</span><h2>A PASSION FOR<br />BEAUTIFUL SPACES</h2><p>We believe great design is not just about looks — it is about how a space makes you feel. That is why we create interiors that are elegant, comfortable and timeless.</p><Link to="/contact" className="text-link">LET'S TALK <ArrowRight size={15} /></Link></div><div className="split-image"><img src={IMG.bedroom} alt="Elegant bedroom" /></div></section></>;
}
function Services({ services }) {
  return <>
  <SEO
  title="Interior Design Services in Ghaziabad"
  description="Explore Galaxy Interiors services including residential interiors, modular kitchens and commercial interior design."
  keywords="Interior Design Services, Modular Kitchen Ghaziabad, Residential Interior Design"
  url="/services"
/>
  <PageBanner title="Our Services" /><section className="section container"><SectionHead eyebrow="WHAT WE DO" title="COMPLETE INTERIOR SOLUTIONS" desc="From homes to workplaces, we offer end-to-end interior design services that combine creativity, functionality and timeless style." /><div className="service-detail-grid">{services.map((s, i) => <article className="service-detail" key={`${s[0]}-${i}`}><img src={s[2]} alt={s[0]} /><div><span className="eyebrow">0{i + 1} / OUR SERVICES</span><h3>{s[0]}</h3><p>{s[1]}</p><Link to="/contact" className="text-link">DISCUSS YOUR PROJECT <ArrowRight size={15} /></Link></div></article>)}</div></section><section className="cta-section"><div className="container cta-inner"><h2>READY TO TRANSFORM<br />YOUR SPACE?</h2><Link to="/contact" className="btn btn-cream">GET A QUOTE <ArrowRight size={16} /></Link></div></section></>;
}
function Projects({ projects }) {
  const [filter, setFilter] = useState('All Projects');
  const [selected, setSelected] = useState(null);
  const cats = ['All Projects', 'Residential', 'Commercial', 'Kitchen', 'Others'];
  const shown = projects.filter(p => filter === 'All Projects' || p.category === filter);
  return <>
  <SEO
  title="Interior Design Projects"
  description="Explore completed residential and commercial interior design projects by Galaxy Interiors in Ghaziabad and Delhi NCR."
  keywords="Interior Design Projects, Home Interior Projects, Galaxy Interiors"
  url="/projects"
/>
  <PageBanner title="Our Projects" /><section className="section container"><SectionHead eyebrow="FEATURED PROJECTS" title="A GLIMPSE OF OUR WORK" desc="Explore our completed interior design projects, crafted with creativity, precision and a deep understanding of each client's vision." /><div className="filter-row">{cats.map(c => <button className={filter === c ? 'filter active' : 'filter'} onClick={() => setFilter(c)} key={c}>{c}</button>)}</div><div className="projects-grid">{shown.map(p => <ProjectCard key={p.id} project={p} onClick={() => setSelected(p)} />)}</div>{!shown.length && <p className="empty-state">Projects will be added soon.</p>}</section>{selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="project-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}><X /></button><img src={selected.image} alt={selected.title} /><div><span className="eyebrow">{selected.category} · {selected.location}</span><h2>{selected.title}</h2><p>{selected.description}</p><Link className="btn btn-dark" to="/contact">ENQUIRE ABOUT A PROJECT <ArrowRight size={15} /></Link></div></div></div>}</>;
}
function Gallery({ projects }) {
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState(null);
  const cats = ['All', 'Living Room', 'Bedroom', 'Kitchen', 'Office', 'Others'];
  const shown = projects.filter(p => filter === 'All' || (filter === 'Kitchen' ? p.category === 'Kitchen' : filter === 'Office' ? p.category === 'Commercial' : filter === 'Others' ? p.category === 'Others' : p.title.toLowerCase().includes(filter.toLowerCase()) || p.category === 'Residential'));
  return <>
  <SEO
  title="Interior Design Gallery"
  description="View beautiful home interiors, modular kitchens and modern interior design ideas by Galaxy Interiors."
  keywords="Interior Design Gallery, Modular Kitchen Images, Home Interior Designs"
  url="/gallery"
/>
  <PageBanner title="Gallery" /><section className="section container"><SectionHead eyebrow="OUR GALLERY" title="INTERIORS THAT INSPIRE" desc="A curated collection of our design spaces, showcasing the perfect blend of style, comfort and functionality." /><div className="filter-row">{cats.map(c => <button key={c} className={filter === c ? 'filter active' : 'filter'} onClick={() => setFilter(c)}>{c}</button>)}</div><div className="gallery-grid">{shown.map(p => <button key={p.id} onClick={() => setActive(p)}><img src={p.image} alt={p.title} /><span>{p.title} <ArrowUpRight size={16} /></span></button>)}</div></section>{active && <div className="lightbox" onClick={() => setActive(null)}><button><X /></button><img src={active.image} alt={active.title} /><p>{active.title}</p></div>}</>;
}
function Blog({ blogs }) {
  return <>
  <SEO
  title="Interior Design Tips and Ideas"
  description="Read useful interior design tips, home decoration ideas and modular kitchen inspiration from Galaxy Interiors."
  keywords="Interior Design Tips, Home Decoration Ideas, Modular Kitchen Ideas"
  url="/blog"
/>
  <PageBanner title="Journal" /><section className="section container"><SectionHead eyebrow="IDEAS & INSPIRATION" title="THE GALAXY JOURNAL" desc="Thoughtful ideas and practical inspiration for creating a home you love." /><div className="blog-grid">{blogs.filter(b => b.published).map(b => <article className="blog-card" key={b.id}><img src={imagePath(b.image, IMG.living)} alt={b.title} /><div><span className="eyebrow">{b.category} {b.date ? `· ${b.date}` : ''}</span><h3>{b.title}</h3><p>{b.excerpt}</p><Link to="/contact" className="text-link">ASK US MORE <ArrowRight size={15} /></Link></div></article>)}</div>{!blogs.length && <p className="empty-state">Blog posts will be added soon.</p>}</section></>;
}
function Contact({ services }) {
  return <>
  <SEO
  title="Contact Galaxy Interiors"
  description="Contact Galaxy Interiors for residential interior design, modular kitchens and commercial interior solutions in Ghaziabad."
  keywords="Contact Interior Designer Ghaziabad, Galaxy Interiors Contact"
  url="/contact"
/>
  <PageBanner title="Contact Us" /><section className="section container contact-layout"><div className="contact-copy"><span className="eyebrow">LET'S CONNECT</span><h2>LET'S CREATE<br />SOMETHING BEAUTIFUL.</h2><p>Have a project in mind? Get in touch with us to discuss your ideas and explore how we can bring your vision to life.</p><div className="contact-info"><div><Mail /><span><b>Email Us</b><small>hello@galaxyinteriors.com</small></span></div><div><Phone /><span><b>Call Us</b><small>+91 98765 43210</small></span></div><div><MapPin /><span><b>Service Areas</b><small>Ghaziabad · Wave City · Delhi NCR</small></span></div></div><a className="whatsapp-link" href="https://wa.me/919876543210" target="_blank" rel="noreferrer">CHAT ON WHATSAPP <ArrowUpRight size={15} /></a></div><div className="contact-form-card"><h3>SEND US A MESSAGE</h3><p>Tell us about the space you have in mind.</p><EnquiryForm services={services} /></div></section><section className="map-section"><div className="container map-placeholder"><MapPin size={28} /><h3>Serving Ghaziabad & Wave City</h3><p>Contact us to arrange a site visit and consultation.</p></div></section></>;
}
function AdminLogin() {
  const [email, setEmail] = useState('admin@galaxyinteriors.com');
  const [password, setPassword] = useState('Galaxy@123');
  const [error, setError] = useState('');
  const nav = useNavigate();
  const submit = e => {
    e.preventDefault();
    if (email === 'admin@galaxyinteriors.com' && password === 'Galaxy@123') {
      sessionStorage.setItem('galaxy_admin', 'yes'); nav('/admin');
    } else setError('Invalid credentials. Please try again.');
  };
  return <div className="login-page"><form className="login-card" onSubmit={submit}><Link to="/" className="logo"><span className="logo-main">GALAXY</span><span className="logo-sub">— INTERIORS —</span></Link><span className="eyebrow">ADMIN PORTAL</span><h1>Welcome back.</h1><p>Sign in to view website content and enquiries.</p>{error && <div className="error-msg">{error}</div>}<label>Email Address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label><button className="btn btn-dark">SIGN IN <ArrowRight size={16} /></button><small>Demo login: admin@galaxyinteriors.com / Galaxy@123</small><Link to="/">← Back to website</Link></form></div>;
}
function App() {
  const [projects, setProjects] = useState(initialProjects);
  const [services, setServices] = useState(initialServices);
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [blogs, setBlogs] = useState(initialBlogs);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  useEffect(() => {
    let active = true;
    async function loadWebsiteData() {
      const results = await Promise.allSettled([getProjects(), getServices(), getTestimonials(), getBlogs()]);
      if (!active) return;
      const [p, s, t, b] = results;
      if (p.status === 'fulfilled' && Array.isArray(p.value)) setProjects(p.value.map(normalizeProject));
      else if (p.status === 'rejected') console.error('Projects API Error:', p.reason);
      if (s.status === 'fulfilled' && Array.isArray(s.value) && s.value.length) setServices(s.value.map(normalizeService));
      else if (s.status === 'rejected') console.error('Services API Error:', s.reason);
      if (t.status === 'fulfilled' && Array.isArray(t.value)) setTestimonials(t.value.map(normalizeTestimonial));
      else if (t.status === 'rejected') { console.error('Testimonials API Error:', t.reason); setApiError('Testimonials could not be loaded from Google Sheets.'); }
      if (b.status === 'fulfilled' && Array.isArray(b.value)) setBlogs(b.value.map(normalizeBlog));
      else if (b.status === 'rejected') { console.error('Blogs API Error:', b.reason); setApiError('Blogs could not be loaded from Google Sheets.'); }
      setLoading(false);
    }
    loadWebsiteData();
    return () => { active = false; };
  }, []);
  if (loading) return <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>Loading website content...</div>;
  return <Routes>
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin/*" element={<Admin />} />
    <Route path="*" element={<><Header />{apiError && <div className="container" role="status">{apiError}</div>}<Routes>
      <Route path="/" element={<Home projects={projects} services={services} testimonials={testimonials} />} />
      <Route path="/about" element={<About />} />
      <Route path="/services" element={<Services services={services} />} />
      <Route path="/projects" element={<Projects projects={projects} />} />
      <Route path="/gallery" element={<Gallery projects={projects} />} />
      <Route path="/blog" element={<Blog blogs={blogs} />} />
      <Route path="/contact" element={<Contact services={services} />} />
    </Routes>
    <Footer /></>} />
  </Routes>;
}
export default App;
