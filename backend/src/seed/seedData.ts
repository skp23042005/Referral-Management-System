import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { connectDB, closeDB } from '../config/db';
import { env } from '../config/env';
import { Admin } from '../models/Admin';
import { Job } from '../models/Job';
import { Candidate } from '../models/Candidate';
import { Referrer } from '../models/Referrer';
import { Referral } from '../models/Referral';
import { Settings } from '../models/Settings';

export const runSeed = async () => {
  try {
    console.log('🌱 Starting Database Seeding...');
    await connectDB();

    // Ensure uploads directory exists with a sample resume file
    const uploadsDir = path.resolve(__dirname, '../../uploads/resumes');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const sampleResumePath = path.join(uploadsDir, 'sample_candidate_resume.pdf');
    if (!fs.existsSync(sampleResumePath)) {
      fs.writeFileSync(sampleResumePath, 'Sample Candidate Resume Content - PDF format');
    }

    // 1. Clear non-admin collections for clean seed
    await Job.deleteMany({});
    await Candidate.deleteMany({});
    await Referrer.deleteMany({});
    await Referral.deleteMany({});
    await Settings.deleteMany({});
    console.log('🧹 Cleaned existing operational collections.');

    // 2. Ensure Admin user exists
    const adminEmail = env.DEFAULT_ADMIN_EMAIL.toLowerCase();
    let admin = await Admin.findOne({ email: adminEmail });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(env.DEFAULT_ADMIN_PASSWORD, salt);

      admin = await Admin.create({
        name: env.DEFAULT_ADMIN_NAME,
        email: adminEmail,
        passwordHash,
        role: 'SUPER_ADMIN',
        isActive: true
      });
      console.log(`✅ Seeded Super Admin: ${admin.email} (Password: ${env.DEFAULT_ADMIN_PASSWORD})`);
    } else {
      console.log(`✅ Verified Super Admin: ${admin.email}`);
    }

    // 3. Create Realistic Corporate Jobs
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const jobsData = [
      {
        title: 'Senior Java Full Stack Engineer',
        companyName: 'ReferralPro Core Systems',
        department: 'Engineering',
        domain: 'Software Development',
        description:
          'We are seeking an experienced Java Full Stack Developer to lead the design and microservices development of our high-volume transactional banking platform. You will build resilient backends with Spring/Java and responsive React frontends.',
        responsibilities: [
          'Architect and build low-latency RESTful and event-driven microservices in Java 21 & Spring Boot.',
          'Develop modular, accessible, and performant user interfaces with React, TypeScript, and Tailwind CSS.',
          'Optimize database queries and transactional boundaries in PostgreSQL and MongoDB.',
          'Collaborate with product and DevOps engineers to implement CI/CD deployment pipelines.'
        ],
        requirements: [
          '4+ years of professional full-stack development experience.',
          'Strong core Java proficiency, concurrency, JVM tuning, and Spring frameworks.',
          'Proven React.js experience with modern hooks and state management.',
          'Solid understanding of distributed systems, Kafka, and Docker.'
        ],
        skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Docker', 'REST API'],
        experienceMin: 4,
        experienceMax: 8,
        location: 'Remote',
        workMode: 'Remote',
        employmentType: 'Full Time',
        salaryMin: 1400000,
        salaryMax: 2200000,
        salaryCurrency: 'INR',
        referralCapacity: 15,
        currentReferralCount: 8,
        referralReward: 2500,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: thirtyDaysFromNow,
        status: 'OPEN',
        isFeatured: true,
        tags: ['Java', 'FullStack', 'HighReward', 'Remote']
      },
      {
        title: 'Lead Frontend Architect (React & Next)',
        companyName: 'ReferralPro Corporate',
        department: 'Product Development',
        domain: 'Software Development',
        description:
          'Lead our client-facing web architecture. You will be responsible for component design systems, performance optimization, Core Web Vitals, and standardizing frontend practices across 6 squads.',
        responsibilities: [
          'Design reusable component libraries and state architectures.',
          'Enforce strict accessibility (WCAG 2.1 AA) and web performance benchmarks.',
          'Mentor junior and mid-level engineers through code reviews and architecture design documents.'
        ],
        requirements: [
          '6+ years of expertise in JavaScript/TypeScript and React ecosystem.',
          'Demonstrated experience building scalable design systems in Tailwind CSS and modern CSS.',
          'Deep knowledge of web security, XSS prevention, and browser caching.'
        ],
        skills: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'GraphQL', 'Next.js', 'System Architecture'],
        experienceMin: 6,
        experienceMax: 10,
        location: 'Bengaluru / Hybrid',
        workMode: 'Hybrid',
        employmentType: 'Full Time',
        salaryMin: 2200000,
        salaryMax: 3500000,
        salaryCurrency: 'INR',
        referralCapacity: 10,
        currentReferralCount: 7,
        referralReward: 5000,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: thirtyDaysFromNow,
        status: 'OPEN',
        isFeatured: true,
        tags: ['React', 'Frontend', 'HighReward', 'Leadership']
      },
      {
        title: 'AI/ML Solutions Engineer (Python & PyTorch)',
        companyName: 'ReferralPro Labs',
        department: 'Data & AI',
        domain: 'Data Science',
        description:
          'Join our cutting-edge AI team deploying autonomous LLM evaluation pipelines, retrieval-augmented generation (RAG) architectures, and predictive analytics models into production.',
        responsibilities: [
          'Fine-tune open-source models (Llama, Mistral) and implement scalable vector embeddings.',
          'Build real-time inference microservices using FastAPI and Celery.',
          'Monitor model drift, safety evaluation, and latency bottlenecks.'
        ],
        requirements: [
          '3+ years in Machine Learning engineering or Data Science.',
          'Strong Python programming skills and familiarity with PyTorch, LangChain/LlamaIndex.',
          'Hands-on experience with vector databases (Pinecone, Qdrant, ChromaDB).'
        ],
        skills: ['Python', 'PyTorch', 'FastAPI', 'LLMs', 'Vector Databases', 'Docker', 'NLP'],
        experienceMin: 3,
        experienceMax: 6,
        location: 'Remote',
        workMode: 'Remote',
        employmentType: 'Full Time',
        salaryMin: 1800000,
        salaryMax: 2800000,
        salaryCurrency: 'INR',
        referralCapacity: 8,
        currentReferralCount: 6,
        referralReward: 4000,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: sevenDaysFromNow,
        status: 'OPEN',
        isFeatured: true,
        tags: ['AI', 'Python', 'MachineLearning', 'Remote']
      },
      {
        title: 'DevOps & Cloud Infrastructure Specialist',
        companyName: 'ReferralPro Infrastructure',
        department: 'Operations & SRE',
        domain: 'Engineering',
        description:
          'Own our cloud infrastructure automation, Kubernetes clusters, and security policies across AWS and Google Cloud Platform.',
        responsibilities: [
          'Maintain Terraform scripts and GitOps workflows (ArgoCD).',
          'Ensure 99.95% service availability with Prometheus, Grafana, and Datadog monitoring.',
          'Standardize container security, secrets management, and automated failovers.'
        ],
        requirements: [
          '3+ years in DevOps, SRE, or Cloud Infrastructure.',
          'Production Kubernetes cluster administration experience.',
          'Proficiency with Terraform, AWS/GCP, and CI/CD pipelines (GitHub Actions).'
        ],
        skills: ['Kubernetes', 'Terraform', 'AWS', 'Docker', 'CI/CD', 'Prometheus', 'Linux'],
        experienceMin: 3,
        experienceMax: 7,
        location: 'Remote',
        workMode: 'Remote',
        employmentType: 'Full Time',
        salaryMin: 1500000,
        salaryMax: 2400000,
        salaryCurrency: 'INR',
        referralCapacity: 12,
        currentReferralCount: 11,
        referralReward: 3000,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: thirtyDaysFromNow,
        status: 'OPEN',
        isFeatured: false,
        tags: ['DevOps', 'Cloud', 'Kubernetes', 'LimitedSlots']
      },
      {
        title: 'Principal Product Designer (UI/UX)',
        companyName: 'ReferralPro Corporate',
        department: 'Design',
        domain: 'Design',
        description:
          'Shape our corporate product experience. Transform complex workflow systems into effortless, aesthetically refined user interfaces.',
        responsibilities: [
          'Create high-fidelity wireframes, interactive prototypes, and motion specifications in Figma.',
          'Lead user research sessions, synthesize qualitative feedback, and conduct usability testing.',
          'Partner with engineering squads to guarantee pixel-perfect frontend delivery.'
        ],
        requirements: [
          '5+ years designing enterprise SaaS or consumer web applications.',
          'Compelling portfolio showing design thinking, typography, and atomic design systems.',
          'Proficiency with Figma, FigJam, and prototype testing tools.'
        ],
        skills: ['Figma', 'UI/UX Design', 'User Research', 'Design Systems', 'Prototyping', 'Accessibility'],
        experienceMin: 5,
        experienceMax: 9,
        location: 'Mumbai / Hybrid',
        workMode: 'Hybrid',
        employmentType: 'Full Time',
        salaryMin: 1600000,
        salaryMax: 2600000,
        salaryCurrency: 'INR',
        referralCapacity: 6,
        currentReferralCount: 6,
        referralReward: 3500,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: thirtyDaysFromNow,
        status: 'FULL',
        isFeatured: false,
        tags: ['Design', 'Figma', 'UI/UX', 'CapacityFull']
      },
      {
        title: 'Senior QA Automation Engineer (Playwright & Java)',
        companyName: 'ReferralPro Quality Assurance',
        department: 'Engineering',
        domain: 'Software Development',
        description:
          'Drive quality assurance automation across our web platforms and API microservices. Build robust regression suites that run seamlessly in CI/CD.',
        responsibilities: [
          'Develop end-to-end automated UI test suites using Playwright and TypeScript.',
          'Create automated API test suites using RestAssured or Newman/Postman.',
          'Perform load and stress testing using k6 or JMeter.'
        ],
        requirements: [
          '3+ years in software quality assurance automation.',
          'Hands-on experience with Playwright or Cypress.',
          'Strong API testing background and CI/CD integration.'
        ],
        skills: ['Playwright', 'TypeScript', 'Java', 'API Testing', 'k6', 'CI/CD'],
        experienceMin: 3,
        experienceMax: 6,
        location: 'Pune / On-site',
        workMode: 'On-site',
        employmentType: 'Full Time',
        salaryMin: 900000,
        salaryMax: 1500000,
        salaryCurrency: 'INR',
        referralCapacity: 15,
        currentReferralCount: 4,
        referralReward: 1500,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: thirtyDaysFromNow,
        status: 'OPEN',
        isFeatured: false,
        tags: ['QA', 'Automation', 'Testing']
      },
      {
        title: 'Corporate Financial Analyst',
        companyName: 'ReferralPro Financial Services',
        department: 'Finance & Strategy',
        domain: 'Finance',
        description:
          'Support corporate FP&A, quarterly earnings analysis, financial modeling, and departmental budget forecasting.',
        responsibilities: [
          'Build predictive financial models and scenario analysis for strategic investments.',
          'Prepare executive financial presentations and monthly KPI dashboards.',
          'Audit billing reconciliation and vendor cost efficiencies.'
        ],
        requirements: [
          '2+ years in financial analysis, corporate accounting, or investment analytics.',
          'Advanced Excel, financial modeling, and SQL data extraction skills.',
          'CA, CFA, or MBA in Finance preferred.'
        ],
        skills: ['Financial Modeling', 'Excel', 'FP&A', 'Budgeting', 'SQL', 'Corporate Finance'],
        experienceMin: 2,
        experienceMax: 5,
        location: 'Hyderabad / On-site',
        workMode: 'On-site',
        employmentType: 'Full Time',
        salaryMin: 1000000,
        salaryMax: 1700000,
        salaryCurrency: 'INR',
        referralCapacity: 5,
        currentReferralCount: 2,
        referralReward: 1000,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: thirtyDaysFromNow,
        status: 'OPEN',
        isFeatured: false,
        tags: ['Finance', 'Corporate', 'Analysis']
      },
      {
        title: 'Technical Talent Acquisition Lead',
        companyName: 'ReferralPro Human Resources',
        department: 'People & Culture',
        domain: 'HR',
        description:
          'Lead technical recruitment across engineering and product squads. Champion referral programs, candidate experience, and proactive hiring.',
        responsibilities: [
          'Manage end-to-end recruitment lifecycle for senior engineering roles.',
          'Partner with engineering VPs and Directors to forecast quarterly headcount requirements.',
          'Drive diversity initiatives and employer branding campaigns.'
        ],
        requirements: [
          '3+ years of technical recruiting experience in high-growth tech firms.',
          'Exceptional candidate relationship management and negotiation skills.',
          'Familiarity with modern ATS platforms (Greenhouse, Lever).'
        ],
        skills: ['Technical Recruiting', 'Talent Sourcing', 'ATS Management', 'Interviewing', 'Employer Branding'],
        experienceMin: 3,
        experienceMax: 7,
        location: 'Bengaluru / Hybrid',
        workMode: 'Hybrid',
        employmentType: 'Full Time',
        salaryMin: 1100000,
        salaryMax: 1800000,
        salaryCurrency: 'INR',
        referralCapacity: 8,
        currentReferralCount: 3,
        referralReward: 1200,
        rewardType: 'Fixed',
        rewardCurrency: 'INR',
        deadline: thirtyDaysFromNow,
        status: 'OPEN',
        isFeatured: false,
        tags: ['HR', 'Recruitment', 'Talent']
      }
    ];

    const createdJobs = await Job.create(jobsData);
    console.log(`✅ Seeded ${createdJobs.length} realistic corporate job openings.`);

    // 4. Create Demo Referrers & Candidates with Referrals
    const javaJob = createdJobs[0];
    const reactJob = createdJobs[1];
    const aiJob = createdJobs[2];
    const devOpsJob = createdJobs[3];

    // Seed Referrers
    const referrer1 = await Referrer.create({
      name: 'Vikram Mehta',
      email: 'vikram.mehta@example.com',
      phone: '+91 98765 43210',
      relationship: 'Former Colleague',
      message: 'Rahul is one of the sharpest backend engineers I worked with at FinTech Solutions.'
    });

    const referrer2 = await Referrer.create({
      name: 'Ananya Sharma',
      email: 'ananya.sharma@example.com',
      phone: '+91 91234 56789',
      relationship: 'Colleague',
      message: 'Priya has exceptional React architecture skills and would excel in this role.'
    });

    const referrer3 = await Referrer.create({
      name: 'Karthik Rao',
      email: 'karthik.rao@example.com',
      phone: '+91 99887 76655',
      relationship: 'Classmate',
      message: 'Siddharth has published papers on Transformer architectures and has deep PyTorch expertise.'
    });

    // Seed Candidates
    const candidate1 = await Candidate.create({
      name: 'Rahul Kumar',
      email: 'rahul.kumar@example.com',
      phone: '+91 98111 22334',
      location: 'Pune, Maharashtra',
      qualification: 'B.Tech in Computer Science',
      college: 'National Institute of Technology',
      experience: 5,
      currentJobTitle: 'Senior Software Engineer',
      skills: ['Java', 'Spring Boot', 'Kafka', 'Microservices', 'PostgreSQL'],
      linkedinUrl: 'https://linkedin.com/in/rahul-kumar-demo',
      githubUrl: 'https://github.com/rahul-demo',
      resumeUrl: '/uploads/resumes/sample_candidate_resume.pdf',
      resumeOriginalName: 'Rahul_Kumar_Java_Resume.pdf'
    });

    const candidate2 = await Candidate.create({
      name: 'Priya Sundaram',
      email: 'priya.sundaram@example.com',
      phone: '+91 98222 33445',
      location: 'Bengaluru, Karnataka',
      qualification: 'B.E. in Information Technology',
      college: 'Anna University',
      experience: 7,
      currentJobTitle: 'Staff Frontend Engineer',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Redux Toolkit', 'Design Systems'],
      linkedinUrl: 'https://linkedin.com/in/priya-sundaram-demo',
      githubUrl: 'https://github.com/priya-demo',
      portfolioUrl: 'https://priyadesign.dev',
      resumeUrl: '/uploads/resumes/sample_candidate_resume.pdf',
      resumeOriginalName: 'Priya_Sundaram_Frontend_Resume.pdf'
    });

    const candidate3 = await Candidate.create({
      name: 'Siddharth Patel',
      email: 'siddharth.patel@example.com',
      phone: '+91 98333 44556',
      location: 'Ahmedabad, Gujarat',
      qualification: 'M.Tech in Artificial Intelligence',
      college: 'IIT Bombay',
      experience: 4,
      currentJobTitle: 'Machine Learning Engineer',
      skills: ['Python', 'PyTorch', 'HuggingFace', 'FastAPI', 'LangChain'],
      linkedinUrl: 'https://linkedin.com/in/siddharth-patel-demo',
      githubUrl: 'https://github.com/siddharth-demo',
      resumeUrl: '/uploads/resumes/sample_candidate_resume.pdf',
      resumeOriginalName: 'Siddharth_Patel_AI_Resume.pdf'
    });

    const candidate4 = await Candidate.create({
      name: 'Amitabh Sen',
      email: 'amitabh.sen@example.com',
      phone: '+91 98444 55667',
      location: 'Noida, UP',
      qualification: 'B.Tech in Computer Engineering',
      college: 'Delhi Technological University',
      experience: 4,
      currentJobTitle: 'DevOps Engineer',
      skills: ['Kubernetes', 'Docker', 'AWS', 'Terraform', 'ArgoCD'],
      resumeUrl: '/uploads/resumes/sample_candidate_resume.pdf',
      resumeOriginalName: 'Amitabh_Sen_DevOps_Resume.pdf'
    });

    // Seed Referrals with realistic status timelines
    const currentYear = new Date().getFullYear();

    const referral1 = await Referral.create({
      referralId: `REF-${currentYear}-100101`,
      referrerId: referrer1._id,
      candidateId: candidate1._id,
      jobId: javaJob._id,
      candidateEmail: candidate1.email,
      candidatePhone: candidate1.phone,
      status: 'SHORTLISTED',
      statusHistory: [
        {
          status: 'SUBMITTED',
          changedBy: referrer1.name,
          note: 'Referral submitted via web portal.',
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'UNDER_REVIEW',
          changedBy: 'Admin',
          note: 'Resume matches core Java & microservices requirements.',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'SHORTLISTED',
          changedBy: 'Admin',
          note: 'Scheduled for technical screen.',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        }
      ],
      notes: 'Strong candidate with great microservices background.',
      submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    });

    const referral2 = await Referral.create({
      referralId: `REF-${currentYear}-100102`,
      referrerId: referrer2._id,
      candidateId: candidate2._id,
      jobId: reactJob._id,
      candidateEmail: candidate2.email,
      candidatePhone: candidate2.phone,
      status: 'INTERVIEW',
      statusHistory: [
        {
          status: 'SUBMITTED',
          changedBy: referrer2.name,
          note: 'Referral submitted via web portal.',
          timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'UNDER_REVIEW',
          changedBy: 'Admin',
          note: 'Reviewed portfolio and design systems.',
          timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'SHORTLISTED',
          changedBy: 'Admin',
          note: 'Shortlisted for architectural round.',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'INTERVIEW',
          changedBy: 'Admin',
          note: 'Architecture discussion scheduled with VP of Engineering.',
          timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000)
        }
      ],
      notes: 'Excellent design system portfolio.',
      submittedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000)
    });

    const referral3 = await Referral.create({
      referralId: `REF-${currentYear}-100103`,
      referrerId: referrer3._id,
      candidateId: candidate3._id,
      jobId: aiJob._id,
      candidateEmail: candidate3.email,
      candidatePhone: candidate3.phone,
      status: 'SUBMITTED',
      statusHistory: [
        {
          status: 'SUBMITTED',
          changedBy: referrer3.name,
          note: 'Referral submitted via web portal.',
          timestamp: new Date()
        }
      ],
      submittedAt: new Date()
    });

    const referral4 = await Referral.create({
      referralId: `REF-${currentYear}-100104`,
      referrerId: referrer1._id,
      candidateId: candidate4._id,
      jobId: devOpsJob._id,
      candidateEmail: candidate4.email,
      candidatePhone: candidate4.phone,
      status: 'SELECTED',
      statusHistory: [
        {
          status: 'SUBMITTED',
          changedBy: referrer1.name,
          note: 'Referral submitted.',
          timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'SHORTLISTED',
          changedBy: 'Admin',
          note: 'Cleared technical screens.',
          timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'INTERVIEW',
          changedBy: 'Admin',
          note: 'Cleared leadership round.',
          timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
        },
        {
          status: 'SELECTED',
          changedBy: 'Admin',
          note: 'Offer accepted! Joining next month.',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        }
      ],
      submittedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    });

    console.log(`✅ Seeded ${[referral1, referral2, referral3, referral4].length} demo referrals across multiple statuses.`);

    // 5. Seed Corporate Settings & FAQs
    await Settings.create({
      organizationName: 'ReferralPro Corporate Careers',
      logoUrl: '',
      supportEmail: env.DEFAULT_ADMIN_EMAIL,
      supportPhone: '+1 (800) 555-0199',
      address: '100 Innovation Boulevard, Tech Park, Suite 400, San Francisco, CA',
      websiteUrl: 'https://referralpro.com',
      socialLinks: {
        linkedin: 'https://linkedin.com/company/referralpro',
        twitter: 'https://twitter.com/referralpro',
        github: 'https://github.com/referralpro',
        facebook: 'https://facebook.com/referralpro'
      },
      aboutText:
        'ReferralPro is an enterprise-grade talent referral platform. We empower professional networks to connect outstanding engineers, designers, and managers with mission-driven corporate opportunities.',
      footerText: '© 2026 ReferralPro Inc. Enterprise Talent Acquisition & Referral Infrastructure.',
      faqs: [
        {
          question: 'Do I need an account to refer someone?',
          answer:
            'No! Our referral submission system is completely frictionless. You can view open positions, check live referral slot availability, and submit candidate nominations without creating an account or logging in.',
          category: 'Referral Process',
          order: 1
        },
        {
          question: 'How do I track my candidate’s referral progress?',
          answer:
            'Upon submission, you receive a unique Referral ID (e.g., REF-2026-100101). Simply navigate to the "Track Referral" page and enter your Referral ID along with your registered phone number or email to view the live status timeline.',
          category: 'Tracking',
          order: 2
        },
        {
          question: 'What is the Live Referral Capacity system?',
          answer:
            'Each job opening has a strict maximum referral capacity set by hiring managers to guarantee every referred candidate receives a timely and thorough evaluation. When capacity is reached, the position automatically closes for new referrals.',
          category: 'Capacity',
          order: 3
        },
        {
          question: 'Can the same candidate be referred multiple times for the same job?',
          answer:
            'No. Our system enforces duplicate referral prevention. If a candidate email or phone number has already been nominated for a specific position, subsequent submissions are automatically prevented.',
          category: 'Rules',
          order: 4
        },
        {
          question: 'When is the Referral Reward paid?',
          answer:
            'Referral rewards are disbursed to the referrer once the referred candidate is successfully selected, accepts the corporate offer, and completes their initial 90-day onboarding period.',
          category: 'Rewards',
          order: 5
        },
        {
          question: 'What resume formats are accepted?',
          answer:
            'We accept PDF, DOC, and DOCX resume documents up to 5MB in size. Resumes are stored securely and only accessible to authorized talent acquisition managers.',
          category: 'Submission',
          order: 6
        }
      ]
    });
    console.log('✅ Seeded Corporate Settings and FAQs.');

    console.log('🎉 Database seeding completed successfully!');
  } catch (err) {
    console.error('❌ Seeding error:', err);
    throw err;
  }
};

if (require.main === module) {
  runSeed().then(async () => {
    await closeDB();
    process.exit(0);
  });
}
