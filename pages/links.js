import Head from 'next/head';
import { absoluteUrl } from '../lib/site';

const links = [
  {
    title: 'grove — Daily Focus Timer',
    description:
      'Own your time. Set your daily free-time budget, assign tasks a share of it, and see exactly how long you have for each one. Fully offline, private, and free forever.',
    href: 'https://grove.mobile',
    cta: 'Visit grove.mobile',
    hero: true,
    image: 'https://grove.mobile/screenshots/home.png',
    chips: ['Fully offline', 'Private by design', 'Free forever'],
    note: 'Store links coming soon',
  },
  {
    title: 'Portfolio & blog',
    description: 'Projects and writing at jeremycastillo.net',
    href: 'https://jeremycastillo.net',
    cta: 'jeremycastillo.net',
  },
  {
    title: 'Instagram',
    description: '@jeremycastillo.io',
    href: 'https://www.instagram.com/jeremycastillo.io',
    cta: 'Follow on Instagram',
  },
];

const styles = {
  page: {
    minHeight: '100vh',
    background: '#1c1f24',
    color: '#e8eaed',
    fontFamily: "'Montserrat', system-ui, sans-serif",
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '48px 20px 64px',
    boxSizing: 'border-box',
  },
  column: { width: '100%', maxWidth: 480 },
  header: { textAlign: 'center', marginBottom: 36 },
  name: {
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontSize: 32,
    fontWeight: 600,
    margin: '0 0 8px',
    color: '#f2f4f6',
  },
  tagline: { margin: 0, color: '#9aa3ad', fontSize: 15 },
  card: {
    display: 'block',
    background: '#22262d',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    textDecoration: 'none',
    color: 'inherit',
    boxShadow: '8px 8px 16px #15181c, -8px -8px 16px #2a2f37',
  },
  heroImage: {
    width: '100%',
    maxWidth: 260,
    display: 'block',
    margin: '0 auto 20px',
    borderRadius: 16,
  },
  cardTitle: { fontSize: 20, fontWeight: 700, margin: '0 0 8px', color: '#f2f4f6' },
  cardDescription: { margin: '0 0 16px', color: '#b6bdc6', fontSize: 15, lineHeight: 1.55 },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  chip: {
    fontSize: 12,
    color: '#5eead4',
    border: '1px solid rgba(94, 234, 212, 0.35)',
    borderRadius: 999,
    padding: '4px 10px',
  },
  cta: {
    display: 'block',
    textAlign: 'center',
    background: '#0d9488',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: 16,
    borderRadius: 14,
    padding: '14px 20px',
  },
  note: { textAlign: 'center', color: '#7c8590', fontSize: 13, margin: '12px 0 0' },
  footer: { textAlign: 'center', color: '#5f6770', fontSize: 13, marginTop: 12 },
};

export default function Links() {
  return (
    <main style={styles.page}>
      <Head>
        <title>Jeremy Maxwell Castillo — Links</title>
        <meta
          name="description"
          content="Links for Jeremy Maxwell Castillo, featuring grove, a daily focus timer."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={absoluteUrl('/links')} />
      </Head>
      <div style={styles.column}>
        <header style={styles.header}>
          <h1 style={styles.name}>Jeremy Maxwell Castillo</h1>
          <p style={styles.tagline}>Builder of grove and other things</p>
        </header>

        {links.map((link) => (
          <a key={link.href} href={link.href} style={styles.card}>
            {link.hero && link.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={link.image} alt="grove app screenshot" style={styles.heroImage} />
            ) : null}
            <h2 style={styles.cardTitle}>{link.title}</h2>
            <p style={styles.cardDescription}>{link.description}</p>
            {link.chips ? (
              <div style={styles.chips}>
                {link.chips.map((chip) => (
                  <span key={chip} style={styles.chip}>
                    {chip}
                  </span>
                ))}
              </div>
            ) : null}
            <span style={styles.cta}>{link.cta}</span>
            {link.note ? <p style={styles.note}>{link.note}</p> : null}
          </a>
        ))}

        <p style={styles.footer}>jeremycastillo.net</p>
      </div>
    </main>
  );
}
