/**
 * NEXUS Robotics & Automation Club — Editable Upcoming & All Events Data
 * -----------------------------------------------------------------------
 * Edit, add, or reorder Technology, Cultural, and Robotics events here.
 * Preview images placed in `public/assets/events/` can be referenced as
 * `./assets/events/<filename>`.
 */

export const eventsData = {
  upcomingHeading: 'Upcoming Events',
  upcomingSubheading: 'Workshops, technology showcases, cultural nights, and autonomous arena builds.',
  calendarDefaultMonth: '2027-01', // YYYY-MM

  events: [
    {
      id: 'tech-cultural-fest-2027',
      title: 'NEXUS Tech × Cultural Night: Kinetic Synergy',
      category: 'Technology / Cultural',
      dateISO: '2027-01-18',
      displayDate: 'JAN 18, 2027',
      time: '17:30 — 21:00 IST',
      venue: 'Main Auditorium & Robotics Arena',
      summary:
        'An evening fusion of autonomous robotics demos, synchronized LED drone choreography, interactive audio-reactive installations, and live campus cultural performances.',
      image: './assets/events/tech-cultural-post.png',
      featuredOnHome: true,
      isSample: true
    },
    {
      id: 'fpv-pid-clinic-2027',
      title: 'FPV Micro-Quad Assembly & PID Tuning Clinic',
      category: 'Robotics',
      dateISO: '2027-01-25',
      displayDate: 'JAN 25, 2027',
      time: '14:00 — 17:30 IST',
      venue: 'NEXUS Lab — Block B',
      summary:
        'Hands-on build clinic covering brushless ESC soldering, Betaflight blackbox log analysis, and indoor hover stabilization.',
      image: './assets/achievements/ach-3.png',
      featuredOnHome: false,
      isSample: true
    },
    {
      id: 'embedded-vision-sprint-2027',
      title: 'Edge AI & Autonomous Rover Vision Sprint',
      category: 'Technology',
      dateISO: '2027-02-04',
      displayDate: 'FEB 04, 2027',
      time: '10:00 — 16:00 IST',
      venue: 'Innovation Studio 204',
      summary:
        'Deploy real-time lane detection and obstacle avoidance pipelines on Jetson Orin Nano and STM32 motor controllers.',
      image: './assets/achievements/ach-2.png',
      featuredOnHome: false,
      isSample: true
    },
    {
      id: 'robo-lights-cultural-jam-2027',
      title: 'Cyber-Stage & Synth Kinetic Jam',
      category: 'Cultural',
      dateISO: '2027-02-14',
      displayDate: 'FEB 14, 2027',
      time: '18:30 — 21:30 IST',
      venue: 'Open-Air Amphitheatre',
      summary:
        'Student bands, projection mapping, and DMX-controlled servo light rigs built collaboratively by NEXUS and the Cultural Society.',
      image: './assets/achievements/ach-4.png',
      featuredOnHome: false,
      isSample: true
    },
    {
      id: 'rc-f1-time-attack-2027',
      title: 'Formula RC Time Attack & Telemetry Cup',
      category: 'Robotics',
      dateISO: '2027-02-22',
      displayDate: 'FEB 22, 2027',
      time: '09:30 — 15:00 IST',
      venue: 'Campus Asphalt Circuit',
      summary:
        '1/10-scale brushless F1 RC qualifiers with live 2.4GHz lap telemetry, pit-stop battery swaps, and chassis setup scrutiny.',
      image: './assets/car-drive.png',
      featuredOnHome: false,
      isSample: true
    }
  ]
};
