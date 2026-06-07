
import React from 'react';
import { CertificateData } from '../types';
import { User, Type } from 'lucide-react';

interface Props {
  data: CertificateData;
  onChange: (data: CertificateData) => void;
}

const CertificateEditor: React.FC<Props> = ({ data, onChange }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
  };

  const handleFontScaleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...data, fontScale: parseFloat(e.target.value) });
  };

  const inputClasses = "w-full px-3 py-1.5 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 text-slate-900 outline-none transition text-sm font-medium";

  const isLeaving = data.certType === 'leaving';

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <User className="w-3 h-3 text-blue-500" />
            Person Details
          </h3>
          <div className="flex items-center gap-2 px-2 py-1 bg-slate-50 rounded-lg border border-slate-200">
            <Type className="w-3 h-3 text-slate-400" />
            <input 
              type="range" 
              min="0.7" 
              max="1.3" 
              step="0.05" 
              value={data.fontScale || 1.0} 
              onChange={handleFontScaleChange}
              className="w-16 h-1.5 accent-blue-600 cursor-pointer"
            />
          </div>
        </div>
        
        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
          <input type="text" name="studentName" value={data.studentName} onChange={handleChange} className={inputClasses} placeholder="Enter name..." />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Father's Name</label>
            <input type="text" name="parentName" value={data.parentName} onChange={handleChange} className={inputClasses} />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Date of Birth</label>
            <input type="date" name="dateOfBirth" value={data.dateOfBirth} onChange={handleChange} className={inputClasses} />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{isLeaving ? 'Adm. Date' : 'Issue Date'}</label>
            <input type="date" name={isLeaving ? 'admissionDate' : 'date'} value={isLeaving ? (data.admissionDate || '') : data.date} onChange={handleChange} className={inputClasses} />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{isLeaving ? 'Adm. No.' : 'Roll No.'}</label>
            <input type="text" name="rollNumber" value={data.rollNumber} onChange={handleChange} className={inputClasses} />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Class/Dept</label>
            <input type="text" name="className" value={data.className} onChange={handleChange} className={inputClasses} />
          </div>

          {isLeaving && (
            <>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Cert No.</label>
                <input type="text" name="certificateNumber" value={data.certificateNumber || ''} onChange={handleChange} className={inputClasses} />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">File No.</label>
                <input type="text" name="fileNumber" value={data.fileNumber || ''} onChange={handleChange} className={inputClasses} />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Promotion Status</label>
                <input type="text" name="promotionStatus" value={data.promotionStatus || ''} onChange={handleChange} className={inputClasses} />
              </div>
            </>
          )}

          <div className="col-span-2 space-y-1">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{isLeaving ? 'DOB in Words' : 'Achievement Summary'}</label>
            <textarea name="achievement" value={data.achievement} onChange={handleChange} className={inputClasses + " h-16 resize-none"} />
          </div>
        </div>
        {!isLeaving && (
           <div className="space-y-1 pt-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Date Issued</label>
            <input type="date" name="date" value={data.date} onChange={handleChange} className={inputClasses} />
           </div>
        )}
      </div>
    </div>
  );
};

export default CertificateEditor;
