/* -------------------------
   project data (kept inline for now)
   Move to data/projects.js later if desired.
------------------------- */

export const projects = [
  {
    id: 1,
    title: 'penPal',
    image: './assets/penpal/preview.jpg',
    previewVideo: './assets/penpal/preview.mp4',
    highlight: "CHI '26 publication",
    layout: 'story',
    description: 'Led software development for a tendon-driven handheld sketching robot.',
    coCreators: ['Tucker Rae-Grant', 'Lea Albaugh', 'Ken Nakagaki'],
    contributionsHeading: 'Further contributions/experiments:',
    contributions: [
      'Integrated an IMU to correct pen tip position as the device tilts, enabling real-time drawing across changing orientations.',
      'Built out wireless control: a pipeline from an Android tablet to an Arduino hosting its own WiFi access point. Data is sent over UDP with timestamped command batches, ensuring accurate timing despite WiFi jitter.',
      'Wrote relevant Arduino firmware to make this all possible, working with SPI, USB serial, UDP, servo bus, and I2C.',
      'Co-authored the associated paper, published at CHI \u201926.'
    ],
    images: [
      './assets/penpal/Artboard 4@2x.webp',
      './assets/penpal/hardware.webp',
      './assets/penpal/workspace_labeled.png'
    ],
    video: 'https://www.youtube.com/embed/zhD57fbYj_k?si=1YvVkOAGSRSk6qkR',
    interactive: [
      {
        id: 'sketchAndRepeat',
        title: 'Try the interface',
        intro:
          'Specifically, I built a pen-control interface in Processing (Java). It enables users to author their paths, and also includes various modifiers. Check it out!',
        cta: 'Try the interface',
      },
      {
        id: 'torusSlice',
        title: 'Explore the workspace',
        intro:
          'I also built a closed-form inverse-kinematics model, mapping 3D pen-tip targets to tendon lengths. This model achieves 0.5mm accuracy in real-world use. Below is a demo I built for my own understanding while developing the model. It shows all the reachable points, and clicking on a point reveals the path to get there.',
        cta: 'Explore the workspace',
      },
    ],
    links: [
      { title: 'CHI 2026', url: 'https://dl.acm.org/doi/full/10.1145/3772318.3790391' },
      { title: 'AxLab', url: 'https://www.axlab.cs.uchicago.edu/projects/penpal' },
      { title: 'Hackaday article', url: 'https://hackaday.com/2026/04/25/penpal-a-robotic-drawing-assistant/' },
      { title: 'GitHub', url: 'https://github.com/tucker-rg/penPal' },
    ],
  },
  {
    id: 2,
    title: "Shape 'n Swarm",
    image: './assets/shape n swarm/preview.jpg',
    previewVideo: './assets/shape n swarm/preview.mp4',
    highlight: "Best Demo Award, UIST '25",
    layout: 'story',
    description:
      "Integrated path planning software and prototyped voice control for a 24-robot swarm interface.",
    coCreators: [
      'Matthew Jeung',
      'Anup Sathya',
      'Michael Qian',
      'Steven Arellano',
      'Ken Nakagaki'
    ],
    images: [
      './assets/shape n swarm/SnS-Header.webp',
      './assets/shape n swarm/User Study - Object Manipulation Task.webp',
      './assets/shape n swarm/Front-end Display.webp'
    ],
    story: [
      "Shape 'n Swarm lets users control a swarm of tabletop robots (Sony toio) with speech and natural language. I built two pieces of it:",
      {
        lead: 'Path planning.',
        text: 'To get from one formation to another, 24 robots have to cross the same tabletop without colliding. I integrated an ECBS (Enhanced Conflict-Based Search) C++ multi-agent planner into the Processing control software. I also wrote the layer between the two: it reads each robot’s live tracked position and snaps it to the planner’s grid, and it resolves start-vertex conflicts. It then invokes the planner and converts the resulting paths into animation frames that drive the robots. That way, each formation is reachable from any other without conflict.'
      },
      {
        lead: 'Voice control.',
        text: 'I prototyped a push-to-talk pipeline in Python. It records speech while a button is pressed and transcribes it, then passes the text to an LLM-based interpreter that turns it into swarm actions.'
      }
    ],
    videoAfterStory: true,
    contributionsHeading: 'Further contributions:',
    contributions: [
      'Supported the user study by fabricating physical props (e.g., foam pieces for robots to push).',
      "Co-authored the associated paper, published at UIST '25, where the project won the Best Demo Award."
    ],
    video: 'https://www.youtube.com/embed/5u0M9yL7tyY',
    links: [
      { title: 'UIST 2025', url: 'https://dl.acm.org/doi/10.1145/3746059.3747781' },
      { title: 'AxLab', url: "https://www.axlab.cs.uchicago.edu/projects/shape-n'-swarm" },
      { title: 'GitHub', url: 'https://github.com/AxLab-UofC/shape-n-swarm' }
    ]
  },
  {
    id: 4,
    title: 'Threading Space',
    image: './assets/threading space (c&c)/preview.jpg',
    previewVideo: './assets/threading space (c&c)/preview.mp4',
    highlight: "C&C '24, intended for MSI exhibition",
    layout: 'story',
    description:
      'Led the adaptation of a kinetic thread sculpture for a planned 6-month exhibit at the Museum of Science and Industry.',
    coCreators: ['Ramarko Bhattacharyå', 'You Li', 'Emilie Faracci', 'Harrison Dong', 'Ken Nakagaki'],
    images: [
      './assets/threading space (c&c)/headimg.jpg',
      './assets/threading space (c&c)/pic2.jpg',
      './assets/threading space (c&c)/pic3.jpg'
    ],
    exhibitionCollaborators: ['Harrison Dong', 'Ken Nakagaki'],
    story: [
      'I presented Threading Space at Creativity and Cognition, an art-focused exhibition. In doing so, I learned to understand and maintain a pre-existing robotic system.',
      'Later, I collaborated with the Museum of Science and Industry (MSI), a major institution in Chicago, to deploy Threading Space as a semi-permanent exhibit.',
      'This work amounted to leading the software adaptation of a Processing/Java robotic swarm system for a planned 6-month installation, designed to run unattended 7+ hours/day.',
      'To reach this runtime target, I built a battery telemetry tool and ran 18+ trials (up to 11.5 hours long), which revealed a 7-hour runtime deficit. I closed it by implementing a battery-saving “MSI mode”, which plays a short animation on a clock-aligned schedule (e.g. every 5 minutes) and keeps the robots idle in between. I also added debug and restart tooling and documentation so MSI staff could troubleshoot and operate Threading Space reliably.',
      'The system was completed and handed off to museum staff. Due to changes on the museum\'s side, the public opening has unfortunately been postponed indefinitely.'
    ],
    video: 'https://www.youtube.com/embed/UlYjKOweVAc',
    links: [
      { title: 'ACM C&C 2024', url: 'https://dl.acm.org/doi/10.1145/3635636.3660498' },
      { title: 'AxLab', url: 'https://www.axlab.cs.uchicago.edu/exhibition/threading-space-exhibit' },
      { title: 'GitHub', url: 'https://github.com/AxLab-UofC/Threading-Space' }
    ],
    credits: ['Photos taken by Ken Nakagaki.']
  },
  {
    id: 6,
    title: 'Finite for YouTube',
    image: './assets/finite/home.jpg',
    imageFit: 'contain',
    highlight: 'Published Firefox extension',
    layout: 'story',
    description:
      'Built and published a Firefox extension that replaces YouTube\u2019s endless feed with a short daily list of videos.',
    images: ['./assets/finite/home.jpg'],
    story: [
      'Finite for YouTube makes YouTube finite. Instead of an infinite scroll, the home page shows a frozen grid of a small number of recommended videos each day (nine by default, and you choose the number). Once you\u2019ve seen your list, you find videos yourself by searching.',
      'It also removes ads and other distractions: the watch page drops suggestions, live chat and end-screen recommendations, and Shorts can be hidden. Settings such as videos per day, grid width and the daily reset hour are available from the toolbar icon and apply immediately.',
      'It\u2019s built with plain JavaScript and CSS on the WebExtensions API (Manifest V3). Everything runs locally in the browser, and nothing is sent anywhere. I published it on the Firefox Add-ons store.'
    ],
    links: [
      { title: 'Firefox Add-ons', url: 'https://addons.mozilla.org/en-US/firefox/addon/finite-for-youtube/' },
      { title: 'GitHub', url: 'https://github.com/lukejimenez/finite-for-youtube' }
    ]
  },
  {
    id: 7,
    title: 'AI Models & Data Analysis',
    image: './assets/ml/stroke-tree.webp',
    imageFit: 'contain',
    highlight: 'Coursework: Yonsei University & UChicago',
    layout: 'story',
    hideTopMedia: true,
    description:
      'A collection of machine-learning and data-analysis notebooks from coursework in Python (scikit-learn, TensorFlow/Keras, pandas, NumPy).',
    story: [
      'These are notebooks from my coursework at Yonsei University (Seoul) and the University of Chicago, in cognitive science, machine learning and data science. I\u2019ve picked four that show the most range: a classical model, two neural networks, and analysis of a large real-world dataset.',
      {
        lead: 'Stroke risk prediction (Yonsei ML course final project).',
        text: 'I built a decision-tree classifier in scikit-learn that predicts whether a patient has had a stroke from health and lifestyle features: age, hypertension, heart disease, glucose level, BMI, smoking status and more. I cleaned and encoded the data, split it into train and test sets, and evaluated the model with a confusion matrix. It reaches 67% test accuracy on a small sample of 455 patients, so I treat it as a learning exercise rather than a clinical tool. I also added a function that takes a person\u2019s details and returns a prediction.',
        image: './assets/ml/stroke-tree.webp',
        imageAlt: 'Visualization of the trained stroke-risk decision tree'
      },
      {
        lead: 'Predicting human decisions with a neural network (UChicago, Cognitive Models).',
        text: 'Using the CPC18 choice-prediction dataset, I trained a deep neural network (Keras) to predict which of two gambles a person would pick, given each gamble\u2019s payoffs and probabilities. The model predicts the choice correctly about 70% of the time on held-out data (confusion matrix below). I then analyzed which inputs mattered most (the high payoff of option B came out on top) and mapped the regions of the parameter space where it makes the most errors, which pointed to people\u2019s strong preference for certain gains that the model underweights.',
        image: './assets/ml/cpc-confusion.webp',
        imageAlt: 'Confusion matrix of predicted versus actual human choices',
        image2: './assets/ml/cpc-features.webp',
        image2Alt: 'Bar chart of feature importance for predicting decisions'
      },
      {
        lead: 'Convolutional network on CIFAR-10 (UChicago, Cognitive Models).',
        text: 'I trained a small CNN (two convolution layers, max-pooling and a dense layer) on CIFAR-10 to classify images into ten categories, reaching 64.6% test accuracy after five epochs. I then looked inside it: visualizing what each convolutional filter responds to for the same image, and how different images activate the same layer. Early layers pick up edges and shadows while later ones are more abstract, which I connected to hierarchical processing in human vision.',
        image: './assets/ml/cifar-predictions.webp',
        imageAlt: 'CNN predictions versus true labels on CIFAR-10 test images',
        image2: './assets/ml/cifar-activations.webp',
        image2Alt: 'Activations of the first convolutional layer for one image'
      },
,
      {
        lead: 'Chicago traffic crashes (UChicago, Data Science).',
        text: 'I cleaned and analyzed the City of Chicago crash dataset (about 560,000 records): handling missing values, removing impossible speed limits, and charting crash frequency by weather and lighting conditions. I then fit a logistic-regression model to predict severe crashes. Only about 1.8% of crashes are severe, so despite 78% overall accuracy the model has low precision on severe crashes, and I wrote up why that class imbalance is the main problem.',
        image: './assets/ml/chicago-conditions.webp',
        imageAlt: 'Crash frequency by weather and lighting conditions'
      },

    ]
  },
  {
    id: 3,
    title: 'STONEs',
    image: './assets/stones/stones1.jpg',
    highlight: "112,000+ visitors, Ars Electronica '24",
    layout: 'story',
    description:
      "Built the physical infrastructure for an interactive exhibit shown to 112,000+ visitors at Ars Electronica ’24.",
    coCreators: ['Yifan Zou', 'Ken Nakagaki'],
    images: [
      './assets/stones/stonesglass.jpg',
      './assets/stones/Hardware.webp',
      './assets/stones/me_and_bro.jpg'
    ],
    story: [
      'I built the shells. These were lightweight styrofoam pieces enclosing a flywheel device. Each was cut using a styrofoam cutter and then spray-painted grey.',
      'I also built the display terrain: a transparent and illuminated surface. I laser-cut the plexiglass parts and 3D-printed the stands. Inside each stand is an integrated LED and battery.',
      'We exhibited the system to 112,000+ visitors at Ars Electronica ’24 in Austria, ensuring robust hardware and code stability during continuous multi-day operation. Travel and other expenses were funded by the University of Chicago.'
    ],
    video: 'https://www.youtube.com/embed/OyGkRxP59OI',
    links: [
      { title: 'Ars Electronica 2024', url: 'https://ars.electronica.art/hope/en/self-matter/' },
      { title: 'AxLab', url: 'https://www.axlab.cs.uchicago.edu/projects/stones' }
    ],
    credits: ['Video produced and uploaded by Yifan Zou; photos taken by Nora Ryan.']
  },
  {
    id: 5,
    title: 'Go',
    image: './assets/Go board.png',
    imageFit: 'contain',
    highlight: 'Course project, CMSC 14200',
    layout: 'story',
    description: 'Built the GUI and game logic for an interactive Go game in Python.',
    coCreators: ['Maya Mustata', 'Maddie Tavel', 'Nehal Lodha'],
    story: [
      'The final project for CMSC 14200: an interactive game of Go built with pygame, developed as a team of four.',
      'I developed the GUI and the game logic.'
    ],
    links: [
      {
        title: 'GitHub',
        url: 'https://github.com/uchicago-cmsc14200-win-2024/project-lukejimenez-mmustata-lodhanehal-tavelm'
      }
    ]
  }
]
