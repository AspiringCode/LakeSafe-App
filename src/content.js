export { C as COLORS } from './theme';

export const URLS = {
  site: 'https://lakesafeinitiative.org/',
  donate: 'https://www.zeffy.com/en-US/donation-form/support-lakesafe-initiative',
  partners: 'https://lakesafeinitiative.org/partners/',
  events: 'https://lakesafeinitiative.org/event-calendar/',
  getInvolved: 'https://lakesafeinitiative.org/get-involved/',
  resources: 'https://lakesafeinitiative.org/resources/',
  redCross: 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/water-safety.html',
  ndpa: 'https://ndpa.org/layers/',
  uscg: 'https://www.uscgboating.org/',
  cold: 'https://www.weather.gov/safety/coldwater',
  rnli: 'https://rnli.org/water-safety/float',
};

export const HOME_IMAGE = require('../assets/programs/community.jpg');

export const PROGRAMS = [
  { id: 'signs', number: '01', tag: 'KNOW THE RISKS', title: 'Clear, multilingual signage', shortTitle: 'Multilingual signage', summary: 'Help everyone recognize hazards before entering the water.', details: 'Waterfront signs and accessible education help visitors recognize cold water, unexpected drop-offs, changing conditions, and local warnings.', image: require('../assets/programs/signs.jpg'), imageAlt: 'Bilingual English and Spanish water-safety warning sign posted beside a lake boat ramp', credit: 'Noe Gonzalez · U.S. Army Corps of Engineers, Nashville District', photoUrl: 'https://www.dvidshub.net/image/9638275/nashville-district-announces-bilingual-safety-displays-j-percy-priest-lake' },
  { id: 'jackets', number: '02', tag: 'WEAR PROTECTION', title: 'Life-jacket access', shortTitle: 'Life-jacket access', summary: 'Make properly fitted life jackets and safety information easier to access.', details: 'Life-jacket loaner stations and community education support better decisions about choosing, fitting, and wearing appropriate protection.', image: require('../assets/programs/jackets.jpg'), imageAlt: 'LakeSafe advocate beside the stocked Borrow a Life Jacket loaner station on the Lake Sammamish shoreline' },
  { id: 'rescue', number: '03', tag: 'BE READY', title: 'Rescue readiness', shortTitle: 'Rescue readiness', summary: 'Build awareness and preparedness for water emergencies.', details: 'Learn to recognize emergencies, call 911, alert lifeguards, and use safe reach-or-throw methods rather than attempting an untrained water rescue.', image: require('../assets/programs/rescue.jpg'), imageAlt: 'LakeSafe team with local emergency responder and YMCA partners at the Open Water Readiness event' },
  { id: 'education', number: '04', tag: 'LEARN TOGETHER', title: 'Community & youth education', shortTitle: 'Youth education', summary: 'Bring water-safety knowledge into families, schools, and communities.', details: 'Through youth activities, workshops, outreach, and community collaboration, prevention becomes part of everyday learning.', image: require('../assets/programs/education.jpg'), imageAlt: 'LakeSafe youth volunteers staffing the community water-safety education booth' },
];

export const CHECKS = [
  { title: 'Choose your Water Watcher', sub: 'Active supervision comes first', detail: 'Choose a capable adult to actively watch children around water without phones or distractions. Clearly hand off responsibility before switching watchers.' },
  { title: 'Check weather & water conditions', sub: 'Know before you go', detail: 'Check official weather forecasts, posted restrictions, water advisories and water temperature. Warm air does not guarantee warm water.' },
  { title: "Check everyone's life jacket", sub: 'Right size. Right fit. Worn correctly.', detail: 'Use appropriately approved life jackets for the activity and wearer. Fasten all closures, check the fit, and never substitute inflatable pool toys for protective equipment.' },
  { title: 'Identify hazards & boundaries', sub: 'Look for signs, drop-offs and changing conditions', detail: 'Review waterfront signs, swimming boundaries, water depth, currents, access points and lifeguard coverage. Do not assume an unguarded area is safe.' },
  { title: 'Make an emergency plan', sub: 'Know who to call and where you are', detail: 'Know the location or address to give emergency services. In the U.S., call 911 for an emergency. Alert lifeguards and use a reaching or throwing aid from a safe position; do not attempt an untrained water rescue.' },
];

