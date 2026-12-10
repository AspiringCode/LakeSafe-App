export const AUDIENCES = [
  {
    id: 'Families',
    short: 'Families',
    title: 'Plan your lake day',
    desc: 'Check conditions, fit life jackets, and choose a Water Watcher.',
    primary: { label: 'Open the LakeReady checklist', dest: { tab: 'LakeReady' } },
    secondary: { label: 'Water safety FAQs', dest: { tab: 'Learn', params: { mode: 'Lessons', section: 'faq' } } },
  },
  {
    id: 'Youth & Students',
    short: 'Students',
    title: 'Become a water-safety champion',
    desc: 'Test what you know and learn the habits that keep your friends safe.',
    primary: { label: 'Take the safety quiz', dest: { tab: 'Learn', params: { mode: 'Quiz' } } },
    secondary: { label: 'Start the lessons', dest: { tab: 'Learn', params: { mode: 'Lessons' } } },
  },
  {
    id: 'Educators',
    short: 'Educators',
    title: 'Bring prevention into learning',
    desc: 'Lessons, FAQs and trusted resources for classrooms and youth groups.',
    primary: { label: 'Explore lessons & resources', dest: { tab: 'Learn', params: { mode: 'Lessons', section: 'resources' } } },
    secondary: { label: 'Use the quiz with students', dest: { tab: 'Learn', params: { mode: 'Quiz' } } },
  },
  {
    id: 'Partners',
    short: 'Partners',
    title: 'Build prevention together',
    desc: 'See the partner network and connect with the LakeSafe team.',
    primary: { label: 'Meet our partners', dest: { tab: 'More', screen: 'Partners' } },
    secondary: { label: 'Contact LakeSafe', dest: { tab: 'More', screen: 'Contact' } },
  },
];

export const getAudience = (id) => AUDIENCES.find((a) => a.id === id) || AUDIENCES[0];
