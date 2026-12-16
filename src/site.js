// Site-wide settings. Fill in your real links here.
export const site = {
  name: 'Amy Zhou',
  email: 'mailto:hello@example.com',                 // TODO: your email
  linkedin: 'https://www.linkedin.com/in/your-handle', // TODO: your LinkedIn URL
  resume: '/resume.pdf',                              // TODO: drop resume.pdf into /public
  tagline: 'From sketch to mobile to desktop, powered by jasmine milk tea',
};

export const projects = [
  {
    slug: 'jpmorganchase',
    title: 'JPMorganChase',
    blurb: 'Designing a unified loan repricing workflow for commercial banking',
    image: '/images/card-jpmc.webp',
    alt: 'JPMorganChase Commercial Loan Portal repricing screen in a browser window',
    color: 'var(--card-jpmc)',
    layout: 'browser-raw',
    video: '/videos/card-jpmc.mp4',
  },
  {
    slug: 'orange-county-designathon',
    title: 'Orange County Designathon',
    blurb: 'Designing the official website for a collegiate design hackathon',
    image: '/images/card-designathon.webp',
    alt: 'Designathon 2025 website hero with a pastel roller coaster and clouds',
    color: 'var(--card-designathon)',
    layout: 'screen',
    video: '/videos/card-designathon.mp4',
    heroFirst: true, // case study opens with the cover, then the title, then the details row
  },
  {
    slug: 'markit',
    title: 'markit',
    blurb: 'Designing one place to compare grocery prices across stores',
    image: '/images/card-markit.webp',
    alt: 'Three iPhone screens from the markit grocery app',
    color: 'var(--card-markit)',
    layout: 'full',
    video: '/videos/mk-card.mp4',
  },
  {
    slug: 'anteater-awards',
    title: 'Anteater Awards',
    blurb: 'Elevating a campus recognition platform through strategic redesign',
    image: '/images/card-anteater.webp',
    alt: 'UCI Anteater Awards nominations website homepage in a browser window',
    color: 'var(--card-anteater)',
    layout: 'windows',
    video: '/videos/card-anteater.mp4',
  },
];
