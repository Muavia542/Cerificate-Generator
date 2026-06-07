
import React, { useState, useEffect, useRef } from 'react';
import { Settings, Award, History, Layout, FileText, Printer, GraduationCap, ShieldCheck, CheckSquare } from 'lucide-react';
import { SchoolSettings, CertificateData, TemplateId, SavedCertificate, CertificateType } from './types';
import { DEFAULT_SCHOOL_SETTINGS, TEMPLATES } from './constants';
import SchoolSettingsForm from './components/SchoolSettingsForm';
import CertificateEditor from './components/CertificateEditor';
import CertificatePreview from './components/CertificatePreview';
import { exportToPdf, exportToImage } from './utils/export';

const INITIAL_HISTORY: SavedCertificate[] = [
  {
    studentName: 'SABINA BIBI',
    parentName: 'KHANAN KHAN',
    dateOfBirth: '1986-01-01',
    className: '5TH',
    rollNumber: '237',
    achievement: 'FIRST JANUARY NINETEEN EIGHTY SIX',
    date: '2017-07-24',
    templateId: 'leaving_heritage',
    certType: 'leaving',
    certificateNumber: '146',
    admissionDate: '2007-07-11',
    promotionStatus: 'PROMOTED TO SIXTH GRADE',
    savedAt: Date.now(),
    uid: 'GHS-2017-237'
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'generate' | 'settings' | 'history'>('generate');
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>(() => {
    const saved = localStorage.getItem('school_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SCHOOL_SETTINGS;
  });

  const [certData, setCertData] = useState<CertificateData>(() => {
    const saved = localStorage.getItem('draft_certificate');
    if (saved) return JSON.parse(saved);
    return {
      studentName: 'SABINA BIBI',
      parentName: 'KHANAN KHAN',
      dateOfBirth: '1986-01-01',
      className: '5TH',
      rollNumber: '237',
      achievement: 'FIRST JANUARY NINETEEN EIGHTY SIX',
      date: new Date().toISOString().split('T')[0],
      templateId: 'leaving_heritage',
      certType: 'leaving',
      certificateNumber: '146',
      admissionDate: '2007-07-11',
      promotionStatus: 'PROMOTED TO NEXT GRADE',
      boardRegNo: '-'
    };
  });

  const [history, setHistory] = useState<SavedCertificate[]>(() => {
    const saved = localStorage.getItem('certificate_history');
    return saved ? JSON.parse(saved) : INITIAL_HISTORY;
  });

  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    localStorage.setItem('school_settings', JSON.stringify(schoolSettings));
  }, [schoolSettings]);

  useEffect(() => {
    localStorage.setItem('draft_certificate', JSON.stringify(certData));
  }, [certData]);

  useEffect(() => {
    localStorage.setItem('certificate_history', JSON.stringify(history));
  }, [history]);

  const handlePositionChange = (key: 'stampPosition' | 'signaturePosition', pos: { x: number, y: number }) => {
    setSchoolSettings(prev => ({ ...prev, [key]: pos }));
  };

  const handleSizeChange = (key: 'stampSize' | 'signatureSize', size: number) => {
    setSchoolSettings(prev => ({ ...prev, [key]: size }));
  };

  const addToHistory = () => {
    const initials = schoolSettings.name.substring(0, 3).toUpperCase();
    const year = new Date(certData.date).getFullYear();
    const uid = `${initials}-${year}-${certData.rollNumber || 'XXXX'}`;
    const newEntry: SavedCertificate = { ...certData, savedAt: Date.now(), uid };
    setHistory(prev => [newEntry, ...prev]);
  };

  const handleExport = async (type: 'pdf' | 'png' | 'print') => {
    setIsExporting(true);
    const element = document.getElementById('certificate-canvas');
    if (!element) return;

    if (type === 'print') {
      try {
        const html2canvas = (window as any).html2canvas;
        const canvas = await html2canvas(element, { scale: 3, useCORS: true, backgroundColor: '#ffffff' });
        const imgData = canvas.toDataURL('image/png');
        const frame = document.createElement('iframe');
        frame.style.display = 'none';
        document.body.appendChild(frame);
        const doc = frame.contentWindow?.document;
        if (doc) {
          doc.open();
          doc.write(`<html><head><style>@page { size: A4; margin: 0; } body { margin: 0; } img { width: 100%; }</style></head><body><img src="${imgData}" onload="window.print();" /></body></html>`);
          doc.close();
          setTimeout(() => document.body.removeChild(frame), 2000);
        }
        addToHistory();
      } catch (err) { console.error(err); }
    } else if (type === 'pdf') {
      const orientation = certData.certType === 'leaving' ? 'p' : 'l';
      await exportToPdf(element, `${certData.studentName}_Certificate.pdf`, orientation);
      addToHistory();
    } else {
      await exportToImage(element, `${certData.studentName}_Certificate.png`);
      addToHistory();
    }
    setIsExporting(false);
  };

  const setCertType = (type: CertificateType) => {
    const isLeaving = type === 'leaving';
    const firstCompatibleTemplate = TEMPLATES.find(t => t.category === (isLeaving ? 'leaving' : 'academic'))?.id;
    setCertData({ 
      ...certData, 
      certType: type, 
      templateId: (firstCompatibleTemplate || certData.templateId) as TemplateId 
    });
  };

  const certTypes = [
    { id: 'leaving', label: 'Leaving Cert', icon: GraduationCap },
    { id: 'achievement', label: 'Achievement', icon: Award },
    { id: 'completion', label: 'Completion', icon: CheckSquare },
    { id: 'character', label: 'Character', icon: ShieldCheck },
  ];

  const filteredTemplates = TEMPLATES.filter(t => t.category === (certData.certType === 'leaving' ? 'leaving' : 'academic'));

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <nav className="w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col no-print shrink-0 border-r border-slate-800">
        <div className="mb-10">
          <div className="flex items-center space-x-2 mb-2">
            <Award className="w-8 h-8 text-blue-400" />
            <h1 className="text-lg font-bold tracking-tight leading-tight">Registry Tool</h1>
          </div>
          <p className="text-slate-400 text-[10px] font-medium uppercase tracking-widest">Admin Panel</p>
        </div>

        <div className="flex flex-col space-y-1 flex-1">
          <button onClick={() => setActiveTab('generate')} className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'generate' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'}`}><Layout className="w-5 h-5" /><span>Generator</span></button>
          <button onClick={() => setActiveTab('history')} className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'history' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'}`}><History className="w-5 h-5" /><span>Records</span></button>
          <button onClick={() => setActiveTab('settings')} className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'settings' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'}`}><Settings className="w-5 h-5" /><span>Settings</span></button>
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto overflow-x-hidden">
        {activeTab === 'settings' && (
           <div className="max-w-4xl mx-auto">
             <header className="mb-8"><h2 className="text-3xl font-bold text-slate-800 tracking-tight">Branding</h2></header>
             <SchoolSettingsForm settings={schoolSettings} onUpdate={setSchoolSettings} />
           </div>
        )}

        {activeTab === 'generate' && (
          <div className="max-w-7xl mx-auto space-y-4">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Document Studio</h2>
                <p className="text-slate-500 text-xs">Generate registry-compliant academic records.</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={() => handleExport('print')} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-bold flex items-center gap-1.5 hover:bg-slate-50 shadow-sm transition"><Printer className="w-3.5 h-3.5" /><span>Print</span></button>
                <button disabled={isExporting} onClick={() => handleExport('pdf')} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold flex items-center gap-2 transition hover:bg-slate-800 shadow-md"><FileText className="w-3.5 h-3.5" /><span>Export PDF</span></button>
              </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-4 space-y-4 no-print">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 overflow-hidden relative">
                  <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                  <CertificateEditor data={certData} onChange={setCertData} />
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Styles for {certData.certType}</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredTemplates.map((tpl) => (
                      <button key={tpl.id} onClick={() => setCertData(prev => ({ ...prev, templateId: tpl.id }))} className={`p-2 rounded-xl border-2 text-left transition-all ${certData.templateId === tpl.id ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-300 bg-slate-50'}`}><div className={`w-full h-8 rounded-lg mb-1.5 ${tpl.previewColor} border shadow-inner`}></div><p className="text-[10px] font-bold truncate text-slate-700 uppercase">{tpl.name}</p></button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="xl:col-span-8 space-y-4">
                <div className="no-print relative flex items-center group">
                  <div className="flex overflow-x-auto gap-3 pb-2 scroll-smooth no-scrollbar snap-x w-full">
                    {certTypes.map((type) => (
                      <button key={type.id} onClick={() => setCertType(type.id as CertificateType)} className={`flex-shrink-0 snap-center min-w-[140px] p-2.5 rounded-xl border-2 transition-all duration-200 flex items-center gap-2.5 ${certData.certType === type.id ? 'border-blue-900 bg-blue-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}><div className={`p-1.5 rounded-lg shrink-0 ${certData.certType === type.id ? 'bg-white/20' : 'bg-slate-50'}`}><type.icon className="w-4 h-4" /></div><div className="text-left"><p className="font-bold text-[10px] uppercase truncate">{type.label}</p></div></button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <CertificatePreview 
                    data={certData} 
                    school={schoolSettings} 
                    id="certificate-canvas" 
                    onPositionChange={handlePositionChange}
                    onSizeChange={handleSizeChange}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
