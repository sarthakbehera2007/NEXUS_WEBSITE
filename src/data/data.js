/**
 * NEXUS Robotics & Automation Club — Central Editable Data File
 * Real files placed at the exact paths below replace sample images with zero code changes.
 */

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

  whatWeBuild: [
    {
      num: '01',
      title: 'Microcontrollers',
      desc: 'Program Arduino, ESP32 and STM32 boards that sense and decide.',
      icon: 'mcu'
    },
    {
      num: '02',
      title: 'Drones',
      desc: 'Build frames, tune flight controllers and learn to fly safely.',
      icon: 'drone'
    },
    {
      num: '03',
      title: 'RC and Sumo',
      desc: 'Race for speed, or push your rival out of the ring.',
      icon: 'rc'
    },
    {
      num: '04',
      title: 'Transmitters',
      desc: 'Understand radio links, channels and receivers.',
      icon: 'tx'
    },
    {
      num: '05',
      title: 'Rovers',
      desc: 'Build machines that handle rough ground.',
      icon: 'rover'
    },
    {
      num: '06',
      title: 'CAD',
      desc: 'Design parts in 3D before making them.',
      icon: 'cad'
    }
  ],

  faculty: [
    {
      name: 'Sample Faculty 1',
      designation: '[Faculty Advisor]',
      department: '[Department Name]',
      photo: './assets/faculty/faculty-1.png',
      isSample: true
    },
    {
      name: 'Sample Faculty 2',
      designation: '[Co-Advisor]',
      department: '[Department Name]',
      photo: './assets/faculty/faculty-2.png',
      isSample: true
    },
    {
      name: 'Sample Faculty 3',
      designation: '[Lab Mentor]',
      department: '[Department Name]',
      photo: './assets/faculty/faculty-3.png',
      isSample: true
    }
  ],

  // Ordered highest to lowest capacity; President highlighted
  team: [
    {
      name: 'Sample Member 1',
      role: 'President',
      board: 'NVIDIA Jetson Orin Nano',
      linkedin: '#[linkedin-member-1]',
      photo: './assets/team/member-1.png',
      boardPhoto: './assets/team/board-1.png',
      isPresident: true,
      isSample: true
    },
    {
      name: 'Sample Member 2',
      role: 'Vice President',
      board: 'Raspberry Pi 5',
      linkedin: '#[linkedin-member-2]',
      photo: './assets/team/member-2.png',
      boardPhoto: './assets/team/board-2.png',
      isSample: true
    },
    {
      name: 'Sample Member 3',
      role: 'Technical Lead',
      board: 'STM32 Nucleo',
      linkedin: '#[linkedin-member-3]',
      photo: './assets/team/member-3.png',
      boardPhoto: './assets/team/board-3.png',
      isSample: true
    },
    {
      name: 'Sample Member 4',
      role: 'Drone Lead',
      board: 'Teensy 4.1',
      linkedin: '#[linkedin-member-4]',
      photo: './assets/team/member-4.png',
      boardPhoto: './assets/team/board-4.png',
      isSample: true
    },
    {
      name: 'Sample Member 5',
      role: 'Robotics Lead',
      board: 'ESP32 DevKit',
      linkedin: '#[linkedin-member-5]',
      photo: './assets/team/member-5.png',
      boardPhoto: './assets/team/board-5.png',
      isSample: true
    },
    {
      name: 'Sample Member 6',
      role: 'Junior Member',
      board: 'Arduino Uno',
      linkedin: '#[linkedin-member-6]',
      photo: './assets/team/member-6.png',
      boardPhoto: './assets/team/board-6.png',
      isSample: true
    }
  ],

  achievements: [
    {
      title: 'Sample Achievement 1',
      metric: 0,
      displayZero: '00',
      detail: '[Competition / Track Placeholder]',
      image: './assets/achievements/ach-1.png',
      isSample: true
    },
    {
      title: 'Sample Achievement 2',
      metric: 0,
      displayZero: '00',
      detail: '[Robots Built Placeholder]',
      image: './assets/achievements/ach-2.png',
      isSample: true
    },
    {
      title: 'Sample Achievement 3',
      metric: 0,
      displayZero: '00',
      detail: '[Drone Podium Placeholder]',
      image: './assets/achievements/ach-3.png',
      isSample: true
    },
    {
      title: 'Sample Achievement 4',
      metric: 0,
      displayZero: '00',
      detail: '[Workshops Hosted Placeholder]',
      image: './assets/achievements/ach-4.png',
      isSample: true
    }
  ],

  events: [
    {
      title: 'Sample Event A',
      date: '[Month Year]',
      summary: '[Short summary of the robotics workshop or race event.]',
      photo: './assets/achievements/ach-4.png',
      isSample: true
    },
    {
      title: 'Sample Event B',
      date: '[Month Year]',
      summary: '[Short summary of autonomous navigation testing and build session.]',
      photo: './assets/achievements/ach-2.png',
      isSample: true
    },
    {
      title: 'Sample Event C',
      date: '[Month Year]',
      summary: '[Short summary of drone flight calibration and safety briefing.]',
      photo: './assets/achievements/ach-3.png',
      isSample: true
    }
  ],

  gallery: [
    { id: 'g1', title: 'Sample Workshop 1', category: 'Workshop', src: './assets/achievements/ach-4.png', tall: true, isSample: true },
    { id: 'g2', title: 'Sample Build 2', category: 'Hardware', src: './assets/achievements/ach-2.png', tall: false, isSample: true },
    { id: 'g3', title: 'Sample Flight 3', category: 'Drone', src: './assets/drone-flying.webp', tall: false, isSample: false },
    { id: 'g4', title: 'Sample Track 4', category: 'RC Car', src: './assets/drone-landed.webp', tall: true, isSample: false },
    { id: 'g5', title: 'Sample Trophy 5', category: 'Awards', src: './assets/achievements/ach-1.png', tall: false, isSample: true },
    { id: 'g6', title: 'Sample Podium 6', category: 'Drone', src: './assets/achievements/ach-3.png', tall: true, isSample: true }
  ]
};
