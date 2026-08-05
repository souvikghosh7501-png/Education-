import { Student, AdminUser, Folder, Video, PdfNote, Announcement, SystemSettings, UnauthorizedAccessLog, AuditLog } from '../types';

export const initialStudents: Student[] = [
  {
    id: 'st-001',
    name: 'Souren Chakraborty (সৌরেণ)',
    mobile: '9876543210',
    email: 'souren@example.com',
    class: 'Class 12',
    stream: 'Science',
    isEmailVerified: true,
    permissionType: 'Unlimited',
    permissionStart: '2026-01-01',
    permissionExpiry: '2027-12-31',
    isBlocked: false,
    registrationDate: '2026-01-15',
    lastLogin: '2026-08-01 14:30',
    deviceLimit: 2,
    activeDevices: [
      {
        id: 'dev-101',
        deviceName: 'Chrome on Windows 11',
        browser: 'Chrome 127',
        os: 'Windows 11',
        ip: '103.24.12.88',
        loginTime: '2026-08-01 14:30',
        lastActive: 'Just now',
        isCurrent: true,
      }
    ]
  },
  {
    id: 'st-002',
    name: 'Rahul Das (রাহুল)',
    mobile: '9830012345',
    email: 'rahul.das@example.com',
    class: 'Class 12',
    stream: 'Arts',
    isEmailVerified: true,
    permissionType: '1 Year',
    permissionStart: '2026-02-01',
    permissionExpiry: '2027-02-01',
    isBlocked: false,
    registrationDate: '2026-02-01',
    lastLogin: '2026-07-30 18:20',
    deviceLimit: 1,
    activeDevices: []
  },
  {
    id: 'st-003',
    name: 'Amit Kumar Roy (অমিত)',
    mobile: '9748112233',
    email: 'amit.roy@example.com',
    class: 'Class 11',
    stream: 'Science',
    isEmailVerified: true,
    permissionType: '1 Day',
    permissionStart: '2026-07-31',
    permissionExpiry: '2026-08-01',
    isBlocked: false,
    registrationDate: '2026-03-10',
    lastLogin: '2026-07-31 09:15',
    deviceLimit: 1,
    activeDevices: []
  },
  {
    id: 'st-004',
    name: 'Priyanka Sen (প্রিয়াঙ্কা)',
    mobile: '9123456789',
    email: 'priyanka@example.com',
    class: 'Class 12',
    stream: 'Arts',
    isEmailVerified: true,
    permissionType: 'Unlimited',
    permissionStart: '2026-01-01',
    permissionExpiry: '2028-01-01',
    isBlocked: false,
    registrationDate: '2026-01-10',
    lastLogin: '2026-08-01 11:00',
    deviceLimit: 2,
    activeDevices: []
  },
  {
    id: 'st-005',
    name: 'Subham Banerjee (শুভম)',
    mobile: '9900112233',
    email: 'subham@example.com',
    class: 'Class 11',
    stream: 'Arts',
    isEmailVerified: false,
    permissionType: '2 Days',
    permissionStart: '2026-07-25',
    permissionExpiry: '2026-07-27',
    isBlocked: true,
    registrationDate: '2026-07-25',
    lastLogin: '2026-07-25 16:00',
    deviceLimit: 1,
    activeDevices: []
  }
];

export const initialAdmins: AdminUser[] = [
  {
    id: 'adm-01',
    operatorId: 'admin',
    name: 'System Admin (অ্যাডমিন)',
    email: 'admin@vidyaportal.in',
    role: 'admin'
  },
  {
    id: 'adm-02',
    operatorId: 'teacher',
    name: 'Senior Teacher Sir (শিক্ষক)',
    email: 'teacher@vidyaportal.in',
    role: 'teacher'
  },
  {
    id: 'adm-03',
    operatorId: 'op101',
    name: 'Portal Operator 1',
    email: 'op101@vidyaportal.in',
    role: 'operator'
  }
];

