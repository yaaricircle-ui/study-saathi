const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

const initialData = {
  users: [
    {
      id: "usr-1",
      name: "Ankit Kumar Yadav",
      email: "ankit.kumar@studysaathi.com",
      username: "ankit_admin",
      role: "admin",
      title: "Super Admin",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      walletBalance: 1250,
      totalSold: 24,
      totalPurchases: 18,
      joinedDate: "Jan 2024",
      bio: "UPSC CSE Aspirant | Building tools for serious civil service aspirants."
    },
    {
      id: "usr-2",
      name: "Riya Sharma",
      email: "riya.sharma@studysaathi.com",
      username: "riya_sharma",
      role: "seller",
      title: "Verified Seller",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
      walletBalance: 8420,
      totalSold: 142,
      totalPurchases: 6,
      rating: 4.8,
      reviewsCount: 134,
      isVerified: true
    },
    {
      id: "usr-3",
      name: "Aman Verma",
      email: "aman.v@aspirant.org",
      username: "aman_verma",
      role: "student",
      title: "UPSC Aspirant",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      walletBalance: 320,
      totalSold: 5,
      totalPurchases: 14
    }
  ],
  notes: [
    {
      id: "note-1",
      title: "Polity Handwritten Notes",
      exam: "UPSC",
      subject: "Polity",
      format: "Handwritten",
      year: 2024,
      author: "Riya Sharma",
      authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      rating: 4.8,
      reviewsCount: 134,
      isVerifiedSeller: true,
      price: 49,
      originalPrice: 199,
      isFree: false,
      pages: 230,
      views: 14200,
      badge: "Best Seller",
      coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
      previewImages: [
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=80",
        "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=700&q=80",
        "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=700&q=80",
        "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=700&q=80"
      ],
      keyHighlights: [
        "230 pages comprehensive handwritten summary",
        "Mindmaps & flowcharts for Articles 12 to 51A",
        "Well structured & exam-oriented",
        "Easy to understand mnemonics & landmark cases"
      ],
      description: "Complete Polity notes covering Indian Constitution, Preamble, Fundamental Rights, Directive Principles, Fundamental Duties, Parliament, Supreme Court, High Courts, and Constitutional Bodies. Includes 2024-25 relevant judicial updates.",
      contentSample: "Article 21: Protection of Life and Personal Liberty. No person shall be deprived of his life or personal liberty except according to procedure established by law.",
      downloads: 1250,
      createdAt: "2024-05-10"
    },
    {
      id: "note-2",
      title: "Modern History Notes",
      exam: "UPSC",
      subject: "History",
      format: "Handwritten",
      year: 2024,
      author: "Aman Verma",
      authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
      rating: 4.7,
      reviewsCount: 98,
      isVerifiedSeller: true,
      price: 59,
      originalPrice: 149,
      isFree: false,
      pages: 185,
      views: 9840,
      coverImage: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80",
      previewImages: [
        "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=700&q=80",
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=80"
      ],
      keyHighlights: [
        "185 pages chronological timeline (1757 - 1947)",
        "Governor Generals, Congress sessions & Acts",
        "Handmade summary tables for quick revision",
        "Previous 15 years question themes marked"
      ],
      description: "Comprehensive notes covering the advent of Europeans, Revolt of 1857, Socio-Religious Reform Movements, Gandhian Era, Indian National Army, and Partition.",
      contentSample: "1905 Swadeshi Movement launched against the partition of Bengal declared by Lord Curzon.",
      downloads: 870,
      createdAt: "2024-04-18"
    },
    {
      id: "note-3",
      title: "Geography Notes (PDF)",
      exam: "State PCS",
      subject: "Geography",
      format: "PDF",
      year: 2024,
      author: "Sneha Patel",
      authorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
      rating: 4.6,
      reviewsCount: 76,
      isVerifiedSeller: false,
      price: 39,
      originalPrice: 99,
      isFree: false,
      pages: 140,
      views: 7420,
      coverImage: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80",
      previewImages: [
        "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=700&q=80"
      ],
      keyHighlights: [
        "140 pages with 65+ hand-drawn maps",
        "Physical, Indian and World Geography",
        "Monsoon mechanisms & River Drainage basins",
        "Soil, Vegetation, Mineral resources tables"
      ],
      description: "Well structured notes covering Geomorphology, Climatology, Oceanography, and Indian Physiography. Crucial for UPSC Prelims and BPSC/UPPSC.",
      contentSample: "Plate Tectonics: Proposed by Alfred Wegener in Continental Drift and refined by Morgan and McKenzie.",
      downloads: 620,
      createdAt: "2024-03-22"
    },
    {
      id: "note-4",
      title: "Economy Short Notes",
      exam: "UPSC",
      subject: "Economy",
      format: "PDF",
      year: 2024,
      author: "Karan Singh",
      authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      rating: 4.8,
      reviewsCount: 65,
      isVerifiedSeller: true,
      price: 69,
      originalPrice: 199,
      isFree: false,
      pages: 195,
      views: 8900,
      coverImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80",
      previewImages: [
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=700&q=80"
      ],
      keyHighlights: [
        "195 pages covering Macroeconomics & Budget 2024-25",
        "Monetary Policy, RBI Tools (Repo, Reverse Repo, SDF)",
        "Inflation indices (CPI vs WPI) demystified",
        "Balance of Payments & External Sector"
      ],
      description: "Indian Economy simplified for UPSC Prelims and Mains. Covers Core concepts, Banking reforms, Fiscal policy, External sector, and Economic Survey summaries.",
      contentSample: "Monetary Policy Committee (MPC): 6 members (3 RBI, 3 appointed by Central Govt).",
      downloads: 780,
      createdAt: "2024-05-02"
    },
    {
      id: "note-5",
      title: "NCERT Class 11 – History (Download Link)",
      exam: "NCERT",
      subject: "History",
      format: "Official PDF",
      year: 2024,
      author: "NCERT Official",
      authorAvatar: "https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&w=150&q=80",
      rating: 4.9,
      reviewsCount: 302,
      isVerifiedSeller: true,
      price: 0,
      originalPrice: 0,
      isFree: true,
      pages: 160,
      views: 24500,
      badge: "Official",
      coverImage: "https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&w=600&q=80",
      previewImages: [
        "https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&w=700&q=80"
      ],
      keyHighlights: [
        "Official NCERT Themes in World History textbook",
        "Early Societies, Nomadic Empires, Changing Traditions",
        "Full original text with colored illustrations",
        "Direct official download link"
      ],
      description: "Themes in World History - Textbook in History for Class XI. Covers Writing and City Life, An Empire Across Three Continents, The Three Orders, Changing Cultural Traditions, and Paths to Modernisation.",
      contentSample: "Mesopotamia: The land between the Tigris and Euphrates rivers.",
      downloads: 5400,
      createdAt: "2024-01-15"
    },
    {
      id: "note-6",
      title: "UPSC Prelims Previous Year Questions (Topic-wise)",
      exam: "UPSC",
      subject: "General Studies",
      format: "PDF",
      year: 2024,
      author: "StudyHub",
      authorAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
      rating: 4.7,
      reviewsCount: 210,
      isVerifiedSeller: true,
      price: 99,
      originalPrice: 249,
      isFree: false,
      pages: 310,
      views: 18700,
      coverImage: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
      previewImages: [
        "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=700&q=80"
      ],
      keyHighlights: [
        "310 pages: 2011 to 2024 solved questions",
        "Segregated into Polity, History, Economy, Geography, Env",
        "Detailed explanations with authentic references",
        "Elimination techniques and trap analysis"
      ],
      description: "Last 14 years UPSC CSE Prelims General Studies Paper-1 questions classified by subject and topic with verified answer keys and detailed conceptual clarity.",
      contentSample: "UPSC Prelims 2024 GS-1: With reference to Indian Constitution, 44th Constitutional Amendment Act 1978 introduced Article 300A.",
      downloads: 2150,
      createdAt: "2024-06-01"
    }
  ],
  ncertBooks: [
    {
      class: 7,
      subject: "History",
      bookTitle: "Our Pasts - I",
      board: "NCERT",
      code: "HIST-701",
      coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80",
      totalPages: 112,
      chapters: [
        {
          number: 1,
          title: "Tracing Changes Through A Thousand Years",
          pages: "1 - 14",
          summary: "An introduction to how maps, terms, and social-political groups evolved from the 8th to the 18th century.",
          content: [
            "In this chapter, we look at cartography in medieval India. Arab geographer Al-Idrisi made a map in 1154 CE where south India was at the top.",
            "Terminology changes over time: The term 'Hindustan' in 13th century by Minhaj-i-Siraj meant the areas of Punjab, Haryana, and lands between Ganga and Yamuna.",
            "New social and political groups emerged: Rajputs, Marathas, Sikhs, Jats, Kayasthas. Forest dwellers migrated as clearing of land for agriculture expanded."
          ]
        },
        {
          number: 2,
          title: "Kings and Kingdoms",
          pages: "15 - 28",
          summary: "The emergence of new dynasties: Gurjara-Pratiharas, Rashtrakutas, Palas, Cholas and the tripartite struggle.",
          content: [
            "By the 7th century, big landlords or warrior chiefs in different regions were recognized as samantas by kings.",
            "Dantidurga, a Rashtrakuta chief, overthrew his Chalukya overlord and performed a ritual called hiranya-garbha."
          ]
        }
      ]
    },
    {
      class: 7,
      subject: "Geography",
      bookTitle: "Our Environment",
      board: "NCERT",
      code: "GEOG-701",
      coverImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80",
      totalPages: 85,
      chapters: [
        {
          number: 1,
          title: "Environment",
          pages: "1 - 10",
          summary: "Components of environment: Natural, Human-made and Human beings.",
          content: [
            "Environment is our basic life support system. It provides the air we breathe, the water we drink, the food we eat and the land where we live."
          ]
        }
      ]
    },
    {
      class: 7,
      subject: "Civics",
      bookTitle: "Social and Political Life - II",
      board: "NCERT",
      code: "CIV-701",
      coverImage: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80",
      totalPages: 98,
      chapters: [
        {
          number: 1,
          title: "On Equality",
          pages: "1 - 15",
          summary: "Universal adult franchise, equality in Indian democracy, Midday Meal scheme.",
          content: [
            "The Indian Constitution recognizes every person as equal."
          ]
        }
      ]
    },
    {
      class: 7,
      subject: "Science",
      bookTitle: "Science Class 7",
      board: "NCERT",
      code: "SCI-701",
      coverImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80",
      totalPages: 160,
      chapters: [
        {
          number: 1,
          title: "Nutrition in Plants",
          pages: "1 - 12",
          summary: "Autotrophic and Heterotrophic nutrition, photosynthesis, stomata and chlorophyll.",
          content: [
            "Photosynthesis: Carbon dioxide + Water in presence of Sunlight and Chlorophyll produces Carbohydrates + Oxygen."
          ]
        }
      ]
    }
  ],
  currentAffairs: [
    {
      id: "ca-1",
      title: "India's Growth Story and the Road Ahead",
      category: "Economy",
      tag: "Economy",
      date: "25 June 2025",
      readTime: "5 min read",
      author: "Chief Economic Bureau",
      image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80",
      excerpt: "India's GDP expansion continues to lead major global economies with resilient domestic demand, manufacturing capex, and robust digital exports.",
      content: "India continues to stand as one of the fastest growing major economies in the world. Driven by record infrastructure capex, expanding private sector investments under PLI schemes, and robust agricultural output following normal monsoons, headline GDP growth settled firmly around 7.2%. The Reserve Bank of India maintained a balanced monetary stance to keep inflation within the 4 (+/-2)% tolerance band.",
      prelimsPointers: [
        "Capex multiplier is estimated between 2.4x to 3.0x in developing economies.",
        "Core inflation excludes volatile food and fuel components."
      ],
      mainsQuestion: "Analyze the significance of public capital expenditure in crowding-in private investment. (15 Marks, 250 Words)"
    },
    {
      id: "ca-2",
      title: "Climate Change & India's Response",
      category: "Environment",
      tag: "Environment",
      date: "24 June 2025",
      readTime: "4 min read",
      author: "Environment Desk",
      image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80",
      excerpt: "Analyzing India's updated NDC targets, National Green Hydrogen Mission milestones, and adaptation financing challenges.",
      content: "India has made swift progress towards achieving its 'Panchamrit' climate goals committed at COP26. Non-fossil installed power capacity crossed 45% well ahead of the 2030 target.",
      prelimsPointers: [
        "Panchamrit targets: 500 GW non-fossil energy, 50% renewable share by 2030, Net Zero by 2070."
      ],
      mainsQuestion: "Critically evaluate India's dual imperative of ensuring energy security while accelerating decarbonisation. (10 Marks, 150 Words)"
    },
    {
      id: "ca-3",
      title: "India's Foreign Policy in a Changing World",
      category: "International Relations",
      tag: "International Relations",
      date: "23 June 2025",
      readTime: "6 min read",
      author: "Diplomatic Affairs Bureau",
      image: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=600&q=80",
      excerpt: "Strategic autonomy, deepening Global South leadership, and navigating multipolar geopolitics across Quad, BRICS, and SCO.",
      content: "India's diplomatic strategy balances multipolar engagements with steadfast commitment to strategic autonomy.",
      prelimsPointers: [
        "Strategic Autonomy emphasizes issue-based alignment over traditional military alliances."
      ],
      mainsQuestion: "India's multi-alignment foreign policy allows it to bridge divergent global interests. Discuss. (15 Marks, 250 Words)"
    },
    {
      id: "ca-4",
      title: "Digital India: Progress and Challenges",
      category: "Technology",
      tag: "Technology",
      date: "22 June 2025",
      readTime: "4 min read",
      author: "Tech & Governance Bureau",
      image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80",
      excerpt: "From UPI's global footprint to the India Semiconductor Mission and the Digital Personal Data Protection Act framework.",
      content: "The rollout of the Digital Personal Data Protection (DPDP) Act rules and the rapid expansion of UPI across Southeast Asia and the Gulf mark major milestones in India's digital governance.",
      prelimsPointers: [
        "DPDP Act recognizes data principals and establishes the Data Protection Board of India."
      ],
      mainsQuestion: "How does Digital Public Infrastructure (DPI) foster inclusive governance in India? (10 Marks, 150 Words)"
    }
  ],
  todayHighlights: [
    "PM Modi's state visit to France: Strategic aerospace and defence co-production roadmap agreed.",
    "GDP growth remains steady at 7.2% as core manufacturing sectors register robust quarterly gains.",
    "New Education Policy (NEP 2020) updates: Multidisciplinary credit framework implemented across 100+ universities.",
    "ISRO's next solar exploration and lunar sample return missions announced for upcoming launch window."
  ],
  pyqs: [
    {
      id: "pyq-1",
      type: "prelims",
      exam: "UPSC CSE",
      stage: "Prelims",
      year: 2024,
      subject: "Polity",
      question: "Consider the following statements regarding the Fundamental Rights guaranteed under Part III of the Constitution of India:\n\n1. All fundamental rights are available against both the State and private individuals.\n2. Fundamental rights under Articles 20 and 21 cannot be suspended even during a National Emergency declared under Article 352.\n3. The Parliament can amend Fundamental Rights only with the ratification of half of the State Legislatures.\n\nWhich of the statements given above is/are correct?",
      options: [
        "1 and 2 only",
        "2 only",
        "2 and 3 only",
        "1, 2 and 3"
      ],
      correctAnswerIndex: 1,
      explanation: "Statement 2 is correct: By virtue of the 44th Constitutional Amendment Act, 1978, the right to protection in respect of conviction for offences (Article 20) and the right to life and personal liberty (Article 21) cannot be suspended under any circumstances."
    },
    {
      id: "pyq-2",
      type: "prelims",
      exam: "UPSC CSE",
      stage: "Prelims",
      year: 2024,
      subject: "Polity",
      question: "Which of the following are the constitutional functions of the Election Commission of India under Article 324?\n\n1. Superintendence, direction and control of the preparation of electoral rolls for elections to Parliament and State Legislatures.\n2. Conduct of elections to the offices of the President and Vice-President of India.\n3. Conduct of elections to Municipalities and Panchayats in the States.\n\nSelect the correct answer using the code given below:",
      options: [
        "1 and 2 only",
        "2 and 3 only",
        "1 and 3 only",
        "1, 2 and 3"
      ],
      correctAnswerIndex: 0,
      explanation: "Statements 1 and 2 are correct. Statement 3 is incorrect because elections to Panchayats and Municipalities are conducted by State Election Commissions."
    },
    {
      id: "pyq-3",
      type: "prelims",
      exam: "UPSC CSE",
      stage: "Prelims",
      year: 2024,
      subject: "Polity",
      question: "The concept of federalism in the Constitution of India is best described as which of the following?",
      options: [
        "An indestructible Union of destructible States with strong unitary bias.",
        "A classical confederation formed by an agreement among sovereign States.",
        "A dual polity where States have complete constitutional sovereignty to secede.",
        "A unitary system where States function merely as administrative delegates."
      ],
      correctAnswerIndex: 0,
      explanation: "Option A is correct: Dr. B.R. Ambedkar remarked that the Indian Federation is an indestructible Union of destructible units."
    },
    {
      id: "pyq-4",
      type: "mains",
      exam: "UPSC CSE",
      stage: "Mains",
      year: 2024,
      subject: "Polity",
      question: "Discuss the role of the Supreme Court of India in protecting the rights of citizens and deepening constitutional democracy. (15 Marks, 250 Words)",
      modelAnswer: {
        structure: [
          "Introduction: Define the Supreme Court as the 'guarantor and protector of fundamental rights' under Article 32.",
          "Role in Rights Protection: PIL revolution, expansion of Article 21 (Puttaswamy case).",
          "Deepening Constitutional Democracy: Striking down unconstitutional executive actions, electoral transparency.",
          "Conclusion: Preservation of separation of powers and basic structure doctrine."
        ]
      }
    }
  ],
  orders: [
    {
      id: "ORD-4587",
      userName: "Priya Singh",
      userEmail: "priya@gmail.com",
      resourceTitle: "Polity Notes (Handwritten)",
      resourceId: "note-1",
      amount: 299,
      status: "Completed",
      date: "25 Jun 2025",
      paymentMethod: "UPI (Google Pay)"
    },
    {
      id: "ORD-4586",
      userName: "Rahul Kumar",
      userEmail: "rahul.k@upsc.org",
      resourceTitle: "NCERT Class 11 – History (Link)",
      resourceId: "note-5",
      amount: 0,
      status: "Completed",
      date: "25 Jun 2025",
      paymentMethod: "Free Download"
    },
    {
      id: "ORD-4585",
      userName: "Simran Yadav",
      userEmail: "simran.y@gmail.com",
      resourceTitle: "Economy Notes (PDF)",
      resourceId: "note-4",
      amount: 199,
      status: "Processing",
      date: "24 Jun 2025",
      paymentMethod: "Credit Card"
    },
    {
      id: "ORD-4584",
      userName: "Aman Verma",
      userEmail: "aman.v@aspirant.org",
      resourceTitle: "Geography Notes (Typed)",
      resourceId: "note-3",
      amount: 149,
      status: "Completed",
      date: "24 Jun 2025",
      paymentMethod: "Net Banking (HDFC)"
    },
    {
      id: "ORD-4583",
      userName: "Neha Gupta",
      userEmail: "neha.g@gmail.com",
      resourceTitle: "Current Affairs (May 2025)",
      resourceId: "ca-1",
      amount: 99,
      status: "Completed",
      date: "23 Jun 2025",
      paymentMethod: "UPI (PhonePe)"
    }
  ],
  adminStats: {
    totalUsers: 12480,
    totalUsersChange: "+12%",
    totalNotesListed: 3842,
    totalNotesChange: "+18%",
    totalOrders: 1206,
    totalOrdersChange: "+22%",
    revenueThisMonth: 148320,
    revenueChange: "+28%",
    topSellingNotes: [
      { id: "note-1", title: "Polity Handwritten Notes", tag: "UPSC", rating: 4.8, reviews: 320, price: 299 },
      { id: "note-4", title: "Indian Economy – Complete Notes", tag: "UPSC", rating: 4.7, reviews: 210, price: 249 },
      { id: "note-5", title: "NCERT Class 11 – History", tag: "NCERT", rating: 4.6, reviews: 180, price: 0 },
      { id: "note-3", title: "Geography Notes", tag: "UPSC", rating: 4.5, reviews: 145, price: 199 },
      { id: "ca-1", title: "Current Affairs (May 2025)", tag: "UPSC", rating: 4.4, reviews: 120, price: 99 }
    ],
    platformHealth: {
      website: "Online",
      database: "Online",
      paymentGateway: "Online",
      fileStorage: "Online"
    },
    recentActivities: [
      { id: 1, type: "upload", title: "New note uploaded", desc: "Indian Economy – Complete Notes by Riya Sharma", time: "2 hours ago" },
      { id: 2, type: "user", title: "New user registered", desc: "Aman Verma (UPSC Aspirant)", time: "3 hours ago" },
      { id: 3, type: "order", title: "Order placed", desc: "#ORD-4587 – ₹299 by Priya Singh", time: "4 hours ago" },
      { id: 4, type: "seller", title: "New seller request", desc: "Rahul Mehta – Approved", time: "5 hours ago" },
      { id: 5, type: "resource", title: "NCERT resource updated", desc: "Class 10 – History (Link)", time: "6 hours ago" },
      { id: 6, type: "support", title: "Support ticket", desc: "User reported broken link", time: "7 hours ago" }
    ]
  },
  communityDiscussions: [
    {
      id: "post-1",
      author: "Pooja Deshmukh",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
      time: "2 hours ago",
      exam: "UPSC CSE",
      subject: "Polity",
      title: "How to approach Governor's discretionary powers under Art 163 vs 200?",
      body: "Recently there has been significant debate on the Governor withholding assent to bills passed by state legislatures.",
      upvotes: 42,
      repliesCount: 1,
      replies: [
        {
          id: "rep-1",
          author: "Ankit Kumar Yadav",
          authorRole: "Super Admin",
          time: "1 hour ago",
          body: "In Shamsher Singh (1974), the 7-judge bench established that the Governor must act on aid and advice except where expressly permitted by the Constitution."
        }
      ]
    }
  ]
};

function readDb() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading db:', err);
    return initialData;
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing db:', err);
  }
}

module.exports = {
  readDb,
  writeDb
};
