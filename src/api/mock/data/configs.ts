/**
 * The two configs the "server" can serve. Plain JSON-shaped objects: an admin
 * could paste these into a CMS. Nothing here is typed as LayoutConfig on
 * purpose — the client validates whatever arrives.
 */

const img = (id: string, w = 900) => `https://images.unsplash.com/${id}?w=${w}&q=70&auto=format&fit=crop`;

export const IMAGES = {
  caringHands: img('photo-1584515933487-779824d29309'),
  heart: img('photo-1530026405186-ed1f139313f8', 400),
  brain: img('photo-1559757148-5c350d0d3c56', 400),
  pills: img('photo-1585435557343-3b092031a831', 400),
  blister: img('photo-1631549916768-4119b2e5f926', 400),
  doctor: img('photo-1612349317150-e413f6a5b16d', 400),
  capsules: img('photo-1607619056574-7b8d3ee536b2', 400),
};

const tabs = [
  { id: 'home', label: 'Home', icon: 'home', screen: 'home' },
  { id: 'bookings', label: 'Visits', icon: 'calendar', screen: 'bookings' },
  { id: 'rx', label: 'Medicines', icon: 'medkit', screen: 'prescriptions' },
  { id: 'me', label: 'Profile', icon: 'person', screen: 'profile' },
];

const chips = [
  { id: 'consult', label: 'Consult', icon: 'chatbubbles', route: '/doctors' },
  { id: 'lab', label: 'Lab tests', icon: 'flask', route: '/doctors?specialty=Pathology' },
  { id: 'pharmacy', label: 'Pharmacy', icon: 'medical', route: '/prescriptions' },
  { id: 'vaccines', label: 'Vaccines', icon: 'shield-checkmark', route: '/doctors?specialty=Paediatrics' },
  { id: 'physio', label: 'Physio', icon: 'body', route: '/doctors?specialty=Physiotherapy' },
  { id: 'dental', label: 'Dental', icon: 'happy', route: '/doctors?specialty=Dentistry' },
];

const quickActions = [
  { id: 'book', label: 'Book visit', icon: 'calendar', route: '/doctors' },
  { id: 'rx', label: 'Medicines', icon: 'document-text', route: '/prescriptions' },
  { id: 'remind', label: 'Reminders', icon: 'alarm', route: '/prescriptions' },
  { id: 'family', label: 'Family', icon: 'people', route: '/profile' },
];

const doctorItems = [{ doctorId: 'd1' }, { doctorId: 'd2' }, { doctorId: 'd3' }, { doctorId: 'd4' }, { doctorId: 'd5' }];

export const NORMAL_CONFIG = {
  version: 12,
  theme: {
    primary: '#0F766E',
    secondary: '#E3F2EF',
    background: '#F6F7F4',
    surface: '#FFFFFF',
    textPrimary: '#13201D',
    textSecondary: '#52605C',
    accent: '#E8A33D',
    festival: { name: '', greeting: '', bannerImageUrl: '' },
    dark: {
      primary: '#2DD4BF',
      secondary: '#15302B',
      background: '#0C1412',
      surface: '#15201D',
      textPrimary: '#EAF2EF',
      textSecondary: '#9FB0AB',
      accent: '#F2B661',
    },
  },
  tabs,
  sections: [
    {
      id: 'hero',
      type: 'hero_banner',
      background: { kind: 'image', value: IMAGES.caringHands },
      title: 'Care that comes home',
      titleI18n: { hi: 'घर तक पहुँचती देखभाल', te: 'ఇంటికే చేరే సంరక్షణ' },
      items: [{ subtitle: 'Sri Sai Family Clinic · Benz Circle, Vijayawada', ctaLabel: 'Book a visit', ctaRoute: '/doctors' }],
    },
    {
      id: 'offer-free-bp',
      type: 'offer_strip',
      background: { kind: 'color', value: '@primarySoft' },
      title: '',
      items: [
        { message: 'Free BP & sugar check with every consult this week', icon: 'heart' },
        { message: 'Home sample collection from ₹99 across Vijayawada', icon: 'home' },
      ],
    },
    {
      id: 'quick',
      type: 'quick_actions',
      background: { kind: 'color', value: '@surface' },
      title: 'What do you need today?',
      titleI18n: { hi: 'आज आपको क्या चाहिए?', te: 'ఈరోజు మీకు ఏం కావాలి?' },
      items: quickActions,
    },
    {
      id: 'categories',
      type: 'category_chips',
      background: { kind: 'color', value: '@background' },
      title: 'Browse services',
      titleI18n: { hi: 'सेवाएँ देखें', te: 'సేవలు చూడండి' },
      items: chips,
    },
    {
      id: 'doctors',
      type: 'doctor_carousel',
      background: { kind: 'gradient', value: '@secondary,@background' },
      title: 'Doctors at your clinic',
      titleI18n: { hi: 'आपके क्लिनिक के डॉक्टर', te: 'మీ క్లినిక్ డాక్టర్లు' },
      items: doctorItems,
    },
    {
      id: 'services',
      type: 'service_grid',
      columns: 2,
      background: { kind: 'color', value: '@surface' },
      title: 'Popular checkups',
      titleI18n: { hi: 'लोकप्रिय जाँचें', te: 'ప్రముఖ పరీక్షలు' },
      items: [
        { id: 's1', name: 'Full body checkup', priceInr: 1499, imageUrl: IMAGES.capsules, badge: 'Bestseller', doctorId: 'd5' },
        { id: 's2', name: 'Heart health package', priceInr: 2199, imageUrl: IMAGES.heart, doctorId: 'd2' },
        { id: 's3', name: 'Diabetes care', priceInr: 899, icon: 'water', doctorId: 'd1' },
        { id: 's4', name: 'Thyroid profile', priceInr: 549, icon: 'pulse', badge: '20% off', doctorId: 'd5' },
      ],
    },
    {
      id: 'future-section',
      type: 'video_testimonials',
      background: { kind: 'color', value: '@surface' },
      title: 'This type is unknown to this build and must render nothing',
      items: [{ videoUrl: 'https://example.com/v.mp4' }],
    },
  ],
};

