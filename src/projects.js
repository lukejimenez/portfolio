/* -------------------------
   project data (kept inline for now)
   Move to data/projects.js later if desired.
------------------------- */

export const projects = [
  {
    id: 1,
    title: 'penPal',
    image: './assets/penpal/text_removed_head.webp',
    highlight: "CHI '26 paper",
    description: 'Tendon-driven handheld sketching robot with an independently mobile tip, facilitating a new axis of creative control.',
    creators: [
      'Tucker Rae-Grant',
      'Luke Jimenez',
      'Lea Albaugh',
      'Ken Nakagaki'
    ],
    contributions: [
      'Developed a kinematic model with IMU-based orientation correction for tendon-driven end-effector positioning, enabling real-time drawing across changing orientations with 0.5mm precision.',
      'Engineered a trajectory-authoring interface that empowers users to create and execute robot-drawn paths in real time, supporting geometric transformations and discontinuous paths.',
      'Published paper, accepted to CHI 26'
    ],
    images: [
      './assets/penpal/Artboard 4@2x.webp',
      './assets/penpal/hardware.webp',
      './assets/penpal/workspace_labeled.png'
    ],
    video: 'https://www.youtube.com/embed/zhD57fbYj_k?si=1YvVkOAGSRSk6qkR',
    publication: {
      title: 'CHI 2026 Publication',
      url: 'https://dl.acm.org/doi/full/10.1145/3772318.3790391'
    },
    axlab: {
      title: 'AxLab Project Page',
      url: 'https://www.axlab.cs.uchicago.edu/projects/penpal'
    }
  },
  {
    id: 2,
    title: "Shape 'n Swarm",
    image: './assets/shape n swarm/SnS-Header.webp',
    highlight: "Best Demo Award, UIST '25",
    description:
      'Swarm robotics platform; a physical manifestation of conversational interaction with ChatGPT.',
    creators: [
      'Matthew Jeung',
      'Anup Sathya',
      'Michael Qian',
      'Steven Arellano',
      'Luke Jimenez',
      'Ken Nakagaki'
    ],
    contributions: [
      'Implemented collision-free multi-agent path planning for up to 24 concurrent robots, translating targets into discrete motion frames executed by the runtime environment.',
      'Integrated a speech-to-text command pipeline to trigger swarm actions via voice during live operation.',
      'Co-authored UIST 25 paper; project received the Best Demo Award.'
    ],
    images: [
      './assets/shape n swarm/SnS-Header.webp',
      './assets/shape n swarm/User Study - Object Manipulation Task.webp',
      './assets/shape n swarm/Front-end Display.webp'
    ],
    video: 'https://www.youtube.com/embed/5u0M9yL7tyY',
    publication: {
      title: 'UIST 2025 Publication',
      url: 'https://dl.acm.org/doi/10.1145/3746059.3747781'
    },
    axlab: {
      title: 'AxLab Project Page',
      url: 'https://www.axlab.cs.uchicago.edu/projects/shape-n\'-swarm'
    }
  },
  {
    id: 3,
    title: 'STONEs',
    image: './assets/stones/stones1.jpg',
    highlight: "112,000+ visitors, Ars Electronica '24",
    description: 'Interactive kinetic “stones” with embedded flywheel mechanisms, reframing the relationship between nature, technology, and the self.',
    creators: [
      'Yifan Zou', 
      'Luke Jimenez',
      'Ken Nakagaki'
    ],
    dates: 'May 2024-September 2024',
    tools: ['Arduino IDE', 'Fusion 360', 'Dynamixel', 'Gyroscope sensors'],
    contributions: [
      'Implemented gyroscopic sensors and feedback loops coded in Arduino IDE to create responsive, intuitive user interactions.',
      'Designed lightweight shells and CAD models in Fusion 360.',
      'Exhibited system to 112,000+ visitors at Ars Electronica ’24, ensuring robust hardware and code stability during continuous multi-day operation.'
    ],
    publication: {
      title: 'Ars Electronica 2024 Exhibition Page',
      url: 'https://ars.electronica.art/hope/en/self-matter/'
    },
    axlab: {
      title: 'AxLab Exhibit Page',
      url: 'https://www.axlab.cs.uchicago.edu/projects/stones'
    },
    images: [
      './assets/stones/stonesglass.jpg',
      './assets/stones/Hardware.webp',
      './assets/stones/me_and_bro.jpg'
    ],
    video: 'https://www.youtube.com/embed/OyGkRxP59OI',
    credits: ['Video produced and uploaded by Yifan Zou; photos taken by Nora Ryan.']
  },
  {
    id: 4,
    title: 'Threading Space',
    image: './assets/threading space (c&c)/headimg.jpg',
    highlight: "Museum of Science and Industry exhibition, C&C '25",
    description: 'Kinetic sculpture exploring spatial interaction via threads in motion.',
    creators: ['Ramarko Bhattacharyå', 'You Li', 'Emilie Faracci', 'Harrison Dong', 'Ken Nakagaki'],
    exhibitionCollaborators: ['Luke Jimenez', 'Harrison Dong', 'Ken Nakagaki'],
    
    contributions: [
      'Led collaboration with the Museum of Science and Industry to scope a semi-permanent exhibition, engineering systems for 7+ hours/day operation over a planned 5-month run; showcased at C&C 25.',
      'Built a battery longevity test tool with CSV telemetry logging; ran 18+ trials (up to 690 min/trial) and visualized results across duty cycles and magnetic-load conditions to validate exhibit-hour requirements.'
    ],
    images: [
      './assets/threading space (c&c)/headimg.jpg',
      './assets/threading space (c&c)/pic2.jpg',
      './assets/threading space (c&c)/pic3.jpg'
    ],
    publication: {
      title: 'ACM C&C 2024 Publication',
      url: 'https://dl.acm.org/doi/10.1145/3635636.3660498'
    },
    axlab: {
      title: 'AxLab Exhibition Page',
      url: 'https://www.axlab.cs.uchicago.edu/exhibition/threading-space-exhibit'
    },
    video: 'https://www.youtube.com/embed/UlYjKOweVAc',
    credits: ['Photos taken by Ken Nakagaki.']
  },

  {
    id: 5,
    title: 'Go (game)',
    image: './assets/Go board.png',
    highlight: 'Course project, CMSC 14200',
    description: 'An interactive Go game using pygame, the final project from CMSC 14200',
    creators: [
      'Luke Jimenez',
      'Maya Mustata',
      'Maddie Tavel',
      'Nehal Lodha'
    ],
    contributions: [
      'Developed GUI and game logic.'
    ],
    publication: {
      title: 'Github Project Link',
      url: 'https://github.com/uchicago-cmsc14200-win-2024/project-lukejimenez-mmustata-lodhanehal-tavelm'
    },
  },
  {
    id: 6,
    title: 'Stroke Risk ML Model',
    image: './assets/Stroke Risk ML Model/decision_tree.webp',
    highlight: 'ML coursework, Yonsei University',
    description: 'A model to predict stroke risk, made for an ML course at Yonsei University in Seoul.',
    creator:
      'Luke Jimenez',
    contributions: [
      'Built the model using sklearn and pandas in Python.',
      'Cleaned and preprocessed the data to ensure accuracy, accounting for hypertension, heart disease, marital status.',
      'Evaluated the model\'s performance using various metrics such as accuracy, precision, recall, and F1-score.'
    ],
    publication: {
      title: 'Colab Link',
      url: 'https://colab.research.google.com/drive/1fBlfX8Y_5SSb0SbyUp25zJW6NwIFcfEZ?usp=sharing'
    },
  }
]
