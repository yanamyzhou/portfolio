/**
 * The case studies come out of Figma as plain <p> and <div> text. This gives them a real outline,
 * for screen readers and search engines, without changing how anything looks:
 *   h1  project title
 *   h2  each section (Impact, Challenge, Research...)
 *   h3  the named parts inside a section
 */
const parts = {
  markit: [
    'Why collaborative lists became a core workflow', 'Why onboarding leads into list creation',
    'Selected items looked almost the same as unselected ones.', 'Search showed a large image but left out the details shoppers compare.', 'The sign-up screen was only a button, with nothing explaining it.',
    'Compare products across multiple stores', 'Discover savings across nearby stores', 'Plan and shop from one shared list',
  ],
  'orange-county-designathon': ['1. Create a memorable and immersive experience', '2. Make important event information easy to find', 'Color', 'Typography', 'Characters'],
  claris: [
    'Six disconnected systems', 'Scattered information', 'Different responsibilities', 'Non-linear testing',
    'Make progress visible', 'Support flexible testing', 'Keep evidence connected', 'Connect findings to outcomes',
    'Scheduling workflow', 'Summary', 'Business validation', 'Design handoff',
    'Understand the system before designing', 'Design around how users actually work', 'AI accelerates execution, not design judgment',
  ],
  jpmorganchase: ['Verbose text display', 'KPI split display', 'Final solution'],
  'anteater-awards': ['CampusGroups', 'Google Form', 'Instagram', 'Email Newsletters', 'Official Launch', 'One Destination', 'Reusable Foundation'],
};
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/&/g, '&(?:amp;)?').replace(/ /g, '\\s+');

export function addHeadings(html, slug) {
  // text blocks never nest inside each other here, so the next closing tag is always the right one
  const swap = (open, level) => { html = html.replace(new RegExp(`<(p|div)((?=[ >])${open}[^>]*)>((?:(?!</?(?:p|div)\\b)[\\s\\S])*)</\\1>`, 'g'), `<h${level}$2>$3</h${level}>`); };
  // project title: the second line of the title block (the first is the small role and year line)
  const head = html.indexOf('data-cs-head');
  if (head > -1) html = html.slice(0, head) + html.slice(head).replace(/(<p(?: [^>]*)?>[\s\S]*?<\/p>\s*)<p( [^>]*)?>([\s\S]*?)<\/p>/, '$1<h1$2>$3</h1>');
  else swap('[^>]*class="[^"]*\\bcl-title\\b', 1);
  swap('[^>]*id="sec-', 2);
  swap('[^>]*class="(?:[^"]* )?cs-sub(?:title)?[ "]', 3);
  for (const t of parts[slug] ?? []) {
    const re = new RegExp(`<(p|div)((?: [^>]*)?)>(\\s*${esc(t)}\\s*)</\\1>`);
    if (!re.test(html)) throw new Error(`Heading "${t}" not found in ${slug}. Update src/lib/headings.js.`);
    html = html.replace(re, '<h3$2>$3</h3>');
  }
  return html.replace(/<h4\b/g, '<h3').replace(/<\/h4>/g, '</h3>');
}