export const LESSONS = [
  {
    id: 'watch', habit: 'Watch it', title: 'Active supervision',
    steps: ['Designate a capable, attentive adult to actively watch the water.', 'Make handoffs explicit when another adult takes over.'],
    source: { name: 'National Park Service', url: 'https://www.nps.gov/articles/watersafety.htm' },
    image: require('../assets/lessons/watch.jpg'),
    imageAlt: 'A lifeguard watches swimmers from a chair beside a pool.',
    credit: 'Courtney Pollock · U.S. Navy',
    photoUrl: 'https://www.dvidshub.net/image/7353989/summer-fun-housing-pool',
  },
  {
    id: 'wear', habit: 'Wear it', title: 'Life-jacket fit',
    intro: 'Check the fit before you get on the water.',
    steps: ['Choose an approved life jacket for the wearer and activity.', 'Fasten every closure.', 'Check that the jacket cannot ride up over the chin or ears.'],
    source: { name: 'U.S. Coast Guard', url: URLS.uscg },
    image: require('../assets/lessons/wear.jpg'),
    imageAlt: 'An adult checks a child’s life jacket at the waterfront.',
    credit: 'Petty Officer 1st Class Ayla Hudson · U.S. Coast Guard',
    photoUrl: 'https://www.dvidshub.net/image/6206241/childs-life-jacket-proper-size-and-fit',
  },
  {
    id: 'know', habit: 'Know it', title: 'Open-water awareness',
    steps: ['Check the weather and official advisories.', 'Read posted signs and follow local rules.', 'Check the water temperature and look for cold-water hazards.'],
    source: { name: 'National Weather Service', url: URLS.cold },
    image: require('../assets/lessons/know.jpg'),
    imageAlt: 'The marked swimming area at Hawthorne Bluff Beach on Oologah Lake.',
    credit: 'Jason Person · U.S. Army Corps of Engineers',
    photoUrl: 'https://www.dvidshub.net/image/7292175/water-and-boating-safety-tips-independence-day-corps-lakes',
  },
  {
    id: 'ready', habit: 'Be ready', title: 'Emergency response',
    steps: ['Call 911 in a U.S. emergency.', 'Alert a lifeguard if one is present.', 'Use a reaching or throwing aid from a secure position. Leave in-water rescue to trained responders.'],
    source: { name: 'American Red Cross', url: URLS.redCross },
    image: require('../assets/lessons/ready.jpg'),
    imageAlt: 'Students practice throwing a floating rope during a Coast Guard demonstration.',
    credit: 'Airman Shanel Toussaint · U.S. Air Force',
    photoUrl: 'https://www.dvidshub.net/image/8219802/us-coast-guard-hosts-learn-dc-students',
  },
];

export const FAQS = [
  { q: 'How should a life jacket fit?', a: 'Choose an appropriately approved life jacket for the wearer and activity. Fasten every closure and check that it cannot ride up over the chin or ears. Pool toys are not substitutes.', source: 'U.S. Coast Guard', url: URLS.uscg },
  { q: 'Why is cold lake water dangerous?', a: 'Cold water can cause an involuntary gasp and rapid breathing, even for strong swimmers. Check temperature and official conditions; warm air does not mean warm water.', source: 'National Weather Service', url: URLS.cold },
  { q: 'Who should supervise children?', a: 'Designate a capable, attentive adult to watch the water without distractions. Young and inexperienced swimmers need close supervision. Make handoffs explicit.', source: 'American Red Cross', url: URLS.redCross },
  { q: 'What if someone is struggling?', a: 'Call 911 in the U.S. Alert lifeguards and use a reaching or throwing aid from a safe position. Avoid an untrained entry into dangerous water. Follow emergency dispatch instructions.', source: 'American Red Cross', url: URLS.redCross },
];

export const RESOURCES = [
  { title: 'American Red Cross water safety', desc: 'Supervision, swimming and emergency guidance.', url: URLS.redCross },
  { title: 'NDPA layers of protection', desc: 'National Drowning Prevention Alliance.', url: URLS.ndpa },
  { title: 'U.S. Coast Guard boating safety', desc: 'Life jackets and boating guidance.', url: URLS.uscg },
  { title: 'Cold-water safety', desc: 'National Weather Service.', url: URLS.cold },
  { title: 'Float to Live', desc: 'RNLI guidance if you fall into cold water.', url: URLS.rnli },
];

