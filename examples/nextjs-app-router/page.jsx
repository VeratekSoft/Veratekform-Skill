import ContactForm from './ContactForm';

export const metadata = {
  title: 'Contact | VeratekForm Next.js Example',
  description: 'Next.js App Router contact form powered by VeratekForm.',
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-slate-900">Contact Us</h1>
      <p className="mb-8 text-slate-600">
        Direct browser submission preserving Origin headers for VeratekForm CORS rules.
      </p>
      <ContactForm />
    </main>
  );
}
