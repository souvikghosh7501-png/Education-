export type UserRole = 'student' | 'admin' | 'teacher' | 'operator';

export type StudentClass = 'Class 11' | 'Class 12';
export type StudentStream = 'Arts' | 'Science' | 'Commerce' | 'All';

export type PermissionType = 'Unlimited' | '1 Year' | '1 Day' | '2 Days' | 'Custom';

export interface Student {
  id: string;
  name: string;
  mobile: string;
  email: string;
  class: StudentClass;
  stream: StudentStream;
  isEmailVerified: boolean;
  permissionType: PermissionType;
  permissionStart: string; // YYYY-MM-DD
  permissionExpiry: string; // YYYY-MM-DD
  isBlocked: boolean;
  registrationDate: string;
  lastLogin: string;
  deviceLimit: number | 'unlimited';
  activeDevices: DeviceSession[];
}

export interface AdminUser {
  id: string;
  operatorId: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'operator';
}

export interface DeviceSession {
  id: string;
  deviceName: string;
  browser: string;
  os: string;
  ip: string;
  loginTime: string;
  lastActive: string;
  isCurrent?: boolean;
}

export interface Folder {
  id: string;
  name: string;
  class: StudentClass;
  stream: StudentStream;
  subject: string;
  iconName?: string;
  videoCount?: number;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  class: StudentClass | 'All';
  stream: StudentStream | 'All';
  folderId: string;
  duration: string;
  createdBy: string;
  createdAt: string;
  expiryDate?: string;
  allowedStudentIds: 'all' | string[]; // 'all' or specific student IDs like ['s1', 's2']
  viewsCount: number;
  pdfNotesCount?: number;
}

export interface PdfNote {
  id: string;
  title: string;
  fileUrl: string;
  class: StudentClass | 'All';
  stream: StudentStream | 'All';
  folderId: string;
  videoId?: string;
  allowedStudentIds: 'all' | string[];
  downloadAllowed: boolean;
  uploadedAt: string;
}

export interface OTPRecord {
  mobile: string;
  email: string;
  code: string;
  expiresAt: number; // timestamp
  attempts: number;
  isUsed: boolean;
  lockedUntil?: number;
}

export interface WatchProgress {
  studentId: string;
  videoId: string;
  lastPositionSeconds: number;
  totalDurationSeconds: number;
  completed: boolean;
  percentage: number;
  updatedAt: string;
}

export interface UnauthorizedAccessLog {
  id: string;
  studentId: string;
  studentName: string;
  mobile: string;
  videoId: string;
  videoTitle: string;
  ip: string;
  device: string;
  timestamp: string;
  reason: string;
}

export interface AuditLog {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  timestamp: string;
  ip: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  date: string;
  targetClass: StudentClass | 'All';
  priority: 'info' | 'warning' | 'urgent';
}

export interface SystemSettings {
  maintenanceMode: boolean;
  maxFailedOtpAttempts: number;
  otpExpiryMinutes: number;
  defaultDeviceLimit: number;
  emergencyLogoutActive: boolean;
  dynamicWatermarkEnabled: boolean;
}

export type Language = 'bn' | 'en';
