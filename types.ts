
export interface SchoolSettings {
  name: string;
  tagline: string;
  address: string;
  contactNumber: string;
  email: string;
  website?: string;
  academicYear: string;
  logo: string | null;
  secondaryLogo: string | null;
  signature: string | null;
  stamp: string | null;
  primaryColor: string;
  secondaryColor: string;
  fontStyle: 'classic' | 'modern';
  location: string;
  principalName: string;
  principalTitle: string;
  qrCode?: string;
  // Positioning for drag and drop
  stampPosition: { x: number; y: number };
  signaturePosition: { x: number; y: number };
  signatureSize: number;
  showSignature: boolean;
  stampSize: number;
  stampShape: 'round' | 'rectangle';
}

export type CertificateType = 'achievement' | 'character' | 'completion' | 'leaving';

export interface CertificateData {
  id?: string;
  studentName: string; 
  parentName: string;
  dateOfBirth: string;
  className: string;
  rollNumber: string;
  achievement: string; // Used for DOB in words for Leaving, or achievement text for Academic
  date: string;
  templateId: TemplateId;
  certType: CertificateType;
  fontScale?: number;
  // Registry specific
  fileNumber?: string;
  certificateNumber?: string;
  admissionDate?: string;
  promotionStatus?: string;
  boardRegNo?: string;
}

export interface SavedCertificate extends CertificateData {
  savedAt: number;
  uid: string;
}

export type TemplateId = 
  | 'leaving_heritage' 
  | 'leaving_official' 
  | 'leaving_modern' 
  | 'academic_classic' 
  | 'academic_bold' 
  | 'academic_prestige';

export interface TemplateStyle {
  id: TemplateId;
  name: string;
  category: 'leaving' | 'academic';
  description: string;
  previewColor: string;
}
