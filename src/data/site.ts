import type { Course, CourseCategory } from './courses';

export const categories: Record<
  CourseCategory,
  { label: string; short: string; color: string; ink: string }
> = {
  development: { label: 'Software development', short: 'Development', color: '#2254f4', ink: '#ffffff' },
  office: { label: 'Office & accounting', short: 'Office', color: '#f2b441', ink: '#15171c' },
  data: { label: 'Data, AI & analytics', short: 'Data & AI', color: '#efe9dc', ink: '#15171c' },
  cloud: { label: 'Cloud computing', short: 'Cloud', color: '#8fb0ff', ink: '#15171c' },
  security: { label: 'Cybersecurity', short: 'Security', color: '#c8553d', ink: '#ffffff' },
};

export const categoryOrder: CourseCategory[] = ['development', 'office', 'data', 'cloud', 'security'];

export const hoursOf = (course: Course) => parseInt(course.duration, 10) || 0;

export const contact = {
  phone: '+91 90424 73352',
  tel: 'tel:+919042473352',
  whatsapp: 'https://wa.me/919042473352',
  email: 'kinginstitutecsc@gmail.com',
  address: 'Bala Gokulam Complex, 170 Sathy Main Rd, Puliampatti, Tamil Nadu 638459',
  map: 'https://www.google.com/maps?q=PULIAMPATTI%20CSC%20COMPUTER%20EDUCATION%20CENTRE',
  mapShare: 'https://share.google/fGeYC6wuyrpaS3KkR',
  mapEmbed: 'https://maps.google.com/maps?q=PULIAMPATTI+CSC+COMPUTER+EDUCATION+CENTRE&t=&z=16&ie=UTF8&iwloc=&output=embed',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=PULIAMPATTI+CSC+COMPUTER+EDUCATION+CENTRE,+Bala+Gokulam+Complex,+170+Sathy+Main+Rd,+Puliampatti,+Tamil+Nadu+638459',
  hours: 'Mon–Sat · 8:30 AM – 7:30 PM',
};

export const whatsappFor = (message: string) =>
  `${contact.whatsapp}?text=${encodeURIComponent(message)}`;

export const founder = {
  name: 'Mr. T. Iyamperumal, M.E.',
  role: 'Founder, CSC Computer Education',
  since: '1986',
  image: '/founder.png',
  quote:
    'Quality computer education is not a privilege reserved for the metropolis — it is every student’s fundamental instrument of economic sovereignty.',
};

export const branchHeads = [
  { name: 'Habzar', image: '/habzar.webp' },
  { name: 'Mrs. Safrin', image: '/safrin.webp' },
];

export const faqs = [
  ['Who can join?', 'School students from Classes 5–12, college students, graduates, working adults and job seekers. We help you choose a starting point that matches your experience and goals.'],
  ['Is the learning hands-on?', 'Yes. Every learner has a dedicated computer for every session, with guided exercises, projects and tutors beside you to clear doubts in the moment.'],
  ['When are classes?', 'Morning, afternoon, evening and weekend batches. Availability changes, so message us for the latest timings.'],
  ['How do I get my certificate?', 'On completion you receive an ISO 9001:2015 recognised certificate, presented in person at a certificate-awarding function.'],
  ['Will you help me find a job?', 'We guide you toward relevant openings and help with applications when opportunities are available. Hiring depends on vacancies and skills, so placement is not guaranteed.'],
  ['Can I try a class first?', 'Yes — ask us for a free 30-minute demo and meet the team before choosing a course.'],
] as const;

/** Mock student reviews (sample content) — replace with real, consented student feedback before launch. */
export const reviews = [
  { name: 'Priya S.', courseId: 'hdca-tally', batch: '2023', rating: 5, text: 'I walked in knowing only how to switch a computer on. Six months later I was handling GST billing in Tally for my uncle’s shop.' },
  { name: 'Karthik R.', courseId: 'dce', batch: '2024', rating: 5, text: 'The ethical hacking labs were hands-on from the first week. Having my own PC meant I could break things and fix them without waiting.' },
  { name: 'Divya M.', courseId: 'adad', batch: '2024', rating: 5, text: 'Our mentor explained machine learning in Tamil first, then in English. That is when the maths finally clicked for me.' },
  { name: 'Arun K.', courseId: 'hdfd', batch: '2023', rating: 5, text: 'We built a complete React and Django project as a team. I showed it in my interview and they asked about it for twenty minutes.' },
];