export const initialFolders: Folder[] = [
  {
    id: 'fld-12-ca',
    name: 'Computer Application',
    class: 'Class 12',
    stream: 'Science',
    subject: 'Computer Application (কম্পিউটার অ্যাপ্লিকেশন)',
    iconName: 'Laptop',
    videoCount: 3
  },
  {
    id: 'fld-12-nut',
    name: 'Nutrition',
    class: 'Class 12',
    stream: 'Science',
    subject: 'Nutrition (পুষ্টিবিজ্ঞান)',
    iconName: 'Apple',
    videoCount: 2
  },
  {
    id: 'fld-12-eng',
    name: 'English',
    class: 'Class 12',
    stream: 'Arts',
    subject: 'English Literature & Grammar (ইংরেজি)',
    iconName: 'BookOpen',
    videoCount: 2
  },
  {
    id: 'fld-11-phy',
    name: 'Physics',
    class: 'Class 11',
    stream: 'Science',
    subject: 'Physics (পদার্থবিজ্ঞান)',
    iconName: 'Zap',
    videoCount: 2
  },
  {
    id: 'fld-11-math',
    name: 'Mathematics',
    class: 'Class 11',
    stream: 'Science',
    subject: 'Mathematics (গণিত)',
    iconName: 'Calculator',
    videoCount: 2
  }
];

export const initialVideos: Video[] = [
  {
    id: 'vid-101',
    title: 'Class 12 Computer Application: Logic Gates & Combinational Circuits',
    description: 'এইচএস কম্পিউটার অ্যাপ্লিকেশন এর লজিক গেট (AND, OR, NOT, NAND, NOR, XOR, XNOR) এবং হাফ অ্যাডায়ার/ফুল অ্যাডায়ার সার্কিট বিস্তারিত আলোচনা।',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    class: 'Class 12',
    stream: 'Science',
    folderId: 'fld-12-ca',
    duration: '24:15',
    createdBy: 'Senior Teacher Sir',
    createdAt: '2026-07-20',
    allowedStudentIds: 'all', // Permitted for all Class 12 Science students
    viewsCount: 142
  },
  {
    id: 'vid-102',
    title: 'Class 12 Computer Application: HTML Forms & Web Page Design Masterclass',
    description: 'HTML ট্যাগ ব্যবহার করে সুন্দর ওয়েব পেজ তৈরি, ফর্ম ফিল্ড, রেডিও বাটন, ড্রপডাউন এবং CSS ইনপুট ডিজাইনিং।',
    thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=800&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    class: 'Class 12',
    stream: 'Science',
    folderId: 'fld-12-ca',
    duration: '31:40',
    createdBy: 'Senior Teacher Sir',
    createdAt: '2026-07-22',
    allowedStudentIds: ['st-001', 'st-004'], // Restricted access! Only Souren (st-001) and Priyanka (st-004) can play! Rahul (st-002) will see Lock message!
    viewsCount: 88
  },
  {
    id: 'vid-103',
    title: 'Class 12 Nutrition: Carbohydrates Metabolism & Digestion Cycle',
    description: 'কার্বোহাইড্রেট পরিপাক এবং শোষণ প্রক্রিয়া, গ্লুকোজ বিপাক এবং ডায়াবেটিস সংক্রান্ত স্বাস্থ্য বিজ্ঞান আলোচনা।',
    thumbnail: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=800&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    class: 'Class 12',
    stream: 'Science',
    folderId: 'fld-12-nut',
    duration: '18:50',
    createdBy: 'Senior Teacher Sir',
    createdAt: '2026-07-25',
    allowedStudentIds: 'all',
    viewsCount: 96
  },
  {
    id: 'vid-104',
    title: 'Class 12 English: Asleep in the Valley Poem Analysis & Important Questions',
    description: 'Arthur Rimbaud-এর বিখ্যাত কবিতা "Asleep in the Valley"-এর লাইন ধরে বাংলা অনুবাদ ও উত্তর লেখার কৌশল।',
    thumbnail: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=800&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    class: 'Class 12',
    stream: 'Arts',
    folderId: 'fld-12-eng',
    duration: '22:10',
    createdBy: 'Senior Teacher Sir',
    createdAt: '2026-07-28',
    allowedStudentIds: 'all',
    viewsCount: 175
  },
  {
    id: 'vid-105',
    title: 'Class 11 Physics: Newton\'s Laws of Motion & Friction Mechanics',
    description: 'ক্লাস ১১ পদার্থবিজ্ঞানের নিউটনের গতিসূত্র, ঘর্ষণ বল এবং বিভিন্ন গাণিতিক সমস্যার সহজ সমাধান।',
    thumbnail: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?q=80&w=800&auto=format&fit=crop',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    class: 'Class 11',
    stream: 'Science',
    folderId: 'fld-11-phy',
    duration: '28:15',
    createdBy: 'Senior Teacher Sir',
    createdAt: '2026-07-15',
    allowedStudentIds: 'all',
    viewsCount: 210
  }
];

