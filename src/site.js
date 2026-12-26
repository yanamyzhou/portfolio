// Site-wide settings. Fill in your real links here.
export const site = {
  name: 'Amy Zhou',
  email: 'mailto:yanamyzhou@gmail.com',
  linkedin: 'https://www.linkedin.com/in/yanamyzhou',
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
    animAlt: 'Animation: six disconnected systems become one connected field exam workspace, CLARIS',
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
    blurb: 'Simplifying commercial loan repricing from 60 minutes to 10 minutes',
    image: '/images/card-jpmc.webp',
    alt: 'JPMorganChase Commercial Loan Portal repricing screen in a browser window',
    animAlt: 'JPMorganChase logo',
    color: 'var(--card-jpmc)',
    fade: 'var(--card-jpmc-fade)',
    layout: 'screen',
    anchorLeft: true,
    video: '/videos/card-jpmc.mp4',
    scene: { name: 'loan-portal', loop: 6.8 }, // light sweeping across the wordmark
  },
  {
    slug: 'markit',
    title: 'markit',
    blurb: 'Helping shoppers compare grocery prices and plan purchases together (2nd of 9 teams)',
    image: '/images/card-markit.webp',
    alt: 'Three iPhone screens from the markit grocery app',
    animAlt: 'Animation: Amy and her mom share one grocery list, buy it all at the cheapest store, and eat hot pot together',
    color: 'var(--card-markit)',
    layout: 'phones',
    phones: { left: '/images/work/markit/card-login.webp', right: '/images/work/markit/card-list.webp' },
    video: '/videos/card-markit-phone.mp4',
    // under Impact on the case study: three phones, left to right
    phoneCaptions: [
      { text: 'Get started', alt: 'markit welcome screen' },
      { text: 'Compare prices by store', alt: 'Comparing bok choy prices by store and adding one to a list' },
      { text: 'Keep one shared list', alt: "Jane's shared grocery list" },
    ],
    scene: { name: 'markit', loop: 23.8, rate: 0.92 }, // one list, one stop: hot pot with Mom
  },
  {
    slug: 'orange-county-designathon',
    title: 'UCI Orange County Designathon',
    blurb: 'An immersive designathon website for 300+ designers',
    image: '/images/card-designathon.webp',
    alt: 'Designathon 2025 website hero with a pastel roller coaster and clouds',
    animAlt: 'Animation: animals play hide and peek in the clouds, then the Designathon 2025 website appears',
    color: 'var(--card-designathon)',
    layout: 'screen',
    video: '/videos/card-designathon-loop.mp4',
    scene: { name: 'designathon', loop: 7.75 }, // hide and peek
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
