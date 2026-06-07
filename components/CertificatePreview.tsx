
import React, { useState, useLayoutEffect, useRef } from 'react';
import { CertificateData, SchoolSettings } from '../types';
import { Maximize2, Minimize2, Move } from 'lucide-react';

interface Props {
  data: CertificateData;
  school: SchoolSettings;
  id: string;
  onPositionChange?: (key: 'stampPosition' | 'signaturePosition', pos: { x: number, y: number }) => void;
  onSizeChange?: (key: 'stampSize' | 'signatureSize', size: number) => void;
}

const CertificatePreview: React.FC<Props> = ({ data, school, id, onPositionChange, onSizeChange }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [dragItem, setDragItem] = useState<'stamp' | 'signature' | null>(null);
  const [resizingItem, setResizingItem] = useState<'stamp' | 'signature' | null>(null);
  const [hoveredAsset, setHoveredAsset] = useState<'stamp' | 'signature' | null>(null);
  const [initialSize, setInitialSize] = useState(0);
  const [initialPointerX, setInitialPointerX] = useState(0);
  
  const isLeaving = data.certType === 'leaving';
  const width = isLeaving ? 707 : 1000;
  const height = isLeaving ? 1000 : 707;
  const fontScale = data.fontScale || 1.0;

  useLayoutEffect(() => {
    const updateScale = () => {
      if (containerRef.current && containerRef.current.parentElement) {
        const parentWidth = containerRef.current.parentElement.clientWidth;
        const padding = 20; 
        const availableWidth = parentWidth - padding;
        const newScale = Math.min(availableWidth / width, 1.0);
        setScale(newScale);
      }
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current?.parentElement) observer.observe(containerRef.current.parentElement);
    return () => observer.disconnect();
  }, [width]);

  const handlePointerDown = (e: React.PointerEvent, item: 'stamp' | 'signature') => {
    e.stopPropagation();
    setDragItem(item);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleResizeStart = (e: React.PointerEvent, item: 'stamp' | 'signature') => {
    e.stopPropagation();
    setResizingItem(item);
    setInitialSize(item === 'stamp' ? school.stampSize : school.signatureSize);
    setInitialPointerX(e.clientX);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (resizingItem) {
      const deltaX = e.clientX - initialPointerX;
      const newSize = Math.max(40, Math.min(400, initialSize + deltaX));
      if (onSizeChange) onSizeChange(resizingItem === 'stamp' ? 'stampSize' : 'signatureSize', newSize);
      return;
    }
    if (dragItem && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      let x = ((e.clientX - rect.left) / rect.width) * 100;
      let y = ((e.clientY - rect.top) / rect.height) * 100;
      x = Math.max(5, Math.min(95, x));
      y = Math.max(5, Math.min(95, y));
      if (onPositionChange) onPositionChange(dragItem === 'stamp' ? 'stampPosition' : 'signaturePosition', { x, y });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragItem || resizingItem) {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      setDragItem(null);
      setResizingItem(null);
    }
  };

  const updateSize = (key: 'stampSize' | 'signatureSize', delta: number) => {
    if (onSizeChange) {
      const current = key === 'stampSize' ? school.stampSize : school.signatureSize;
      onSizeChange(key, Math.max(40, current + delta));
    }
  };

  const DraggableAssets = () => (
    <>
      <div 
        onPointerDown={(e) => handlePointerDown(e, 'stamp')}
        onPointerUp={handlePointerUp}
        onMouseEnter={() => setHoveredAsset('stamp')}
        onMouseLeave={() => setHoveredAsset(null)}
        className={`absolute cursor-move z-30 group select-none transition-shadow ${dragItem === 'stamp' ? 'ring-2 ring-blue-500 ring-offset-4 rounded' : ''} mix-blend-multiply`}
        style={{ left: `${school.stampPosition.x}%`, top: `${school.stampPosition.y}%`, transform: 'translate(-50%, -50%)', touchAction: 'none' }}
      >
        <div className="relative">
          {school.stamp ? <img src={school.stamp} className="opacity-95 block pointer-events-none" style={{ width: `${school.stampSize}px` }} /> : (
            <div className={`border-[3px] border-blue-700/80 p-3 bg-white/5 flex flex-col items-center justify-center text-blue-800 font-serif shadow-sm pointer-events-none ${school.stampShape === 'round' ? 'rounded-full aspect-square' : 'rotate-[-1deg]'}`} style={{ width: `${school.stampSize}px`, minHeight: school.stampShape === 'round' ? `${school.stampSize}px` : `${school.stampSize * 0.5}px` }}>
              <div className={`border border-blue-700/40 w-full h-full p-2 flex flex-col items-center justify-center text-center ${school.stampShape === 'round' ? 'rounded-full' : ''}`}>
                <p className="text-[10px] font-black uppercase leading-none mb-1 tracking-tighter">{school.name}</p>
                <div className="h-[0.5px] w-4/5 bg-blue-700/30 my-1"></div>
                <p className="text-[6px] font-bold uppercase leading-none opacity-80">{school.location}</p>
              </div>
            </div>
          )}
          <div onPointerDown={(e) => handleResizeStart(e, 'stamp')} className={`absolute -bottom-2 -right-2 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center cursor-nwse-resize no-print transition-opacity shadow-lg z-40 ${hoveredAsset === 'stamp' ? 'opacity-100' : 'opacity-0'}`}><div className="w-2 h-2 border-r-2 border-b-2 border-white rotate-45 mb-1 mr-1" /></div>
        </div>
      </div>
      {school.showSignature && (
        <div onPointerDown={(e) => handlePointerDown(e, 'signature')} onPointerUp={handlePointerUp} onMouseEnter={() => setHoveredAsset('signature')} onMouseLeave={() => setHoveredAsset(null)} className={`absolute cursor-move z-30 group select-none transition-shadow ${dragItem === 'signature' ? 'ring-2 ring-blue-500 ring-offset-4 rounded' : ''} mix-blend-multiply`} style={{ left: `${school.signaturePosition.x}%`, top: `${school.signaturePosition.y}%`, transform: 'translate(-50%, -50%)', touchAction: 'none' }}>
          <div className="relative">
            {school.signature ? <img src={school.signature} className="opacity-95 block pointer-events-none" style={{ width: `${school.signatureSize}px` }} /> : (
              <div className="opacity-20 flex flex-col items-center border-2 border-dashed border-slate-300 p-4 rounded bg-slate-50/50 pointer-events-none" style={{ width: `${school.signatureSize}px` }}><Move className="w-6 h-6 mb-1" /><span className="text-[10px] font-bold uppercase">Signature</span></div>
            )}
            <div onPointerDown={(e) => handleResizeStart(e, 'signature')} className={`absolute -bottom-2 -right-2 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center cursor-nwse-resize no-print transition-opacity shadow-lg z-40 ${hoveredAsset === 'signature' ? 'opacity-100' : 'opacity-0'}`}><div className="w-2 h-2 border-r-2 border-b-2 border-white rotate-45 mb-1 mr-1" /></div>
          </div>
        </div>
      )}
    </>
  );

  const renderLeavingHeritage = () => (
    <div ref={canvasRef} onPointerMove={handlePointerMove} className="relative w-full h-full bg-white flex flex-col p-14 border-[1px] border-slate-900 font-serif text-slate-900 overflow-hidden">
      <div className="relative flex flex-col items-center pt-2 w-full">
        <svg viewBox="0 0 700 120" className="w-full h-auto overflow-visible">
           <path id="headerCurve" d="M 80,105 A 270,90 0 0,1 620,105" fill="transparent" />
           <text className="font-bold fill-[#1e293b] uppercase tracking-tighter" style={{ fontSize: `${(school.name.length > 25 ? 30 : 40) * fontScale}px` }}>
             <textPath xlinkHref="#headerCurve" startOffset="50%" textAnchor="middle" dominantBaseline="middle">{school.name}</textPath>
           </text>
        </svg>
        <div className="flex flex-col items-center z-10 -mt-6">
           <div className="w-20 h-20 mb-0 flex items-center justify-center">
             {school.logo ? <img src={school.logo} className="max-h-full max-w-full" /> : <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">L</div>}
           </div>
           <p className="font-bold text-lg uppercase" style={{ fontSize: `${16 * fontScale}px` }}>{school.location}</p>
           <p className="text-[9px] font-semibold uppercase tracking-[0.4em] text-slate-400 mt-0.5">{school.tagline}</p>
        </div>
      </div>
      <div className="mt-6 mb-8 flex justify-center"><div className="border-[1.5px] border-slate-900 p-0.5"><div className="border-[1.5px] border-slate-900 py-3 px-16 bg-white"><h2 className="text-2xl font-bold tracking-[0.2em] text-center uppercase" style={{ fontSize: `${22 * fontScale}px` }}>School Leaving <br/> Certificate</h2></div></div></div>
      <div className="flex justify-between items-end text-sm mb-8 px-2 border-b border-slate-300 pb-1">
         <div className="flex items-baseline gap-2 min-w-[140px]"><span className="text-[10px] uppercase text-slate-500 font-bold">Adm No.</span><span className="text-xl font-bold">{data.rollNumber}</span></div>
         <div className="flex items-baseline gap-2 min-w-[140px] justify-end"><span className="text-[10px] uppercase text-slate-500 font-bold">Cert No.</span><span className="text-xl font-bold">{data.certificateNumber || '000'}</span></div>
      </div>
      <div className="space-y-4 px-2 flex-1">
         {[
           { label: "Student's Name", value: data.studentName },
           { label: "Father's Name", value: data.parentName },
           { label: "Date of Birth (figures)", value: data.dateOfBirth },
           { label: "Date of Birth (words)", value: data.achievement },
           { label: "Date of Admission", value: data.admissionDate || data.date },
           { label: "Class Recorded", value: data.className },
           { label: "Promotion Status", value: data.promotionStatus || 'PROMOTED' },
         ].map((f, i) => (
           <div key={i} className="flex items-end gap-3 w-full"><span className="text-[12px] font-semibold text-slate-600 mb-0.5">{f.label}</span><div className="flex-1 border-b border-slate-900/30 text-center font-bold uppercase pb-0.5 text-lg">{f.value}</div></div>
         ))}
      </div>
      <div className="mt-auto pt-10 flex items-end justify-between px-2 pb-10">
         <div className="flex items-baseline gap-2"><span className="text-base font-bold uppercase text-slate-600">DATE.</span><span className="text-lg font-bold border-b border-slate-900 px-4 min-w-[150px] text-center">{data.date}</span></div>
         <div className="text-center border-t border-slate-900 pt-2 w-72"><p className="text-xl font-bold uppercase tracking-tighter">Principal & Director</p><p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest">{school.name}</p></div>
      </div>
      <DraggableAssets />
    </div>
  );

  const renderLeavingOfficial = () => (
    <div ref={canvasRef} onPointerMove={handlePointerMove} className="relative w-full h-full bg-white flex flex-col p-10 border-[1px] border-slate-900 font-sans text-slate-900 overflow-hidden">
      <div className="border-[3px] border-slate-900 p-2 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-6">
          <div className="w-24 shrink-0">{school.logo && <img src={school.logo} className="w-full" />}</div>
          <div className="flex-1 text-center px-4">
             <h1 className="text-3xl font-black uppercase leading-tight mb-1" style={{ fontSize: `${28 * fontScale}px` }}>{school.name}</h1>
             <p className="text-xs font-bold text-slate-600 uppercase mb-2">{school.address}</p>
             <div className="h-0.5 bg-slate-900 w-full mb-1"></div>
             <h2 className="text-xl font-bold uppercase bg-slate-900 text-white inline-block px-8 py-1">Leaving Record</h2>
          </div>
          <div className="w-24 shrink-0 text-right font-bold text-xs"><p>FILE NO: {data.fileNumber}</p><p>CERT NO: {data.certificateNumber}</p></div>
        </div>
        <div className="grid grid-cols-2 gap-px bg-slate-900 border border-slate-900 mb-10">
           {[
             { k: "NAME OF STUDENT", v: data.studentName },
             { k: "FATHER'S NAME", v: data.parentName },
             { k: "REGISTRATION NO", v: data.rollNumber },
             { k: "DATE OF BIRTH", v: data.dateOfBirth },
             { k: "DATE OF ENROLLMENT", v: data.admissionDate },
             { k: "CLASS IN WHICH ADMITTED", v: data.className },
             { k: "CLASS AT TIME OF LEAVING", v: data.className },
             { k: "SESSION", v: school.academicYear }
           ].map((pair, idx) => (
             <div key={idx} className="bg-white p-3 flex flex-col"><span className="text-[9px] font-black text-slate-400 mb-1">{pair.k}</span><span className="font-bold text-lg uppercase tracking-tight">{pair.v || "N/A"}</span></div>
           ))}
           <div className="bg-white p-3 col-span-2 flex flex-col"><span className="text-[9px] font-black text-slate-400 mb-1">REASON FOR LEAVING / REMARKS</span><span className="font-bold text-lg uppercase">{data.promotionStatus}</span></div>
        </div>
        <div className="mt-auto flex justify-between items-end p-4">
           <div className="text-center"><p className="text-xl font-bold underline mb-1">{data.date}</p><p className="text-[10px] font-black uppercase">Date of Issue</p></div>
           <div className="text-center w-64 pt-4 border-t-2 border-slate-900"><p className="text-xl font-black uppercase">Authorized Seal</p><p className="text-[10px] font-bold text-slate-500">HEAD OFFICE REGISTRY</p></div>
        </div>
      </div>
      <DraggableAssets />
    </div>
  );

  const renderAcademicPrestige = () => (
    <div ref={canvasRef} onPointerMove={handlePointerMove} className="relative w-full h-full bg-white flex flex-col p-20 font-serif text-slate-900 overflow-hidden items-center text-center">
      {school.logo && <img src={school.logo} className="absolute inset-0 m-auto w-[600px] opacity-[0.03] pointer-events-none" />}
      <div className="w-24 mb-10">{school.logo && <img src={school.logo} className="w-full h-auto" />}</div>
      <h1 className="text-3xl font-light uppercase tracking-[0.5em] mb-2 text-slate-600" style={{ fontSize: `${24 * fontScale}px` }}>{school.name}</h1>
      <div className="w-20 h-[1px] bg-slate-300 mb-12"></div>
      <h2 className="text-6xl font-bold mb-8 text-slate-900 italic" style={{ fontSize: `${54 * fontScale}px` }}>Certificate of Merit</h2>
      <p className="text-xl text-slate-500 font-light mb-10">This prestigious award is proudly presented to</p>
      <h3 className="text-7xl font-bold mb-10 text-slate-900 border-b border-slate-200 inline-block px-12 pb-4" style={{ fontSize: `${64 * fontScale}px` }}>{data.studentName}</h3>
      <p className="max-w-3xl text-2xl text-slate-600 leading-relaxed font-light mb-16">
        For outstanding achievement in <span className="font-bold text-slate-900">{data.achievement || "Academic Performance"}</span> during the academic session of {school.academicYear}.
      </p>
      <div className="mt-auto w-full flex justify-between items-end max-w-4xl pt-10">
        <div className="w-64 border-t border-slate-300 pt-3"><p className="text-lg font-bold">{school.principalName}</p><p className="text-xs text-slate-400 uppercase tracking-widest">{school.principalTitle}</p></div>
        <div className="px-10"><p className="text-lg font-bold">{data.date}</p><p className="text-xs text-slate-400 uppercase">Date issued</p></div>
        <div className="w-64 border-t border-slate-300 pt-3"><p className="text-lg font-bold">Office Registrar</p><p className="text-xs text-slate-400 uppercase tracking-widest">Authentication</p></div>
      </div>
      <DraggableAssets />
    </div>
  );

  const renderAcademicClassic = () => (
    <div ref={canvasRef} onPointerMove={handlePointerMove} className="relative w-full h-full bg-[#fdfbf7] flex flex-col p-12 border-[24px] border-amber-800 overflow-hidden items-center text-center">
      <div className="absolute inset-2 border-2 border-amber-600 opacity-30 pointer-events-none"></div>
      <div className="absolute inset-4 border-[1px] border-amber-600 opacity-20 pointer-events-none"></div>
      <div className="w-20 mb-6">{school.logo && <img src={school.logo} className="h-20 w-auto" />}</div>
      <h1 className="text-4xl font-bold text-amber-900 mb-2" style={{ fontSize: `${32 * fontScale}px` }}>{school.name}</h1>
      <p className="text-sm font-bold text-amber-800 uppercase tracking-widest mb-10">{school.tagline}</p>
      <h2 className="text-6xl font-script text-amber-800 mb-6" style={{ fontSize: `${68 * fontScale}px` }}>Certificate of Achievement</h2>
      <p className="text-xl text-slate-600 mb-6 italic">This is to certify that</p>
      <h3 className="text-5xl font-bold text-slate-900 mb-6 border-b-2 border-amber-200 px-8 pb-1" style={{ fontSize: `${48 * fontScale}px` }}>{data.studentName}</h3>
      <p className="max-w-2xl text-lg text-slate-700 leading-relaxed mb-12">
        Has successfully demonstrated exceptional skills and dedication in <br/>
        <span className="font-bold text-amber-900 text-xl underline">{data.achievement}</span>
      </p>
      <div className="mt-auto w-full flex justify-between items-end px-12">
        <div className="w-48 border-t-2 border-amber-800 pt-2"><p className="font-bold text-sm">{school.principalName}</p><p className="text-[10px] text-slate-500 uppercase tracking-widest">{school.principalTitle}</p></div>
        <div className="pb-4"><p className="text-lg font-bold text-amber-900">{data.date}</p></div>
        <div className="w-48 border-t-2 border-amber-800 pt-2"><p className="text-[10px] text-slate-500 uppercase tracking-widest">Official Seal</p></div>
      </div>
      <DraggableAssets />
    </div>
  );

  const getTemplate = () => {
    switch (data.templateId) {
      case 'leaving_heritage': return renderLeavingHeritage();
      case 'leaving_official': return renderLeavingOfficial();
      case 'academic_classic': return renderAcademicClassic();
      case 'academic_prestige': return renderAcademicPrestige();
      default: return renderLeavingHeritage();
    }
  };

  return (
    <div className="cert-scale-wrapper" ref={containerRef}>
      <div id={id} className="relative bg-white shadow-2xl transition-all duration-300 cert-container overflow-visible" style={{ transform: `scale(${scale})`, width: `${width}px`, minHeight: `${height}px` }}>
        {getTemplate()}
      </div>
    </div>
  );
};

export default CertificatePreview;