export const initialPdfNotes: PdfNote[] = [
  {
    id: 'pdf-101',
    title: 'Logic Gates & Boolean Algebra Complete Hand-Written Notes PDF',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    class: 'Class 12',
    stream: 'Science',
    folderId: 'fld-12-ca',
    videoId: 'vid-101',
    allowedStudentIds: 'all',
    downloadAllowed: true,
    uploadedAt: '2026-07-21'
  },
  {
    id: 'pdf-102',
    title: 'HTML 5 Quick Reference Sheet & Question Bank PDF',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    class: 'Class 12',
    stream: 'Science',
    folderId: 'fld-12-ca',
    videoId: 'vid-102',
    allowedStudentIds: 'all',
    downloadAllowed: false, // Read only!
    uploadedAt: '2026-07-23'
  }
];

export const initialAnnouncements: Announcement[] = [
  {
    id: 'anc-01',
    title: '📢 বিশেষ ক্লাস নোটিশ: কম্পিউটার অ্যাপ্লিকেশন পরীক্ষা প্রস্তুতি',
    message: 'আগামী সোমবার বিকাল ৫টায় Class 12 Computer Application লজিক গেটের ওপর একটি লাইভ প্রশ্নোত্তর পর্ব অনুষ্ঠিত হবে। সবাই ভিডিওগুলো শেষ করে তৈরি থাকো।',
    date: '2026-08-01',
    targetClass: 'Class 12',
    priority: 'urgent'
  },
  {
    id: 'anc-02',
    title: '📁 নতুন পিডিএফ নোটস আপলোড করা হয়েছে',
    message: 'Class 12 Nutrition এবং English বিভাগের নতুন নোটস পিডিএফ সেকশনে যুক্ত করা হয়েছে।',
    date: '2026-07-29',
    targetClass: 'All',
    priority: 'info'
  }
];

export const initialUnauthorizedLogs: UnauthorizedAccessLog[] = [
  {
    id: 'log-001',
    studentId: 'st-002',
    studentName: 'Rahul Das (রাহুল)',
    mobile: '9830012345',
    videoId: 'vid-102',
    videoTitle: 'Class 12 Computer Application: HTML Forms & Web Page Design Masterclass',
    ip: '157.38.102.14',
    device: 'Mobile - Android / Chrome 126',
    timestamp: '2026-08-01 16:42:10',
    reason: 'Restricted Video Access: Student not in allowed list for vid-102'
  },
  {
    id: 'log-002',
    studentId: 'st-003',
    studentName: 'Amit Kumar Roy (অমিত)',
    mobile: '9748112233',
    videoId: 'vid-101',
    videoTitle: 'Class 12 Computer Application: Logic Gates',
    ip: '103.220.19.4',
    device: 'Laptop - Windows 10 / Firefox 128',
    timestamp: '2026-08-01 12:15:00',
    reason: 'Class Mismatch: Student is in Class 11 trying to access Class 12 Video'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'aud-001',
    actorName: 'System Admin (অ্যাডমিন)',
    actorRole: 'admin',
    action: 'Student Permission Updated',
    details: 'Updated Souren Chakraborty permission to Unlimited until 2027-12-31',
    timestamp: '2026-08-01 10:00:00',
    ip: '103.24.12.1'
  },
  {
    id: 'aud-002',
    actorName: 'Senior Teacher Sir',
    actorRole: 'teacher',
    action: 'Video Access Restricted',
    details: 'Set Restricted Student Access on vid-102 (Allowed: Souren, Priyanka)',
    timestamp: '2026-07-22 15:30:00',
    ip: '103.24.12.1'
  }
];

export const defaultSystemSettings: SystemSettings = {
  maintenanceMode: false,
  maxFailedOtpAttempts: 5,
  otpExpiryMinutes: 10,
  defaultDeviceLimit: 2,
  emergencyLogoutActive: false,
  dynamicWatermarkEnabled: true
};
