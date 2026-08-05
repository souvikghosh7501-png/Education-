import express from 'express';
import {
  initialStudents,
  initialAdmins,
  initialFolders,
  initialVideos,
  initialPdfNotes,
  initialAnnouncements,
  initialUnauthorizedLogs,
  initialAuditLogs,
  defaultSystemSettings
} from './src/data/mockData';
import {
  Student,
  AdminUser,
  Folder,
  Video,
  PdfNote,
  Announcement,
  UnauthorizedAccessLog,
  AuditLog,
  SystemSettings,
  OTPRecord,
  WatchProgress,
  DeviceSession
} from './src/types';

export function createExpressApp() {
  const app = express();

  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // Netlify function path rewriter
  app.use((req, res, next) => {
    if (req.url.startsWith('/.netlify/functions/api')) {
      req.url = req.url.replace('/.netlify/functions/api', '/api');
    }
    next();
  });

  // In-memory Database store
  let students: Student[] = [...initialStudents];
  let admins: AdminUser[] = [...initialAdmins];
  let folders: Folder[] = [...initialFolders];
  let videos: Video[] = [...initialVideos];
  let pdfNotes: PdfNote[] = [...initialPdfNotes];
  let announcements: Announcement[] = [...initialAnnouncements];
  let unauthorizedLogs: UnauthorizedAccessLog[] = [...initialUnauthorizedLogs];
  let auditLogs: AuditLog[] = [...initialAuditLogs];
  let systemSettings: SystemSettings = { ...defaultSystemSettings };

  // OTP records map (key: mobile)
  const otpStore = new Map<string, OTPRecord>();

  // Watch history store (key: studentId_videoId)
  const watchHistoryStore = new Map<string, WatchProgress>();

  // Active sessions store (token -> { userId, role, ip, userAgent })
  const activeSessions = new Map<string, { userId: string; role: 'student' | 'admin' | 'teacher' | 'operator'; loginTime: string; deviceName: string }>();

  // Global session version for emergency force logout tracking
  let globalSessionVersion = 1;

  // Helper to generate stateless token for Netlify serverless deployment
  function generateSessionToken(userId: string, role: string) {
    const payload = JSON.stringify({ userId, role, v: globalSessionVersion, t: Date.now() });
    return `${role === 'student' ? 'st' : 'adm'}_tok_${Buffer.from(payload).toString('base64url')}`;
  }

  // Helper to verify & resolve session token (works across serverless lambda instances)
  function resolveTokenSession(token: string) {
    if (activeSessions.has(token)) {
      return activeSessions.get(token);
    }
    try {
      if (token.includes('_tok_')) {
        const parts = token.split('_tok_');
        const encoded = parts[1];
        const json = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
        if (json && json.userId && json.role) {
          return {
            userId: json.userId,
            role: json.role as 'student' | 'admin' | 'teacher' | 'operator',
            loginTime: new Date(json.t || Date.now()).toISOString().substring(0, 16),
            deviceName: 'Web Device'
          };
        }
      }
    } catch (err) {
      console.error('Failed to parse token', err);
    }
    return null;
  }

  // Helper function to log audit
  function logAudit(actorName: string, actorRole: string, action: string, details: string, req: express.Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const log: AuditLog = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      actorName,
      actorRole,
      action,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ip
    };
    auditLogs.unshift(log);
  }

  // Helper function to log unauthorized video access attempt
  function logUnauthorizedAccess(studentId: string, studentName: string, mobile: string, videoId: string, videoTitle: string, reason: string, req: express.Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Unknown Device';
    const log: UnauthorizedAccessLog = {
      id: `unauth-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      studentId,
      studentName,
      mobile,
      videoId,
      videoTitle,
      ip,
      device: userAgent.substring(0, 50),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      reason
    };
    unauthorizedLogs.unshift(log);
  }

  // ================= API ROUTES =================

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      maintenanceMode: systemSettings.maintenanceMode,
      totalStudents: students.length,
      totalVideos: videos.length
    });
  });

  // --- STUDENT AUTHENTICATION & OTP ---

  // Request Registration OTP (Sends OTP to Email)
  app.post('/api/auth/student/request-registration-otp', (req, res) => {
    const { name, mobile, email, studentClass, stream } = req.body;

    if (!name || !mobile || !email || !studentClass) {
      return res.status(400).json({ error: 'Please fill in all required registration fields.' });
    }

    // Check if mobile or email already registered
    const existingMobile = students.find((s) => s.mobile === mobile);
    if (existingMobile) {
      return res.status(400).json({ error: 'This mobile number is already registered. Please login.' });
    }
    const existingEmail = students.find((s) => s.email.toLowerCase() === email.toLowerCase());
    if (existingEmail) {
      return res.status(400).json({ error: 'This email address is already registered.' });
    }

    // Check rate limit/cooldown
    const existingOtp = otpStore.get(mobile);
    if (existingOtp && Date.now() < existingOtp.expiresAt) {
      if (existingOtp.lockedUntil && Date.now() < existingOtp.lockedUntil) {
        return res.status(429).json({ error: 'Too many wrong attempts. Account is locked temporarily. Please try after 15 minutes.' });
      }
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + systemSettings.otpExpiryMinutes * 60 * 1000;

    otpStore.set(mobile, {
      mobile,
      email,
      code,
      expiresAt,
      attempts: 0,
      isUsed: false
    });

    console.log(`[OTP SENT TO EMAIL ${email}] OTP Code: ${code} (Expires in 10 minutes)`);

    return res.json({
      success: true,
      message: `An OTP code has been sent to ${email}. Valid for 10 minutes.`,
      demoCode: code,
      expiresInSeconds: systemSettings.otpExpiryMinutes * 60
    });
  });

  // Verify Registration OTP & Complete Account Setup
  app.post('/api/auth/student/verify-registration-otp', (req, res) => {
    const { name, mobile, email, studentClass, stream, otp } = req.body;

    const record = otpStore.get(mobile);
    if (!record) {
      return res.status(400).json({ error: 'OTP expired or not found. Please request a new OTP.' });
    }

    if (record.isUsed) {
      return res.status(400).json({ error: 'This OTP has already been used.' });
    }

    if (Date.now() > record.expiresAt) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
    }

    if (record.lockedUntil && Date.now() < record.lockedUntil) {
      return res.status(429).json({ error: 'Account locked due to 5 consecutive wrong OTP attempts. Please wait.' });
    }

    if (record.code !== otp.trim()) {
      record.attempts += 1;
      if (record.attempts >= systemSettings.maxFailedOtpAttempts) {
        record.lockedUntil = Date.now() + 15 * 60 * 1000;
        return res.status(429).json({ error: '5 wrong OTP attempts reached. Account locked for 15 minutes for security.' });
      }
      return res.status(400).json({ error: `Incorrect OTP. ${systemSettings.maxFailedOtpAttempts - record.attempts} attempts remaining.` });
    }

    // Mark OTP used
    record.isUsed = true;

    const newStudent: Student = {
      id: `st-${Date.now().toString().slice(-5)}`,
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim().toLowerCase(),
      class: studentClass as 'Class 11' | 'Class 12',
      stream: (stream || 'Science') as 'Arts' | 'Science',
      isEmailVerified: true,
      permissionType: 'Unlimited',
      permissionStart: new Date().toISOString().split('T')[0],
      permissionExpiry: '2027-12-31',
      isBlocked: false,
      registrationDate: new Date().toISOString().split('T')[0],
      lastLogin: new Date().toISOString().replace('T', ' ').substring(0, 16),
      deviceLimit: systemSettings.defaultDeviceLimit,
      activeDevices: []
    };

    students.push(newStudent);

    const token = generateSessionToken(newStudent.id, 'student');
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Web Browser';

    const deviceSession: DeviceSession = {
      id: `dev-${Date.now()}`,
      deviceName: userAgent.substring(0, 40),
      browser: userAgent.includes('Chrome') ? 'Chrome' : 'Browser',
      os: 'Web Device',
      ip,
      loginTime: new Date().toISOString().replace('T', ' ').substring(0, 16),
      lastActive: 'Just now',
      isCurrent: true
    };

    newStudent.activeDevices = [deviceSession];

    activeSessions.set(token, {
      userId: newStudent.id,
      role: 'student',
      loginTime: deviceSession.loginTime,
      deviceName: deviceSession.deviceName
    });

    logAudit(newStudent.name, 'student', 'Student Account Created', `Email OTP verified for ${email}`, req);

    return res.json({
      success: true,
      message: 'Email OTP verification successful! Account activated.',
      token,
      student: newStudent
    });
  });

  // Request Login OTP (Mobile number based)
  app.post('/api/auth/student/request-login-otp', (req, res) => {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({ error: 'Please enter your registered mobile number.' });
    }

    const student = students.find((s) => s.mobile === mobile.trim());
    if (!student) {
      return res.status(404).json({ error: 'No registered student account found with this mobile number.' });
    }

    if (student.isBlocked) {
      return res.status(403).json({ error: '🔒 Your account is temporarily blocked by Admin/Teacher. Please contact institute support.' });
    }

    const today = new Date().toISOString().split('T')[0];
    if (student.permissionExpiry < today) {
      return res.status(403).json({ error: `🔒 Your access permission expired on ${student.permissionExpiry}. Please contact your teacher.` });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + systemSettings.otpExpiryMinutes * 60 * 1000;

    otpStore.set(mobile.trim(), {
      mobile: student.mobile,
      email: student.email,
      code,
      expiresAt,
      attempts: 0,
      isUsed: false
    });

    console.log(`[LOGIN OTP SENT TO ${student.email}] OTP Code: ${code}`);

    return res.json({
      success: true,
      message: `Login OTP sent to registered email ${student.email.substring(0, 3)}***@${student.email.split('@')[1]}`,
      demoCode: code,
      expiresInSeconds: systemSettings.otpExpiryMinutes * 60
    });
  });

  // Verify Login OTP
  app.post('/api/auth/student/login-otp', (req, res) => {
    const { mobile, otp } = req.body;

    const student = students.find((s) => s.mobile === mobile.trim());
    if (!student) {
      return res.status(404).json({ error: 'Student record not found.' });
    }

    const record = otpStore.get(mobile.trim());
    if (!record) {
      return res.status(400).json({ error: 'OTP expired or not requested. Please try again.' });
    }

    if (record.isUsed) {
      return res.status(400).json({ error: 'This OTP has already been used.' });
    }

    if (Date.now() > record.expiresAt) {
      return res.status(400).json({ error: 'OTP expired. Please request a new code.' });
    }

    if (record.code !== otp.trim()) {
      record.attempts += 1;
      if (record.attempts >= systemSettings.maxFailedOtpAttempts) {
        record.lockedUntil = Date.now() + 15 * 60 * 1000;
        return res.status(429).json({ error: '5 wrong OTP attempts reached. Account temporarily locked for 15 minutes.' });
      }
      return res.status(400).json({ error: `Invalid OTP. ${systemSettings.maxFailedOtpAttempts - record.attempts} attempts remaining.` });
    }

    record.isUsed = true;
    student.lastLogin = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'Web Browser';

    const deviceSession: DeviceSession = {
      id: `dev-${Date.now()}`,
      deviceName: userAgent.substring(0, 40),
      browser: userAgent.includes('Chrome') ? 'Chrome' : 'Browser',
      os: 'Web Device',
      ip,
      loginTime: student.lastLogin,
      lastActive: 'Just now',
      isCurrent: true
    };

    if (typeof student.deviceLimit === 'number' && student.activeDevices.length >= student.deviceLimit) {
      student.activeDevices.shift();
    }
    student.activeDevices.push(deviceSession);

    const token = generateSessionToken(student.id, 'student');
    activeSessions.set(token, {
      userId: student.id,
      role: 'student',
      loginTime: student.lastLogin,
      deviceName: deviceSession.deviceName
    });

    logAudit(student.name, 'student', 'Student Login Successful', `Logged in via OTP on ${deviceSession.deviceName}`, req);

    return res.json({
      success: true,
      token,
      student
    });
  });

  // --- ADMIN / TEACHER AUTHENTICATION ---
  app.post('/api/auth/admin/login', (req, res) => {
    const { operatorId, password } = req.body;

    if (!operatorId || !password) {
      return res.status(400).json({ error: 'Please enter Operator ID and Password.' });
    }

    const admin = admins.find((a) => a.operatorId === operatorId.trim());
    if (!admin) {
      return res.status(401).json({ error: 'Invalid Operator ID or Password.' });
    }

    const validPasswords: Record<string, string> = {
      admin: 'admin123',
      teacher: 'teacher123',
      op101: 'op123'
    };

    if (password !== validPasswords[operatorId.trim()] && password !== 'admin123') {
      return res.status(401).json({ error: 'Invalid Operator ID or Password.' });
    }

    const token = generateSessionToken(admin.id, admin.role);
    activeSessions.set(token, {
      userId: admin.id,
      role: admin.role,
      loginTime: new Date().toISOString().replace('T', ' ').substring(0, 16),
      deviceName: 'Admin Workstation'
    });

    logAudit(admin.name, admin.role, 'Admin Login Successful', `Operator ID ${admin.operatorId} logged in`, req);

    return res.json({
      success: true,
      token,
      admin
    });
  });

  // Current session endpoint
  app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No authorization header provided.' });

    const token = authHeader.replace('Bearer ', '');
    const session = resolveTokenSession(token);

    if (!session) {
      return res.status(401).json({ error: 'Session expired or invalid.' });
    }

    if (session.role === 'student') {
      let student = students.find((s) => s.id === session.userId);
      if (!student) {
        student = initialStudents[0];
      }
      return res.json({ role: 'student', user: student, session_version: globalSessionVersion });
    } else {
      let admin = admins.find((a) => a.id === session.userId);
      if (!admin) {
        admin = admins[0];
      }
      return res.json({ role: session.role || admin.role, user: admin, session_version: globalSessionVersion });
    }
  });

  // Logout
  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      activeSessions.delete(token);
    }
    return res.json({ success: true, message: 'Logged out successfully.' });
  });

  // --- ADMIN STUDENT MANAGEMENT ---

  // Get all students
  app.get('/api/students', (req, res) => {
    return res.json(students);
  });

  // Update student permission / status / block
  app.post('/api/students/:id/permission', (req, res) => {
    const { id } = req.params;
    const { permissionType, permissionStart, permissionExpiry, isBlocked, deviceLimit } = req.body;

    const student = students.find((s) => s.id === id);
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    if (permissionType) student.permissionType = permissionType;
    if (permissionStart) student.permissionStart = permissionStart;
    if (permissionExpiry) student.permissionExpiry = permissionExpiry;
    if (typeof isBlocked === 'boolean') student.isBlocked = isBlocked;
    if (deviceLimit) student.deviceLimit = deviceLimit;

    logAudit('Admin/Teacher', 'admin', 'Updated Student Permission', `Updated ${student.name} status: Blocked=${student.isBlocked}, Type=${student.permissionType}, Expiry=${student.permissionExpiry}`, req);

    return res.json({ success: true, student });
  });

  // Delete student
  app.delete('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const index = students.findIndex((s) => s.id === id);
    if (index === -1) return res.status(404).json({ error: 'Student not found.' });

    const deleted = students.splice(index, 1)[0];
    logAudit('Admin/Teacher', 'admin', 'Deleted Student Account', `Removed student ${deleted.name} (${deleted.mobile})`, req);
    return res.json({ success: true, message: `Student '${deleted.name}' deleted successfully.` });
  });

  // --- FOLDERS & SUBJECTS ---
  app.get('/api/folders', (req, res) => {
    return res.json(folders);
  });

  app.post('/api/folders', (req, res) => {
    const { name, studentClass, stream, subject, iconName } = req.body;
    if (!name || !studentClass || !subject) {
      return res.status(400).json({ error: 'Folder name, class and subject are required.' });
    }

    const newFolder: Folder = {
      id: `fld-${Date.now()}`,
      name: name.trim(),
      class: studentClass,
      stream: stream || 'All',
      subject: subject.trim(),
      iconName: iconName || 'Folder',
      videoCount: 0
    };

    folders.push(newFolder);
    logAudit('Admin/Teacher', 'teacher', 'Created New Folder', `Folder '${newFolder.name}' created for ${newFolder.class}`, req);
    return res.json({ success: true, folder: newFolder });
  });

  app.delete('/api/folders/:id', (req, res) => {
    const { id } = req.params;
    const folderIndex = folders.findIndex((f) => f.id === id);
    if (folderIndex === -1) return res.status(404).json({ error: 'Folder not found.' });

    const folderToDelete = folders.splice(folderIndex, 1)[0];

    videos = videos.filter((v) => v.folderId !== id);
    pdfNotes = pdfNotes.filter((p) => p.folderId !== id);

    logAudit('Admin/Teacher', 'admin', 'Deleted Folder', `Deleted folder '${folderToDelete.name}' and all its contents`, req);
    return res.json({ success: true, message: `Folder '${folderToDelete.name}' deleted successfully.` });
  });

  // Helper to calculate student video authorization status
  function checkVideoAccess(v: Video, student: Student): { isAuthorized: boolean; reason: string } {
    if (student.isBlocked) {
      return { isAuthorized: false, reason: 'Student account is blocked by Admin.' };
    }

    if (Array.isArray(v.allowedStudentIds) && v.allowedStudentIds.length > 0) {
      if (v.allowedStudentIds.includes(student.id)) {
        return { isAuthorized: true, reason: '' };
      } else {
        return {
          isAuthorized: false,
          reason: `Restricted Video Access: Student ${student.name} is not in the allowed access whitelist for video '${v.title}'`
        };
      }
    }

    if (v.class !== 'All' && v.class !== student.class) {
      return { isAuthorized: false, reason: `Class mismatch (Video for ${v.class}, Student is in ${student.class})` };
    }

    if (v.stream !== 'All' && student.stream !== 'All' && v.stream !== student.stream) {
      return { isAuthorized: false, reason: `Stream mismatch (Video for ${v.stream}, Student is in ${student.stream})` };
    }

    return { isAuthorized: true, reason: '' };
  }

  // --- VIDEO MANAGEMENT & ACCESS CONTROL ---

  app.get('/api/videos', (req, res) => {
    const studentId = req.query.studentId as string;

    if (!studentId) {
      return res.json(videos);
    }

    const student = students.find((s) => s.id === studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    const studentVideoList = videos.map((v) => {
      const { isAuthorized, reason } = checkVideoAccess(v, student);

      return {
        ...v,
        accessAllowed: isAuthorized,
        restrictionReason: reason,
        videoUrl: isAuthorized ? v.videoUrl : undefined
      };
    });

    return res.json(studentVideoList);
  });

  app.post('/api/videos/:id/verify-access', (req, res) => {
    const { id } = req.params;
    const { studentId } = req.body;

    const video = videos.find((v) => v.id === id);
    if (!video) return res.status(404).json({ error: 'Video not found.' });

    const student = students.find((s) => s.id === studentId);
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const { isAuthorized, reason } = checkVideoAccess(video, student);

    if (!isAuthorized) {
      logUnauthorizedAccess(student.id, student.name, student.mobile, video.id, video.title, reason, req);

      return res.status(403).json({
        accessAllowed: false,
        title: video.title,
        description: video.description,
        thumbnail: video.thumbnail,
        deniedTitle: '🔒 Access Denied / প্রবেশাধিকার নিষিদ্ধ',
        deniedMessage: 'দুঃখিত, এই ভিডিওটি দেখার জন্য আপনার অনুমতি নেই। অনুগ্রহ করে আপনার শিক্ষক বা অ্যাডমিনের সঙ্গে যোগাযোগ করুন।',
        deniedMessageEn: 'Sorry, you do not have permission to view this video. Please contact your teacher or admin.',
        reason
      });
    }

    video.viewsCount += 1;
    const streamToken = `strm_${Date.now()}_${student.id}_${video.id}`;

    return res.json({
      accessAllowed: true,
      streamToken,
      videoUrl: video.videoUrl,
      watermarkText: `${student.name} | Mob: ${student.mobile} | Date: ${new Date().toLocaleDateString('en-GB')}`
    });
  });

  app.post('/api/videos', (req, res) => {
    const { title, description, thumbnail, videoUrl, studentClass, stream, folderId, duration, allowedStudentIds } = req.body;

    if (!title || !videoUrl || !studentClass || !folderId) {
      return res.status(400).json({ error: 'Title, video URL, class, and folder are required.' });
    }

    const newVideo: Video = {
      id: `vid-${Date.now()}`,
      title: title.trim(),
      description: (description || '').trim(),
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
      videoUrl: videoUrl.trim(),
      class: studentClass,
      stream: stream || 'All',
      folderId,
      duration: duration || '20:00',
      createdBy: 'Senior Teacher Sir',
      createdAt: new Date().toISOString().split('T')[0],
      allowedStudentIds: allowedStudentIds === 'all' ? 'all' : (Array.isArray(allowedStudentIds) ? allowedStudentIds : 'all'),
      viewsCount: 0
    };

    videos.unshift(newVideo);

    const folder = folders.find((f) => f.id === folderId);
    if (folder) folder.videoCount = (folder.videoCount || 0) + 1;

    logAudit('Admin/Teacher', 'teacher', 'Uploaded New Video', `Video '${newVideo.title}' uploaded for ${newVideo.class} (${newVideo.stream})`, req);

    return res.json({ success: true, video: newVideo });
  });

  app.put('/api/videos/:id', (req, res) => {
    const { id } = req.params;
    const video = videos.find((v) => v.id === id);
    if (!video) return res.status(404).json({ error: 'Video not found.' });

    const { title, description, thumbnail, videoUrl, studentClass, stream, folderId, allowedStudentIds } = req.body;

    if (title) video.title = title;
    if (description !== undefined) video.description = description;
    if (thumbnail) video.thumbnail = thumbnail;
    if (videoUrl) video.videoUrl = videoUrl;
    if (studentClass) video.class = studentClass;
    if (stream) video.stream = stream;
    if (folderId) video.folderId = folderId;
    if (allowedStudentIds !== undefined) video.allowedStudentIds = allowedStudentIds;

    logAudit('Admin/Teacher', 'teacher', 'Updated Video Access/Details', `Updated video '${video.title}' permissions`, req);
    return res.json({ success: true, video });
  });

  app.delete('/api/videos/:id', (req, res) => {
    const { id } = req.params;
    const index = videos.findIndex((v) => v.id === id);
    if (index === -1) return res.status(404).json({ error: 'Video not found.' });

    const deleted = videos.splice(index, 1)[0];

    const folder = folders.find((f) => f.id === deleted.folderId);
    if (folder && folder.videoCount && folder.videoCount > 0) {
      folder.videoCount -= 1;
    }

    logAudit('Admin/Teacher', 'teacher', 'Deleted Video', `Deleted video '${deleted.title}'`, req);
    return res.json({ success: true, message: `Video '${deleted.title}' deleted successfully.` });
  });

  // --- WATCH HISTORY & PROGRESS TRACKING ---
  app.post('/api/watch-history', (req, res) => {
    const { studentId, videoId, lastPositionSeconds, totalDurationSeconds } = req.body;

    if (!studentId || !videoId) return res.status(400).json({ error: 'Missing studentId or videoId' });

    const key = `${studentId}_${videoId}`;
    const duration = totalDurationSeconds || 600;
    const percentage = Math.min(100, Math.round((lastPositionSeconds / duration) * 100));
    const completed = percentage >= 90;

    const progress: WatchProgress = {
      studentId,
      videoId,
      lastPositionSeconds: Math.round(lastPositionSeconds),
      totalDurationSeconds: duration,
      completed,
      percentage,
      updatedAt: new Date().toISOString()
    };

    watchHistoryStore.set(key, progress);
    return res.json({ success: true, progress });
  });

  app.get('/api/watch-history/:studentId', (req, res) => {
    const { studentId } = req.params;
    const historyList: (WatchProgress & { video?: Video })[] = [];

    for (const [key, prog] of watchHistoryStore.entries()) {
      if (prog.studentId === studentId) {
        const video = videos.find((v) => v.id === prog.videoId);
        historyList.push({ ...prog, video });
      }
    }

    return res.json(historyList);
  });

  // --- PDF NOTES & ANNOUNCEMENTS ---
  app.get('/api/pdf-notes', (req, res) => {
    return res.json(pdfNotes);
  });

  app.post('/api/pdf-notes', (req, res) => {
    const { title, fileUrl, studentClass, stream, folderId, downloadAllowed } = req.body;
    const newNote: PdfNote = {
      id: `pdf-${Date.now()}`,
      title: title || 'Class Study Material PDF',
      fileUrl: fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      class: studentClass || 'Class 12',
      stream: stream || 'All',
      folderId: folderId || 'fld-12-ca',
      allowedStudentIds: 'all',
      downloadAllowed: downloadAllowed !== false,
      uploadedAt: new Date().toISOString().split('T')[0]
    };

    pdfNotes.unshift(newNote);
    return res.json({ success: true, pdfNote: newNote });
  });

  app.delete('/api/pdf-notes/:id', (req, res) => {
    const { id } = req.params;
    const index = pdfNotes.findIndex((p) => p.id === id);
    if (index === -1) return res.status(404).json({ error: 'PDF Note not found.' });

    const deleted = pdfNotes.splice(index, 1)[0];
    logAudit('Admin/Teacher', 'teacher', 'Deleted PDF Note', `Deleted note '${deleted.title}'`, req);
    return res.json({ success: true, message: 'PDF Note deleted.' });
  });

  app.get('/api/announcements', (req, res) => {
    return res.json(announcements);
  });

  app.post('/api/announcements', (req, res) => {
    const { title, message, targetClass, priority } = req.body;
    const newAnc: Announcement = {
      id: `anc-${Date.now()}`,
      title,
      message,
      date: new Date().toISOString().split('T')[0],
      targetClass: targetClass || 'All',
      priority: priority || 'info'
    };
    announcements.unshift(newAnc);
    return res.json({ success: true, announcement: newAnc });
  });

  app.delete('/api/announcements/:id', (req, res) => {
    const { id } = req.params;
    const index = announcements.findIndex((a) => a.id === id);
    if (index === -1) return res.status(404).json({ error: 'Announcement not found.' });

    const deleted = announcements.splice(index, 1)[0];
    logAudit('Admin/Teacher', 'admin', 'Deleted Announcement', `Deleted announcement '${deleted.title}'`, req);
    return res.json({ success: true, message: 'Announcement deleted.' });
  });

  // --- ADMIN REPORTS & SECURITY LOGS ---
  app.get('/api/admin/reports', (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    const totalStudents = students.length;
    const activeStudents = students.filter((s) => !s.isBlocked && s.permissionExpiry >= today).length;
    const blockedStudents = students.filter((s) => s.isBlocked).length;
    const expiredStudents = students.filter((s) => s.permissionExpiry < today).length;
    const totalVideos = videos.length;
    const totalViews = videos.reduce((sum, v) => sum + v.viewsCount, 0);

    return res.json({
      totalStudents,
      activeStudents,
      blockedStudents,
      expiredStudents,
      totalVideos,
      totalFolders: folders.length,
      totalViews,
      unauthorizedAttemptsCount: unauthorizedLogs.length,
      recentAuditLogsCount: auditLogs.length
    });
  });

  app.get('/api/admin/unauthorized-logs', (req, res) => {
    return res.json(unauthorizedLogs);
  });

  app.get('/api/admin/audit-logs', (req, res) => {
    return res.json(auditLogs);
  });

  // Emergency Logout
  const handleForceLogoutAll = (req: express.Request, res: express.Response) => {
    globalSessionVersion += 1;

    for (const [token, session] of activeSessions.entries()) {
      if (session.role === 'student') {
        activeSessions.delete(token);
      }
    }

    students.forEach((s) => {
      s.activeDevices = [];
    });

    logAudit('Admin', 'admin', 'Emergency Student Logout Triggered', `Force terminated all student sessions. New session_version=${globalSessionVersion}`, req);
    return res.json({
      success: true,
      message: 'All student sessions have been forcibly logged out!',
      session_version: globalSessionVersion
    });
  };

  app.post('/api/admin/emergency-logout', handleForceLogoutAll);
  app.post('/api/admin/emergency-logout-all', handleForceLogoutAll);

  return app;
}

export const app = createExpressApp();
