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
    slug: 'claris',
    company: 'JPMorganChase',
    title: 'CLARIS',
    blurb: 'A 0-to-1 platform that connects the fragmented field exam process',
    image: '/images/card-claris.webp',
    alt: 'CLARIS Field Exam workspace walkthrough',
    color: 'var(--card-claris)',
    layout: 'screen',
    fitWhole: true,
    anchorLeft: true,
    video: '/videos/card-claris.mp4',
    zeroIntro: true,
  },
  {
    slug: 'jpmorganchase',
    company: 'JPMorganChase',
    title: 'Commercial Loan Portal',
    blurb: 'A unified loan repricing workflow for commercial banking',
    image: '/images/card-jpmc.webp',
    alt: 'JPMorganChase Commercial Loan Portal repricing screen in a browser window',
    color: 'var(--card-jpmc)',
    fade: 'var(--card-jpmc-fade)',
    layout: 'screen',
    anchorLeft: true,
    video: '/videos/card-jpmc.mp4',
    logoIntro: true,
    logoOnly: true, // the card is just the wordmark, replaying like a GIF
  },
  {
    slug: 'markit',
    title: 'markit',
    blurb: 'One app to compare grocery prices across stores (2nd of 9 teams)',
    image: '/images/card-markit.webp',
    alt: 'Three iPhone screens from the markit grocery app',
    color: 'var(--card-markit)',
    layout: 'phones',
    phones: { left: '/images/work/markit/card-login.webp', right: '/images/work/markit/card-list.webp' },
    video: '/videos/card-markit-phone.mp4',
  },
  {
    slug: 'orange-county-designathon',
    title: 'UCI Orange County Designathon',
    blurb: 'The official website for a collegiate design hackathon',
    image: '/images/card-designathon.webp',
    alt: 'Designathon 2025 website hero with a pastel roller coaster and clouds',
    color: 'var(--card-designathon)',
    layout: 'screen',
    video: '/videos/card-designathon-loop.mp4',
    peekabooIntro: true,
  },
  {
    slug: 'anteater-awards',
    hidden: true, // not listed on the site; the page still exists. Remove this line to bring it back.
    title: 'Anteater Awards',
    blurb: 'Elevating a campus recognition platform through strategic redesign',
    image: '/images/card-anteater.webp',
    alt: 'UCI Anteater Awards nominations website homepage in a browser window',
    color: 'var(--card-anteater)',
    layout: 'windows',
    video: '/videos/card-anteater.mp4',
  },
];
