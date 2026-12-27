/**
 * NEXUS Robotics & Automation Club — Central Editable Data File
 * All names, events, achievements, gallery items, and links live here.
 * Sample items are clearly marked and carry a SAMPLE badge in the UI.
 */

function makePlaceholderImg(label, sub = 'PLACEHOLDER') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <rect width="800" height="600" fill="#14181E"/>
    <rect x="24" y="24" width="752" height="552" fill="none" stroke="#262C35" stroke-width="2"/>
    <line x1="24" y1="24" x2="776" y2="576" stroke="#1E242D" stroke-width="1.5"/>
    <line x1="776" y1="24" x2="24" y2="576" stroke="#1E242D" stroke-width="1.5"/>
    <text x="400" y="290" text-anchor="middle" font-family="monospace" font-size="22" font-weight="700" fill="#F4F2EE" letter-spacing="3">${label}</text>
    <text x="400" y="326" text-anchor="middle" font-family="monospace" font-size="14" fill="#FF6A13" letter-spacing="4">${sub}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const nexusData = {
  club: {
    name: 'NEXUS',
    tagline: 'Assemble. Activate. Launch.',
    subtitle: 'Robotics & Automation Club',
    college: '[College Name]',
    address: '[Lab Room, Robotics Block, College Address]',
    email: '[nexus@college.edu]',
    joinUrl: '#/contact',
    socials: [
      { label: 'Instagram', url: '#[instagram-url]' },
      { label: 'LinkedIn', url: '#[linkedin-url]' },
      { label: 'GitHub', url: 'https://github.com/sarthakbehera2007' }
    ]
  },

  navCells: [
    { id: 'home', label: 'Home', route: 'home' },
    { id: 'team', label: 'Team', route: 'team' },
    { id: 'achievements', label: 'Achievements', route: 'achievements' },
    { id: 'gallery', label: 'Gallery', route: 'gallery' },
    { id: 'contact', label: 'Contact', route: 'contact' }
  ],

  // Intro 0-35% assembly labels (1280x720 coordinates)
  frameLabels: [
    {
      id: 'chassis',
      text: 'Chassis',
      start: 0.02,
      end: 0.085,
      dot: [635, 455],
      elbow: [515, 575],
      endPos: [380, 575],
      align: 'end'
    },
    {
      id: 'esc',
      text: 'Speed controller',
      start: 0.085,
      end: 0.14,
      dot: [725, 405],
      elbow: [840, 535],
      endPos: [985, 535],
      align: 'start'
    },
    {
      id: 'battery',
      text: 'Battery',
      start: 0.14,
      end: 0.195,
      dot: [795, 340],
      elbow: [885, 225],
      endPos: [1010, 225],
      align: 'start'
    },
    {
      id: 'motor',
      text: 'Motor',
      start: 0.195,
      end: 0.25,
      dot: [855, 295],
      elbow: [945, 195],
      endPos: [1065, 195],
      align: 'start'
    },
    {
      id: 'wheels',
      text: 'Wheels',
      start: 0.25,
      end: 0.32,
      dot: [685, 540],
      elbow: [815, 625],
      endPos: [950, 625],
      align: 'start'
    }
  ],

  about: {
    eyebrow: '01 // ABOUT',
    heading: 'Where ideas get wheels, wings and code.',
    body: 'NEXUS is the robotics and automation club of [College Name]. We learn by building. Members design parts, solder circuits, write code and test machines together. No experience needed to start.'
  },

  faculty: [
    {
      name: 'Sample Faculty 1',
      designation: '[Faculty Advisor]',
      department: '[Department Name]',
      photo: makePlaceholderImg('FACULTY PHOTO 01', 'SAMPLE'),
      isSample: true
    },
    {
      name: 'Sample Faculty 2',
      designation: '[Co-Advisor]',
      department: '[Department Name]',
      photo: makePlaceholderImg('FACULTY PHOTO 02', 'SAMPLE'),
      isSample: true
    },
    {
      name: 'Sample Faculty 3',
      designation: '[Lab Mentor]',
      department: '[Department Name]',
      photo: makePlaceholderImg('FACULTY PHOTO 03', 'SAMPLE'),
      isSample: true
    }
  ],

  team: [
    {
      name: 'Sample Member 1',
      role: '[Club Lead]',
      board: 'STM32',
      linkedin: '#[linkedin-sample-1]',
      photo: makePlaceholderImg('MEMBER 01', 'SAMPLE'),
      boardPhoto: makePlaceholderImg('STM32 BOARD', 'SAMPLE'),
      isSample: true
    },
    {
      name: 'Sample Member 2',
      role: '[Flight Systems Lead]',
      board: 'ESP32',
      linkedin: '#[linkedin-sample-2]',
      photo: makePlaceholderImg('MEMBER 02', 'SAMPLE'),
      boardPhoto: makePlaceholderImg('ESP32 BOARD', 'SAMPLE'),
      isSample: true
    },
    {
      name: 'Sample Member 3',
      role: '[Autonomy Lead]',
      board: 'Raspberry Pi',
      linkedin: '#[linkedin-sample-3]',
      photo: makePlaceholderImg('MEMBER 03', 'SAMPLE'),
      boardPhoto: makePlaceholderImg('RASPBERRY PI', 'SAMPLE'),
      isSample: true
    },
    {
      name: 'Sample Member 4',
      role: '[Hardware Lead]',
      board: 'Arduino',
      linkedin: '#[linkedin-sample-4]',
      photo: makePlaceholderImg('MEMBER 04', 'SAMPLE'),
      boardPhoto: makePlaceholderImg('ARDUINO BOARD', 'SAMPLE'),
      isSample: true
    }
  ],

  achievements: [
    {
      title: 'Sample Achievement 1',
      metric: 0,
      displayZero: '00',
      detail: '[Competition / Track Placeholder]',
      isSample: true
    },
    {
      title: 'Sample Achievement 2',
      metric: 0,
      displayZero: '00',
      detail: '[Robots Built Placeholder]',
      isSample: true
    },
    {
      title: 'Sample Achievement 3',
      metric: 0,
      displayZero: '00',
      detail: '[Workshops Hosted Placeholder]',
      isSample: true
    },
    {
      title: 'Sample Achievement 4',
      metric: 0,
      displayZero: '00',
      detail: '[Active Members Placeholder]',
      isSample: true
    }
  ],

  events: [
    {
      title: 'Sample Event A',
      date: '[Month Year]',
      summary: '[Short summary of the robotics workshop or race event.]',
      photo: makePlaceholderImg('EVENT A', 'SAMPLE'),
      isSample: true
    },
    {
      title: 'Sample Event B',
      date: '[Month Year]',
      summary: '[Short summary of autonomous navigation testing and build session.]',
      photo: makePlaceholderImg('EVENT B', 'SAMPLE'),
      isSample: true
    },
    {
      title: 'Sample Event C',
      date: '[Month Year]',
      summary: '[Short summary of drone flight calibration and safety briefing.]',
      photo: makePlaceholderImg('EVENT C', 'SAMPLE'),
      isSample: true
    }
  ],

  gallery: [
    { id: 'g1', title: 'Sample Workshop 1', category: 'Workshop', src: makePlaceholderImg('WORKSHOP 01', 'SAMPLE'), tall: true, isSample: true },
    { id: 'g2', title: 'Sample Build 2', category: 'Hardware', src: makePlaceholderImg('BUILD 02', 'SAMPLE'), tall: false, isSample: true },
    { id: 'g3', title: 'Sample Flight 3', category: 'Drone', src: './assets/drone-flying.webp', tall: false, isSample: false },
    { id: 'g4', title: 'Sample Track 4', category: 'RC Car', src: './assets/drone-landed.webp', tall: true, isSample: false },
    { id: 'g5', title: 'Sample Soldering 5', category: 'Electronics', src: makePlaceholderImg('LAB BENCH 05', 'SAMPLE'), tall: false, isSample: true },
    { id: 'g6', title: 'Sample Testing 6', category: 'Testing', src: makePlaceholderImg('TEST RIG 06', 'SAMPLE'), tall: true, isSample: true }
  ]
};