export const FESTIVAL_CONFIG = {
  version: 13,
  theme: {
    primary: '#B4400C',
    secondary: '#FFF1DC',
    background: '#FFF9F0',
    surface: '#FFFFFF',
    textPrimary: '#2A160A',
    textSecondary: '#6E4E3A',
    accent: '#E0A100',
    festival: {
      name: 'Diwali',
      greeting: 'Shubh Deepavali! May your home be full of light and good health.',
      bannerImageUrl: '',
    },
    dark: {
      primary: '#FB923C',
      secondary: '#3A2312',
      background: '#160D07',
      surface: '#231610',
      textPrimary: '#FBEFE3',
      textSecondary: '#CDB29C',
      accent: '#FACC15',
    },
  },
  tabs,
  sections: [
    {
      id: 'hero-diwali',
      type: 'hero_banner',
      background: { kind: 'gradient', value: '160deg|#5B1A05,#B4400C,#E58A1F' },
      title: 'Deepavali health week',
      titleI18n: { hi: 'दीपावली स्वास्थ्य सप्ताह', te: 'దీపావళి ఆరోగ్య వారం' },
      items: [{ subtitle: 'Family checkups at festival prices until 3 Nov', ctaLabel: 'See festival offers', ctaRoute: '/doctors', decoration: 'diyas' }],
    },
    {
      id: 'offer-diwali',
      type: 'offer_strip',
      background: { kind: 'gradient', value: '90deg|#E0A100,#F4C542' },
      title: '',
      items: [
        { message: 'Flat 25% off family health packages — code DIYA25', icon: 'sparkles' },
        { message: 'Crackers burn? Our clinic is open 24×7 on Diwali night', icon: 'medkit' },
      ],
    },
    {
      id: 'festival-packages',
      type: 'service_grid',
      columns: 2,
      background: { kind: 'gradient', value: '@secondary,@background' },
      title: 'Festival family packages',
      titleI18n: { hi: 'त्योहार परिवार पैकेज', te: 'పండుగ కుటుంబ ప్యాకేజీలు' },
      items: [
        { id: 'f1', name: 'Parents’ health check (2 people)', priceInr: 2499, imageUrl: IMAGES.caringHands, badge: 'Diwali special', doctorId: 'd1' },
        { id: 'f2', name: 'Sweets & sugar: diabetes screen', priceInr: 699, icon: 'water', badge: '25% off', doctorId: 'd1' },
        { id: 'f3', name: 'Burns & first-aid consult', priceInr: 300, icon: 'bandage', doctorId: 'd4' },
        { id: 'f4', name: 'Lung function test', priceInr: 999, icon: 'cloud', badge: 'Smoke season', doctorId: 'd2' },
      ],
    },
    {
      id: 'quick',
      type: 'quick_actions',
      background: { kind: 'color', value: '@surface' },
      title: 'Quick actions',
      titleI18n: { hi: 'त्वरित कार्य', te: 'త్వరిత చర్యలు' },
      items: quickActions,
    },
    {
      id: 'doctors',
      type: 'doctor_carousel',
      background: { kind: 'color', value: '@secondary' },
      title: 'Doctors available on Diwali',
      titleI18n: { hi: 'दिवाली पर उपलब्ध डॉक्टर', te: 'దీపావళి రోజు అందుబాటులో డాక్టర్లు' },
      items: [{ doctorId: 'd4' }, { doctorId: 'd1' }, { doctorId: 'd3' }],
    },
    {
      id: 'categories',
      type: 'category_chips',
      background: { kind: 'color', value: '@background' },
      title: 'All services',
      titleI18n: { hi: 'सभी सेवाएँ', te: 'అన్ని సేవలు' },
      items: chips,
    },
    {
      id: 'offer-safety',
      type: 'offer_strip',
      background: { kind: 'color', value: '@primary' },
      title: '',
      items: [{ message: 'Keep a bucket of water nearby. Have a safe, happy Diwali!', icon: 'water' }],
    },
  ],
};

/** Brand colours an admin may pick in the in-app config editor (server-side data). */
export const ADMIN_PRIMARY_SWATCHES = ['#0F766E', '#B4400C', '#1D4ED8', '#7C3AED', '#BE185D', '#15803D'];