export const PARTNERS = [
  { name: 'City of Issaquah', url: 'https://www.issaquahwa.gov/', logo: require('../assets/partners/city-of-issaquah.png') },
  { name: 'City of Redmond', url: 'https://www.redmond.gov/', logo: require('../assets/partners/city-of-redmond.png') },
  { name: 'City of Sammamish', url: 'https://www.sammamish.us/', logo: require('../assets/partners/city-of-sammamish.png') },
  { name: 'Eastside Fire & Rescue', url: 'https://www.eastsidefire-rescue.org/', logo: require('../assets/partners/eastside-fire-rescue.png') },
  { name: 'Friends of Lake Sammamish State Park', url: 'https://www.lakesammamishfriends.org/', logo: require('../assets/partners/friends-of-lake-sammamish-state-park.png') },
  { name: 'Influence the Choice', url: 'https://www.influencethechoice.org/', logo: require('../assets/partners/influence-the-choice.png') },
  { name: 'Issaquah Police Department', url: 'https://www.issaquahwa.gov/3446/Police-Department', logo: require('../assets/partners/issaquah-police.png') },
  { name: 'Issaquah School District', url: 'https://www.isd411.org/', logo: require('../assets/partners/issaquah-school-district.png') },
  { name: 'Rotary Club of Issaquah', url: 'https://www.issaquahrotary.org/', logo: require('../assets/partners/rotary-club-of-issaquah.png') },
  { name: 'King County', url: 'https://kingcounty.gov/', logo: require('../assets/partners/king-county.png') },
  { name: 'Kiwanis Club of Greater Issaquah', url: 'https://k01873.site.kiwanis.org/', logo: require('../assets/partners/kiwanis-greater-issaquah.png') },
  { name: 'Washington Nonprofits', url: 'https://nonprofitwa.org/', logo: require('../assets/partners/washington-nonprofits.png') },
  { name: 'Safe Boating Campaign', url: 'https://www.safeboatingcouncil.org/', logo: require('../assets/partners/safe-boating-campaign.png') },
  { name: 'Sammamish Chamber of Commerce', url: 'https://sammamishchamber.org/', logo: require('../assets/partners/sammamish-chamber.png') },
  { name: 'Sammamish Police Department', url: 'https://www.sammamish.us/government/police/', logo: require('../assets/partners/sammamish-police.png') },
  { name: 'Sammamish Rotary', url: 'https://sammamishrotary.org/', logo: require('../assets/partners/sammamish-rotary.png') },
  { name: "Seattle Children's", url: 'https://www.seattlechildrens.org/', logo: require('../assets/partners/seattle-childrens.png') },
  { name: 'TEDx Sammamish Women', url: 'https://www.tedxsammamishwomen.com/', logo: require('../assets/partners/tedx-sammamish-women.png') },
  { name: 'Washington Department of Health', url: 'https://doh.wa.gov/', logo: require('../assets/partners/wa-department-of-health.png') },
  { name: 'Washington State Parks', url: 'https://washington.goingtocamp.com/', logo: require('../assets/partners/wa-state-parks.png') },
  { name: 'Washington State Legislature', url: 'https://leg.wa.gov/', logo: require('../assets/partners/wa-state-legislature.png') },
  { name: 'YMCA of Greater Seattle', url: 'https://www.seattleymca.org/', logo: require('../assets/partners/ymca-greater-seattle.png') },
];

export const RECOGNITION = {
  proclamations: [
    { who: 'City of Issaquah', detail: 'Mayor Mark Mullet · May 15, 2026' },
    { who: 'City of Sammamish', detail: 'Mayor Josh Amato · May 12, 2026' },
    { who: 'King County', detail: 'County Executive Girmay Zahilay · May 18, 2026' },
    { who: 'State of Washington', detail: 'Governor Bob Ferguson · May 20, 2026' },
  ],
  awards: [
    { title: 'Heroes Everyday Award', from: 'YMCA of Greater Seattle', date: 'October 10, 2026' },
    { title: 'Lifesaver Award', from: 'No More Under · Ripples of Hope', date: 'September 12, 2026' },
    { title: 'Water Safety Champion Award', from: 'National Drowning Prevention Alliance', date: 'May 15, 2026' },
    { title: 'Youth Leadership Award', from: 'Influence the Choice (ITC)', date: 'May 14, 2026' },
  ],
};

export const CONTACT = {
  email: 'lakesafeinitiative@gmail.com',
  getInvolved: URLS.getInvolved,
};

export const SOCIAL = [
  { name: 'Instagram', icon: 'logo-instagram', url: 'https://www.instagram.com/lakesafeinitiative' },
  { name: 'Facebook', icon: 'logo-facebook', url: 'https://www.facebook.com/profile.php?id=61583716209052' },
  { name: 'LinkedIn', icon: 'logo-linkedin', url: 'https://www.linkedin.com/company/lakesafe/' },
  { name: 'YouTube', icon: 'logo-youtube', url: 'https://www.youtube.com/@LakeSafeInitiative' },
];
