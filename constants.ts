
import { TemplateStyle, SchoolSettings } from './types';

export const TEMPLATES: TemplateStyle[] = [
  // LEAVING CERTIFICATES
  {
    id: 'leaving_heritage',
    name: 'Heritage Arched',
    category: 'leaving',
    description: 'Traditional arched header with historical ledger style.',
    previewColor: 'bg-white border-slate-900'
  },
  {
    id: 'leaving_official',
    name: 'Official Box',
    category: 'leaving',
    description: 'Strict grid layout with double-line official borders.',
    previewColor: 'bg-slate-50 border-slate-800'
  },
  {
    id: 'leaving_modern',
    name: 'Registry Modern',
    category: 'leaving',
    description: 'Clean, asymmetrical design for modern institutions.',
    previewColor: 'bg-blue-50 border-blue-200'
  },
  // ACADEMIC CERTIFICATES
  {
    id: 'academic_classic',
    name: 'Classic Merit',
    category: 'academic',
    description: 'Gold-toned ornate borders and traditional script.',
    previewColor: 'bg-amber-50 border-amber-600'
  },
  {
    id: 'academic_bold',
    name: 'Bold Excellence',
    category: 'academic',
    description: 'Geometric sidebar with vibrant secondary accents.',
    previewColor: 'bg-blue-900 border-blue-900'
  },
  {
    id: 'academic_prestige',
    name: 'Minimal Prestige',
    category: 'academic',
    description: 'Luxurious white space with watermark branding.',
    previewColor: 'bg-white border-slate-200'
  }
];

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  name: "GHAZALI PUBLIC HIGH SCHOOL",
  tagline: "STRIVING FOR EXCELLENCE IN EDUCATION",
  address: "SHEEN DHAND, FR - KOHAT",
  contactNumber: "0326100007",
  email: "info@ghazalischool.edu.pk",
  website: "www.ghazalischool.edu.pk",
  academicYear: "2024-2025",
  logo: null,
  secondaryLogo: null,
  signature: null,
  stamp: null,
  primaryColor: "#0f172a", 
  secondaryColor: "#334155",
  fontStyle: 'modern',
  location: "SHEEN DHAND, FR - KOHAT",
  principalName: "Saeed Anwar",
  principalTitle: "Principal & Director",
  stampPosition: { x: 65, y: 82 },
  signaturePosition: { x: 70, y: 88 },
  signatureSize: 180,
  showSignature: true,
  stampSize: 150,
  stampShape: 'rectangle'
};
