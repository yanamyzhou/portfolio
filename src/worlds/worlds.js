/** The four worlds: what each one is called, what it says, and where its front wall sits on the street (painted units). */
import { projects } from '../site.js';
import * as stories from './stories.js';
const blurb = (slug) => projects.find((p) => p.slug === slug).blurb;
export const WORLDS = [
  { id: 'claris', slug: 'claris', art: 'claris', cell: 2, name: 'CLARIS', title: 'CLARIS', blurb: blurb('claris'), locked: true, room: [47, 64, 79], focus: 0.59, color: ['#CFE0F1', '#3F456B'], story: stories.claris },
  { id: 'loan-portal', slug: 'jpmorganchase', art: 'loan', cell: 1, name: 'Loan portal', title: 'Commercial Loan Portal', blurb: blurb('jpmorganchase'), locked: true, room: [46, 88, 49], focus: 0.555, color: ['#F8E5B2', '#5E4F55'], story: stories.loan },
  { id: 'markit', slug: 'markit', art: 'markit', cell: 0, name: 'markit', title: 'markit', blurb: blurb('markit'), room: [46, 58, 73], focus: 0.54, color: ['#DDEBD8', '#4F5A5C'], story: stories.markit },
  { id: 'designathon', slug: 'orange-county-designathon', art: 'design', cell: 3, name: 'Designathon', title: 'UCI Orange County Designathon', blurb: blurb('orange-county-designathon'), room: [44, 60, 50], focus: 0.52, color: ['#FAD3DB', '#5C456B'], story: stories.design },
];
