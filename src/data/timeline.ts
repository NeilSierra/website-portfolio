export type TimelineCategory =
  | 'EDUCATION'
  | 'COMPETITION'
  | 'AWARD'
  | 'CERTIFICATION'
  | 'FREELANCE'
  | 'EXPERIENCE';

export interface TimelineEntry {
  id: string;
  category: TimelineCategory;
  title: string;
  organization: string;
  period: string;
  highlight?: string;
  description: string;
  image?: string;
  proofUrl?: string;
  proofLabel?: string;
}

export const timeline: TimelineEntry[] = [
  // Education
  {
    id: 'lpu-bsit-3rd',
    category: 'EDUCATION',
    title: 'BS in Information Technology (Web & Mobile Technologies) - 3rd Year',
    organization: 'Lyceum of the Philippines University - Cavite Campus',
    period: 'Ongoing',
    highlight: '3rd-year standing',
    description:
      '3rd-year standing at Lyceum of the Philippines University - Cavite Campus, focusing on full-stack web engineering and mobile development.',
  },
  {
    id: 'lpu-bsit-2nd',
    category: 'EDUCATION',
    title: "BS in Information Technology (Web & Mobile Technologies) - 2nd Year, Dean's Lister",
    organization: 'Lyceum of the Philippines University - Cavite Campus',
    period: '2025 - 2026',
    highlight: "Dean's Lister (1.28 GWA)",
    description:
      "Completed 2nd year as a Dean's Lister (1.28 GWA) at Lyceum of the Philippines University - Cavite Campus.",
  },
  {
    id: 'lpu-bsit-1st',
    category: 'EDUCATION',
    title: "BS in Information Technology (Web & Mobile Technologies) - 1st Year, Dean's Lister",
    organization: 'Lyceum of the Philippines University - Cavite Campus',
    period: '2024 - 2025',
    highlight: "Dean's Lister (1.34 GWA)",
    description:
      "Completed 1st year as a Dean's Lister (1.34 GWA) at Lyceum of the Philippines University - Cavite Campus.",
  },
  {
    id: 'ngis-shs-stem',
    category: 'EDUCATION',
    title: 'STEM Strand - 3rd Honorable Mention of the Campus, Gold Medalist',
    organization: 'New Generation International School - Main',
    period: '2022 - 2024',
    highlight: '3rd Honorable Mention and Gold Medalist',
    description:
      'Graduated from the Science, Technology, Engineering, and Mathematics strand at New Generation International School - Main as 3rd Honorable Mention and Gold Medalist.',
  },

  // Competitions
  {
    id: 'comp-it-skills-olympics-15',
    category: 'COMPETITION',
    title: '15th IT Skills Olympics - Finalist',
    organization: 'IT Skills Olympics',
    period: 'Nov 2026',
    highlight: 'finalist',
    description:
      'Qualified as a finalist at the 15th IT Skills Olympics, competing in collegiate software and IT problem-solving.',
  },
  {
    id: 'comp-hack-the-campus-2026',
    category: 'COMPETITION',
    title: 'Hack the Campus 2026 - Champion',
    organization: 'Hack the Campus',
    period: 'Oct 2026',
    highlight: '1st place (Champion)',
    description:
      'Won 1st place (Champion) at Hack the Campus 2026, building and pitching a working full-stack solution under hackathon time constraints.',
  },
  {
    id: 'comp-isite-national-2026',
    category: 'COMPETITION',
    title: 'iSite National IT Skills Competition (National Level) - 13th Place',
    organization: 'iSite National IT Skills Competition',
    period: 'Apr 2026',
    highlight: '13th nationwide',
    description:
      'Placed 13th nationwide at the iSite National IT Skills Competition after advancing from the campus qualifiers.',
  },
  {
    id: 'comp-isite-campus-2026',
    category: 'COMPETITION',
    title: 'iSite National IT Skills Competition (Campus Level) - Winner',
    organization: 'LPU - Cavite Campus',
    period: 'Apr 2026',
    highlight: 'campus-level qualifier',
    description:
      'Won the campus-level qualifier to represent the university at the iSite National IT Skills Competition.',
  },
  {
    id: 'comp-codechum-2025',
    category: 'COMPETITION',
    title: 'Code Chum National Programming Challenge 2025 - Finalist, Team MVP',
    organization: 'Code Chum',
    period: 'Dec 2025',
    highlight: 'Team MVP',
    description:
      'Reached the national finals and earned Team MVP at the Code Chum National Programming Challenge 2025.',
  },
  {
    id: 'comp-bpi-datawave-2025',
    category: 'COMPETITION',
    title: 'BPI Data Wave 2025 Hackathon - Qualifier',
    organization: 'Bank of the Philippine Islands (BPI)',
    period: 'Sep 2025',
    highlight: 'qualifier',
    description:
      'Selected as a qualifier for the BPI Data Wave 2025 Hackathon.',
  },
  {
    id: 'comp-dcs-sata-2025',
    category: 'COMPETITION',
    title: 'DCS and SATA Programming Competition - 3rd Place',
    organization: 'DCS & SATA',
    period: 'Mar 2025',
    highlight: '3rd place',
    description:
      'Finished 3rd place in the DCS and SATA Programming Competition.',
  },

  // Awards
  {
    id: 'award-deans-lister-2nd',
    category: 'AWARD',
    title: "Dean's Lister (2nd Year, 1.28 GWA)",
    organization: 'Lyceum of the Philippines University - Cavite Campus',
    period: '2025 - 2026',
    highlight: '1.28 GWA',
    description:
      "Awarded Dean's Lister recognition for achieving a 1.28 GWA in 2nd Year BSIT-WM.",
  },
  {
    id: 'award-deans-lister-1st',
    category: 'AWARD',
    title: "Dean's Lister (1st Year, 1.34 GWA)",
    organization: 'Lyceum of the Philippines University - Cavite Campus',
    period: '2024 - 2025',
    highlight: '1.34 GWA',
    description:
      "Awarded Dean's Lister recognition for achieving a 1.34 GWA in 1st Year BSIT-WM.",
  },
  {
    id: 'award-dost-sei-2024',
    category: 'AWARD',
    title: 'DOST-SEI Undergraduate Scholarship (Batch 2024)',
    organization: 'Department of Science and Technology (DOST-SEI)',
    period: 'Jun 2024',
    highlight: 'DOST-SEI Undergraduate S&T Scholarship (Batch 2024)',
    description:
      'Recipient of the DOST-SEI Undergraduate S&T Scholarship (Batch 2024).',
  },

  // Certifications
  {
    id: 'cert-ccna-intro-networks',
    category: 'CERTIFICATION',
    title: 'CCNA: Introduction to Networks',
    organization: 'Cisco Networking Academy',
    period: 'Jun 2026',
    highlight: 'Cisco CCNA',
    description:
      'Completed Cisco CCNA: Introduction to Networks covering IP addressing, Ethernet, and core network architecture.',
  },
  {
    id: 'cert-python-essentials-2',
    category: 'CERTIFICATION',
    title: 'Python Essentials 2',
    organization: 'Cisco Networking Academy / Python Institute',
    period: 'Jun 2026',
    highlight: 'intermediate Python programming',
    description:
      'Completed intermediate Python programming covering modules, packages, OOP, and exception handling.',
  },
  {
    id: 'cert-sap-business-one',
    category: 'CERTIFICATION',
    title: 'SAP Business One Student Courseware (Certificate of Completion)',
    organization: 'SAP University Alliances',
    period: 'May 2026',
    highlight: 'Certificate of Completion',
    description:
      'Earned the Certificate of Completion for SAP Business One enterprise resource planning coursework.',
  },
  {
    id: 'cert-its-databases',
    category: 'CERTIFICATION',
    title: 'Databases (Information Technology Specialist)',
    organization: 'Certiport',
    period: 'Dec 2025',
    highlight: 'Information Technology Specialist',
    description:
      'Earned the Information Technology Specialist certification in relational database design and SQL querying.',
  },
  {
    id: 'cert-cyberjump-2025',
    category: 'CERTIFICATION',
    title: 'CyberJump Seminar',
    organization: 'CyberJump',
    period: 'Oct 2025',
    highlight: 'cybersecurity awareness',
    description:
      'Completed the CyberJump Seminar on cybersecurity awareness and foundational security practices.',
  },
  {
    id: 'cert-its-python',
    category: 'CERTIFICATION',
    title: 'Python (Information Technology Specialist)',
    organization: 'Certiport',
    period: 'May 2025',
    highlight: 'Information Technology Specialist',
    description:
      'Earned the Information Technology Specialist certification in Python programming.',
  },
  {
    id: 'cert-its-html-css',
    category: 'CERTIFICATION',
    title: 'HTML & CSS (Information Technology Specialist)',
    organization: 'Certiport',
    period: 'May 2025',
    highlight: 'Information Technology Specialist',
    description:
      'Earned the Information Technology Specialist certification in semantic HTML5 and CSS layout.',
  },
  {
    id: 'cert-python-essentials-1',
    category: 'CERTIFICATION',
    title: 'Python Essentials 1',
    organization: 'Cisco Networking Academy / Python Institute',
    period: 'Dec 2024',
    highlight: 'foundational Python programming',
    description:
      'Completed foundational Python programming covering data types, control flow, and functions.',
  },
];
