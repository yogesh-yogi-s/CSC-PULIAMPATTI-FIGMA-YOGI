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
export const feeOf = (course: Course) => parseInt(course.fee.replace(/\D/g, ''), 10) || 0;
export const formatFee = (course: Course) => `₹${feeOf(course).toLocaleString('en-IN')}`;

export const contact = {
  phone: '+91 90424 73352',
  tel: 'tel:+919042473352',
  whatsapp: 'https://wa.me/919042473352',
  email: 'kinginstitutecsc@gmail.com',
  address: 'Bala Gokulam Complex, 170 Sathy Main Rd, Puliampatti, Tamil Nadu 638459',
  map: 'https://www.google.com/maps?q=PULIAMPATTI%20CSC%20COMPUTER%20EDUCATION%20CENTRE',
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

export const journeys = [
  { name: 'Arun', role: 'Engineering student', courseId: 'hdfd', text: 'From C and Java to React, databases and Django — a complete foundation for building real products.' },
  { name: 'Meena', role: 'Commerce graduate', courseId: 'tally-prime', text: 'Accounting fundamentals to GST, e-way billing, inventory and payroll in TallyPrime.' },
  { name: 'Nila', role: 'Data aspirant', courseId: 'adad', text: 'Python, NumPy and Pandas through to machine learning and neural networks.' },
  { name: 'Karthik', role: 'Tech enthusiast', courseId: 'dce', text: 'Penetration testing, Kali Linux, network security and defensive controls.' },
];
