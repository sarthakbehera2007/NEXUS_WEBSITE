/**
 * NEXUS Robotics & Automation Club — Central Editable Data File
 * ------------------------------------------------------------
 * Edit all club details, assembly labels, faculty, team members,
 * achievements, events, gallery items, and contact links here.
 * Items marked [PLACEHOLDER] should be replaced with real club data.
 */

export const nexusData = {
  club: {
    name: 'NEXUS',
    tagline: 'Assemble. Activate. Launch.',
    subtitle: 'Robotics & Automation Club',
    // [PLACEHOLDER] Replace with your college/university name & address
    college: '[PLACEHOLDER: Your Institute of Technology]',
    address: '[PLACEHOLDER: Robotics Lab, Block B, Campus Road, City - 000000]',
    email: '[PLACEHOLDER: nexus.robotics@college.edu]',
    joinUrl: '#contact', // [PLACEHOLDER: Google Form / Recruitment Portal URL]
    socials: [
      { label: 'GitHub', url: 'https://github.com/sarthakbehera2007' },
      { label: 'Instagram', url: '#[PLACEHOLDER-instagram]' },
      { label: 'LinkedIn', url: '#[PLACEHOLDER-linkedin]' },
      { label: 'YouTube', url: '#[PLACEHOLDER-youtube]' }
    ]
  },

  navCells: [
    { id: 'home', label: 'Home', target: '#scene-assembly', cellIndex: 1 },
    { id: 'team', label: 'Team', target: '#section-team', cellIndex: 2 },
    { id: 'achievements', label: 'Achievements', target: '#section-achievements', cellIndex: 3 },
    { id: 'gallery', label: 'Gallery', target: '#section-gallery', cellIndex: 4 },
    { id: 'contact', label: 'Contact', target: '#section-contact', cellIndex: 5 }
  ],

  // Scene 1: F1 RC Car Assembly Parts (Order matches scroll snap sequence)
  assemblyParts: [
    {
      key: 'chassis',
      title: 'Carbon Monocoque Chassis',
      spec: '2.5mm Quasi-Isotropic Carbon Fiber • CNC Bulkhead',
      code: 'SYS-01'
    },
    {
      key: 'motor',
      title: 'Brushless Powertrain Motor',
      spec: '540-Scale Sensored • 4500KV Copper Stator',
      code: 'SYS-02'
    },
    {
      key: 'esc',
      title: 'Electronic Speed Controller',
      spec: '120A Continuous • Finned Aluminum Heatsink',
      code: 'SYS-03'
    },
    {
      key: 'battery',
      title: '2S LiPo Hardcase Pack',
      spec: '7.4V 5200mAh 100C • XT60 High-Current',
      code: 'SYS-04'
    },
    {
      key: 'receiver',
      title: '2.4GHz Telemetry Receiver',
      spec: '4-Channel Diversity • Low-Latency Link',
      code: 'SYS-05'
    },
    {
      key: 'wheels',
      title: 'Aero Slicks & CNC Rims',
      spec: 'Center-Lock Alloy • Ventilated Brake Rotors',
      code: 'SYS-06'
    },
    {
      key: 'body_shell',
      title: 'F1 Aerodynamic Body Shell',
      spec: 'Multi-Element Front Wing • DRS Rear Plane',
      code: 'SYS-07'
    }
  ],

  // Scene 5: Faculty [PLACEHOLDER - Implemented in Phase 2]
  faculty: [
    {
      name: '[PLACEHOLDER: Dr. A. Sharma]',
      designation: 'Faculty Advisor',
      department: 'Department of Mechatronics & Robotics',
      image: ''
    },
    {
      name: '[PLACEHOLDER: Prof. R. Verma]',
      designation: 'Co-Advisor',
      department: 'Department of Electronics & Embedded Systems',
      image: ''
    }
  ],

  // Scene 6: Team [PLACEHOLDER - Implemented in Phase 2]
  team: [
    {
      name: '[PLACEHOLDER: Sarthak Kumar Behera]',
      role: 'Club Lead & Embedded Systems',
      board: 'STM32',
      linkedin: '#[PLACEHOLDER-linkedin]',
      photo: '',
      boardPhoto: ''
    },
    {
      name: '[PLACEHOLDER: Member Name 02]',
      role: 'Autonomous Navigation Lead',
      board: 'Raspberry Pi',
      linkedin: '#[PLACEHOLDER-linkedin]',
      photo: '',
      boardPhoto: ''
    },
    {
      name: '[PLACEHOLDER: Member Name 03]',
      role: 'Telemetry & IoT Lead',
      board: 'ESP32',
      linkedin: '#[PLACEHOLDER-linkedin]',
      photo: '',
      boardPhoto: ''
    },
    {
      name: '[PLACEHOLDER: Member Name 04]',
      role: 'Hardware & Prototyping Lead',
      board: 'Arduino',
      linkedin: '#[PLACEHOLDER-linkedin]',
      photo: '',
      boardPhoto: ''
    }
  ],

  // Scene 7: Achievements [PLACEHOLDER - Implemented in Phase 2]
  achievements: [
    { title: '[PLACEHOLDER: National Robotics Championship]', metric: 1, suffix: 'st', detail: 'Autonomous Rover Track' },
    { title: '[PLACEHOLDER: Competitions Won]', metric: 14, suffix: '+', detail: 'Inter-Collegiate & National' },
    { title: '[PLACEHOLDER: Active Robots Built]', metric: 28, suffix: '', detail: 'UGVs, Drones & Manipulators' },
    { title: '[PLACEHOLDER: Active Club Members]', metric: 65, suffix: '+', detail: 'Engineers & Designers' }
  ],

  // Scene 9: Events Concluded [PLACEHOLDER - Implemented in Phase 2]
  events: [
    {
      title: '[PLACEHOLDER: RoboSprint 2026]',
      date: 'October 2026',
      summary: 'High-speed autonomous line-following and RC F1 time trials.',
      image: ''
    },
    {
      title: '[PLACEHOLDER: DroneForge Workshop]',
      date: 'August 2026',
      summary: 'Hands-on PID tuning, flight controller assembly, and FPV testing.',
      image: ''
    }
  ],

  // Scene 10: Gallery [PLACEHOLDER - Implemented in Phase 2]
  gallery: []
};
