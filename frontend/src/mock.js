// Mock data for Smart Anonymous Feedback Portal

export const sectors = [
  {
    id: 'education',
    name: 'Education',
    icon: 'GraduationCap',
    description: 'Collect student and teacher feedback',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'product',
    name: 'Product',
    icon: 'Package',
    description: 'Gather customer product reviews',
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: 'corporate',
    name: 'Corporate',
    icon: 'Building2',
    description: 'Employee satisfaction surveys',
    color: 'from-amber-500 to-yellow-500'
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    icon: 'Heart',
    description: 'Patient care feedback',
    color: 'from-teal-500 to-cyan-500'
  }
];

export const mockForms = [
  {
    id: 'form-1',
    title: 'DSA Course Feedback - Comprehensive',
    sector: 'education',
    createdAt: '2025-01-15',
    responses: 42,
    shareLink: 'https://feedback.portal/f/edu-ds-2025',
    sections: [
      {
        id: 'section-1',
        title: 'Course Content Feedback',
        questions: [
          { id: 'q1', type: 'rating', text: 'Clarity of explanation of DSA concepts', required: true },
          { id: 'q2', type: 'rating', text: 'Quality of teaching materials & examples', required: true },
          { id: 'q3', type: 'rating', text: 'Depth of topics covered (Arrays, Linked Lists, Trees, Graphs, DP, etc.)', required: true },
          { id: 'q4', type: 'rating', text: 'Balance between theory and problem-solving', required: true },
          { id: 'q5', type: 'rating', text: 'Relevance of assignments and lab exercises', required: true },
          { id: 'q6', type: 'text', text: 'Which DSA topics did you find most difficult and why?', required: false }
        ]
      },
      {
        id: 'section-2',
        title: 'Teaching & Instruction',
        questions: [
          { id: 'q7', type: 'rating', text: 'Instructor\'s communication skills', required: true },
          { id: 'q8', type: 'mcq', text: 'Pace of the course', options: ['Too fast', 'Perfect', 'Too slow'], required: true },
          { id: 'q9', type: 'rating', text: 'Ability to clarify doubts', required: true },
          { id: 'q10', type: 'rating', text: 'Effectiveness of live problem-solving sessions', required: true },
          { id: 'q11', type: 'text', text: 'What teaching improvements would you recommend?', required: false }
        ]
      },
      {
        id: 'section-3',
        title: 'Practice & Problem-Solving',
        questions: [
          { id: 'q12', type: 'rating', text: 'Availability of practice problems and contests', required: true },
          { id: 'q13', type: 'rating', text: 'Difficulty level of assignments', required: true },
          { id: 'q14', type: 'rating', text: 'Usefulness of coding exercises', required: true },
          { id: 'q15', type: 'rating', text: 'Improvement in problem-solving skills', required: true }
        ]
      },
      {
        id: 'section-4',
        title: 'Tools & Resources',
        questions: [
          { id: 'q16', type: 'rating', text: 'Usefulness of coding platforms (LeetCode, CodeStudio, HackerRank)', required: true },
          { id: 'q17', type: 'rating', text: 'Quality of lecture slides / notes', required: true },
          { id: 'q18', type: 'rating', text: 'Lab environment & support', required: true }
        ]
      },
      {
        id: 'section-5',
        title: 'Overall Experience',
        questions: [
          { id: 'q19', type: 'rating', text: 'Overall rating of the DSA course', required: true },
          { id: 'q20', type: 'mcq', text: 'Would you recommend this course to juniors?', options: ['Yes', 'No', 'Maybe'], required: true },
          { id: 'q21', type: 'text', text: 'What is one thing that made the course valuable for you?', required: false },
          { id: 'q22', type: 'text', text: 'Any other suggestions or feedback?', required: false }
        ]
      }
    ]
  },
  {
    id: 'form-2',
    title: 'Product Quality & Customer Experience Survey',
    sector: 'product',
    createdAt: '2025-01-10',
    responses: 128,
    shareLink: 'https://feedback.portal/f/prod-quality',
    sections: [
      {
        id: 'section-1',
        title: 'Product Quality',
        questions: [
          { id: 'q1', type: 'rating', text: 'Overall product quality', required: true },
          { id: 'q2', type: 'rating', text: 'Durability and build quality', required: true },
          { id: 'q3', type: 'rating', text: 'Product meets description/expectations', required: true },
          { id: 'q4', type: 'text', text: 'What did you like most about the product?', required: false }
        ]
      },
      {
        id: 'section-2',
        title: 'Packaging & Delivery',
        questions: [
          { id: 'q5', type: 'rating', text: 'Packaging quality and protection', required: true },
          { id: 'q6', type: 'rating', text: 'Delivery speed', required: true },
          { id: 'q7', type: 'mcq', text: 'Product condition on arrival', options: ['Perfect', 'Minor damage', 'Major damage'], required: true }
        ]
      },
      {
        id: 'section-3',
        title: 'Value & Pricing',
        questions: [
          { id: 'q8', type: 'rating', text: 'Value for money', required: true },
          { id: 'q9', type: 'mcq', text: 'Compared to similar products, this is:', options: ['Better', 'Same', 'Worse'], required: true }
        ]
      },
      {
        id: 'section-4',
        title: 'Customer Experience',
        questions: [
          { id: 'q10', type: 'rating', text: 'Overall satisfaction', required: true },
          { id: 'q11', type: 'mcq', text: 'Would you purchase again?', options: ['Yes', 'No', 'Maybe'], required: true },
          { id: 'q12', type: 'text', text: 'What improvements would you suggest?', required: false }
        ]
      }
    ]
  }
];

