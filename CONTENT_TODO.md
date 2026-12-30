# Content audit · cinematic-redesign

Scope: source at a223de4, including inactive data. No sample results or dates below are confirmed. This milestone only changes the opening scenes. Resolve the following before publishing the later pages.

## Live source — src/data/data.js

- [ ] Club and About: replace [College Name] in both places, [Lab Room, Robotics Block, College Address] and [nexus@college.edu]. Confirm the lab location, hours and contact address for the footer and Contact.
- [ ] Replace Instagram `#[instagram-url]` and LinkedIn `#[linkedin-url]`. The GitHub link https://github.com/sarthakbehera2007 resolves to an individual account. Confirm whether to keep it as the club destination.
- [ ] Faculty 1, Faculty Advisor — confirm name, title, department and faculty-1.png.
- [ ] Faculty 2, Co-Advisor — confirm name, title, department and faculty-2.png.
- [ ] Faculty 3, Lab Mentor — confirm name, title, department and faculty-3.png.
- [ ] Sample Member 1 — President, Jetson Orin Nano, member-1.png, `#[linkedin-member-1]`.
- [ ] Sample Member 2 — Vice President, Raspberry Pi 5, member-2.png, `#[linkedin-member-2]`.
- [ ] Sample Member 3 — Technical Lead, STM32 Nucleo, member-3.png, `#[linkedin-member-3]`.
- [ ] Sample Member 4 — Drone Lead, Teensy 4.1, member-4.png, `#[linkedin-member-4]`.
- [ ] Sample Member 5 — Robotics Lead, ESP32 DevKit, member-5.png, `#[linkedin-member-5]`.
- [ ] Sample Member 6 — Junior Member, Arduino Uno, member-6.png, `#[linkedin-member-6]`.
- [ ] Confirm all six role and board assignments, replace synthetic portraits, clear sample flags only after approval. Retire unused generated board-1.png through board-6.png if superseded.
- [ ] Sample Achievement 3 — drone podium, pending 2026, 00, ach-3.png.
- [ ] Sample Achievement 4 — workshop count, pending 2026, 00, ach-4.png.
- [ ] Flight log Sample Event A — workshop/race, missing month, year and summary, ach-4.png.
- [ ] Flight log Sample Event B — autonomous navigation, missing month, year and summary, ach-2.png.
- [ ] Flight log Sample Event C — drone calibration, missing month, year and summary, ach-3.png.
- [ ] g1 Sample Workshop 1 — ach-4.png.
- [ ] g2 Sample Build 2 — ach-2.png.
- [ ] g3 Sample Flight 3 — drone-flying.webp has a sample caption despite isSample=false.
- [ ] g4 Sample Track 4 — drone-landed.webp is tagged RC Car and isSample=false. Fix caption and category.
- [ ] g5 Sample Trophy 5 — ach-1.png.
- [ ] g6 Sample Podium 6 — ach-3.png, confirm Drone category.
- [ ] Contact in src/pages/subPages.js: the join link #/contact resolves, but the demo form is disabled. Confirm submission destination and privacy policy, wire Name, Email and Interest, and replace the banner and disabled button.

## Schedule — src/data/eventsData.js

Confirm date, venue, time, image and registration details for each sample. Update January 2027 default month and remove the hardcoded Jan 18 TBA / NEXUS Lab fallback in src/ui/spiralCalendar.js when there are no events.

- [ ] tech-cultural-fest-2027 — NEXUS Tech × Cultural Night: Kinetic Synergy · 2027-01-18 · ./assets/events/tech-cultural-post.png
- [ ] fpv-pid-clinic-2027 — FPV Micro-Quad Assembly & PID Tuning Clinic · 2027-01-25 · ./assets/achievements/ach-3.png
- [ ] embedded-vision-sprint-2027 — Edge AI & Autonomous Rover Vision Sprint · 2027-02-04 · ./assets/achievements/ach-2.png
- [ ] robo-lights-cultural-jam-2027 — Cyber-Stage & Synth Kinetic Jam · 2027-02-14 · ./assets/achievements/ach-4.png
- [ ] rc-f1-time-attack-2027 — Formula RC Time Attack & Telemetry Cup · 2027-02-22 · ./assets/car-drive.png

## Inactive alternate source — src/data/nexusData.js

Retire this dataset or correct it before any reuse.

- [ ] Club institute, Robotics Lab Block B address, nexus.robotics@college.edu and recruitment #contact (no matching ID). Use a confirmed portal or #/contact.
- [ ] Social links `#[PLACEHOLDER-instagram]`, `#[PLACEHOLDER-linkedin]`, `#[PLACEHOLDER-youtube]`. Same individual GitHub profile as above.
- [ ] Dr. A. Sharma and Prof. R. Verma — both placeholder faculty records with empty images.
- [ ] Sarthak Kumar Behera — unconfirmed Club Lead & Embedded Systems role.
- [ ] Member Name 02 — Autonomous Navigation Lead.
- [ ] Member Name 03 — Telemetry & IoT Lead.
- [ ] Member Name 04 — Hardware & Prototyping Lead.
- [ ] Each of the four members has an empty photo and boardPhoto and the same invalid `#[PLACEHOLDER-linkedin]` URL.
- [ ] National Robotics Championship first place, Competitions Won 14+, Active Robots Built 28 and Active Club Members 65+ are all placeholders. Do not publish these figures.
- [ ] RoboSprint 2026, October 2026 and DroneForge Workshop, August 2026 are sample events with empty images.