export const mockResponses = [
  {
    formId: 'form-1',
    responses: [
      { 
        q1: 5, q2: 4, q3: 4, q4: 5, q5: 4, 
        q6: 'Dynamic Programming and Graph algorithms were challenging but the examples helped',
        q7: 5, q8: 'Perfect', q9: 4, q10: 5,
        q11: 'More live coding sessions would be beneficial',
        q12: 5, q13: 4, q14: 5, q15: 4,
        q16: 5, q17: 4, q18: 4,
        q19: 5, q20: 'Yes',
        q21: 'The structured approach to solving problems',
        q22: 'Overall excellent course!',
        sentiment: 'positive', 
        timestamp: '2025-01-16 10:30' 
      },
      { 
        q1: 4, q2: 4, q3: 3, q4: 4, q5: 3,
        q6: 'Trees and recursion needed more examples',
        q7: 4, q8: 'Too fast', q9: 3, q10: 4,
        q11: 'Slow down the pace a bit',
        q12: 4, q13: 3, q14: 4, q15: 3,
        q16: 4, q17: 3, q18: 3,
        q19: 4, q20: 'Yes',
        q21: 'Good problem-solving techniques',
        q22: 'Great content but fast-paced',
        sentiment: 'positive', 
        timestamp: '2025-01-16 11:15' 
      },
      { 
        q1: 3, q2: 2, q3: 3, q4: 2, q5: 3,
        q6: 'Most topics felt rushed, especially graphs and DP',
        q7: 3, q8: 'Too fast', q9: 2, q10: 3,
        q11: 'Need better structure and more time for difficult topics',
        q12: 3, q13: 4, q14: 3, q15: 3,
        q16: 3, q17: 2, q18: 3,
        q19: 3, q20: 'Maybe',
        q21: 'Learned the basics but struggled with advanced topics',
        q22: 'Course needs better pacing',
        sentiment: 'neutral', 
        timestamp: '2025-01-16 14:20' 
      }
    ]
  }
];

export const mockInsights = {
  'form-1': {
    sentimentDistribution: {
      positive: 65,
      neutral: 20,
      negative: 15
    },
    topIssues: [
      'Need more practical examples',
      'Fast-paced delivery',
      'Better structure required'
    ],
    improvements: [
      'Increase hands-on exercises by 40%',
      'Add supplementary video tutorials',
      'Implement weekly Q&A sessions',
      'Provide downloadable code examples'
    ],
    wordCloud: [
      { text: 'practical', value: 25 },
      { text: 'examples', value: 22 },
      { text: 'content', value: 20 },
      { text: 'quality', value: 18 },
      { text: 'teaching', value: 15 },
      { text: 'fast', value: 12 },
      { text: 'structure', value: 10 },
      { text: 'hands-on', value: 10 }
    ],
    averageRatings: {
      'Course content quality': 3.8,
      'Clarity of explanations': 3.6
    }
  }
};

export const botConversation = [
  { role: 'bot', message: 'Hello! I\'ll help you create a customized feedback form. Which sector is this form for?' },
  { role: 'user', message: 'Education' },
  { role: 'bot', message: 'Great! What is the main purpose of this feedback form?' },
  { role: 'user', message: 'Course feedback for Data Structures' },
  { role: 'bot', message: 'Perfect! What type of questions would you like to include?', options: ['Rating scales', 'Text responses', 'Multiple choice', 'All of the above'] },
];

export const mockUser = {
  name: 'Maahi Khedkar',
  email: 'maahi@example.com',
  department: 'B.Tech CSE'
};

// Detailed sector-specific form templates
export const sectorTemplates = {
  education: {
    sections: [
      {
        title: 'Course Content Feedback',
        questions: [
          { type: 'rating', text: 'Clarity of concept explanations' },
          { type: 'rating', text: 'Quality of teaching materials & examples' },
          { type: 'rating', text: 'Depth of topics covered' },
          { type: 'rating', text: 'Balance between theory and practical work' },
          { type: 'rating', text: 'Relevance of assignments and exercises' },
          { type: 'text', text: 'Which topics did you find most difficult and why?' }
        ]
      },
      {
        title: 'Teaching & Instruction',
        questions: [
          { type: 'rating', text: 'Instructor\'s communication skills' },
          { type: 'mcq', text: 'Pace of the course', options: ['Too fast', 'Perfect', 'Too slow'] },
          { type: 'rating', text: 'Ability to clarify doubts' },
          { type: 'rating', text: 'Effectiveness of teaching sessions' },
          { type: 'text', text: 'What teaching improvements would you recommend?' }
        ]
      },
      {
        title: 'Practice & Learning',
        questions: [
          { type: 'rating', text: 'Availability of practice problems' },
          { type: 'rating', text: 'Difficulty level of assignments' },
          { type: 'rating', text: 'Usefulness of exercises' },
          { type: 'rating', text: 'Improvement in your skills' }
        ]
      },
      {
        title: 'Resources & Support',
        questions: [
          { type: 'rating', text: 'Quality of learning materials' },
          { type: 'rating', text: 'Usefulness of online platforms/tools' },
          { type: 'rating', text: 'Support and lab environment' }
        ]
      },
      {
        title: 'Overall Experience',
        questions: [
          { type: 'rating', text: 'Overall course rating' },
          { type: 'mcq', text: 'Would you recommend this course?', options: ['Yes', 'No', 'Maybe'] },
          { type: 'text', text: 'What made the course most valuable for you?' },
          { type: 'text', text: 'Any other suggestions or feedback?' }
        ]
      }
    ]
  },
  product: {
    sections: [
      {
        title: 'Product Quality',
        questions: [
          { type: 'rating', text: 'Overall product quality' },
          { type: 'rating', text: 'Durability and build quality' },
          { type: 'rating', text: 'Product meets expectations' },
          { type: 'rating', text: 'Features and functionality' },
          { type: 'text', text: 'What did you like most about the product?' }
        ]
      },
      {
        title: 'Packaging & Delivery',
        questions: [
          { type: 'rating', text: 'Packaging quality and protection' },
          { type: 'rating', text: 'Delivery speed' },
          { type: 'mcq', text: 'Product condition on arrival', options: ['Perfect', 'Minor damage', 'Major damage'] },
          { type: 'text', text: 'Any issues with packaging or delivery?' }
        ]
      },
      {
        title: 'Value & Pricing',
        questions: [
          { type: 'rating', text: 'Value for money' },
          { type: 'mcq', text: 'Price compared to similar products', options: ['Too high', 'Fair', 'Good deal'] },
          { type: 'rating', text: 'Would you buy at this price again?' }
        ]
      },
      {
        title: 'User Experience',
        questions: [
          { type: 'rating', text: 'Ease of use' },
          { type: 'rating', text: 'Product documentation/instructions' },
          { type: 'rating', text: 'Customer support experience' }
        ]
      },
      {
        title: 'Overall Satisfaction',
        questions: [
          { type: 'rating', text: 'Overall satisfaction' },
          { type: 'mcq', text: 'Would you purchase again?', options: ['Yes', 'No', 'Maybe'] },
          { type: 'mcq', text: 'Would you recommend to others?', options: ['Yes', 'No', 'Maybe'] },
          { type: 'text', text: 'What improvements would you suggest?' }
        ]
      }
    ]
  },
  corporate: {
    sections: [
      {
        title: 'Work Environment',
        questions: [
          { type: 'rating', text: 'Overall work environment satisfaction' },
          { type: 'rating', text: 'Work-life balance' },
          { type: 'rating', text: 'Office facilities and amenities' },
          { type: 'rating', text: 'Team collaboration and culture' },
          { type: 'text', text: 'What do you like most about the work environment?' }
        ]
      },
      {
        title: 'Management & Leadership',
        questions: [
          { type: 'rating', text: 'Management effectiveness' },
          { type: 'rating', text: 'Communication from leadership' },
          { type: 'rating', text: 'Support from your manager' },
          { type: 'rating', text: 'Recognition and appreciation' },
          { type: 'text', text: 'How can management improve?' }
        ]
      },
      {
        title: 'Career Development',
        questions: [
          { type: 'rating', text: 'Career growth opportunities' },
          { type: 'rating', text: 'Training and development programs' },
          { type: 'rating', text: 'Skill development support' },
          { type: 'mcq', text: 'Do you see long-term career prospects here?', options: ['Yes', 'No', 'Uncertain'] }
        ]
      },
      {
        title: 'Compensation & Benefits',
        questions: [
          { type: 'rating', text: 'Salary satisfaction' },
          { type: 'rating', text: 'Benefits package' },
          { type: 'rating', text: 'Performance incentives' }
        ]
      },
      {
        title: 'Overall Satisfaction',
        questions: [
          { type: 'rating', text: 'Overall job satisfaction' },
          { type: 'mcq', text: 'Would you recommend this company to others?', options: ['Yes', 'No', 'Maybe'] },
          { type: 'text', text: 'What would make this a better workplace?' },
          { type: 'text', text: 'Any other feedback or suggestions?' }
        ]
      }
    ]
  },
  healthcare: {
    sections: [
      {
        title: 'Quality of Care',
        questions: [
          { type: 'rating', text: 'Overall quality of care received' },
          { type: 'rating', text: 'Doctor/healthcare provider attentiveness' },
          { type: 'rating', text: 'Thoroughness of examination' },
          { type: 'rating', text: 'Treatment effectiveness' },
          { type: 'text', text: 'What aspect of care impressed you most?' }
        ]
      },
      {
        title: 'Facility & Environment',
        questions: [
          { type: 'rating', text: 'Cleanliness of facility' },
          { type: 'rating', text: 'Comfort of waiting areas' },
          { type: 'rating', text: 'Privacy during consultation' },
          { type: 'rating', text: 'Medical equipment and technology' }
        ]
      },
      {
        title: 'Staff & Service',
        questions: [
          { type: 'rating', text: 'Staff professionalism' },
          { type: 'rating', text: 'Staff courtesy and friendliness' },
          { type: 'rating', text: 'Communication clarity' },
          { type: 'rating', text: 'Response time to concerns' }
        ]
      },
      {
        title: 'Appointment & Wait Time',
        questions: [
          { type: 'rating', text: 'Ease of scheduling appointment' },
          { type: 'rating', text: 'Wait time satisfaction' },
          { type: 'mcq', text: 'Appointment started on time?', options: ['Yes', 'Slight delay', 'Major delay'] }
        ]
      },
      {
        title: 'Overall Experience',
        questions: [
          { type: 'rating', text: 'Overall patient experience' },
          { type: 'mcq', text: 'Would you return for future care?', options: ['Yes', 'No', 'Maybe'] },
          { type: 'mcq', text: 'Would you recommend to others?', options: ['Yes', 'No', 'Maybe'] },
          { type: 'text', text: 'How can we improve your healthcare experience?' }
        ]
      }
    ]
  }
};