
import React, { useState, useCallback } from 'react';
import { SchoolSettings } from '../types';
import { Upload, Image as ImageIcon, Building, Signature, Stamp, Palette, SlidersHorizontal, Loader2, Wand2, Circle, Square } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Props {
  settings: SchoolSettings;
  onUpdate: (settings: SchoolSettings) => void;
}

const SchoolSettingsForm: React.FC<Props> = ({ settings, onUpdate }) => {
  const [isGeneratingStamp, setIsGeneratingStamp] = useState(false);
  const [isGeneratingSignature, setIsGeneratingSignature] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [tolerance, setTolerance] = useState(40);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onUpdate({ ...settings, [name]: value });
  };

  const processImage = useCallback((dataUrl: string, currentTolerance: number = 40): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        let bgR = 0, bgG = 0, bgB = 0;
        const corners = [
          {x: 0, y: 0},
          {x: canvas.width - 1, y: 0},
          {x: 0, y: canvas.height - 1},
          {x: canvas.width - 1, y: canvas.height - 1}
        ];
        
        corners.forEach(corner => {
          const i = (corner.y * canvas.width + corner.x) * 4;
          bgR += data[i];
          bgG += data[i+1];
          bgB += data[i+2];
        });
        
        bgR /= 4; bgG /= 4; bgB /= 4;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const distance = Math.sqrt(
            Math.pow(r - bgR, 2) +
            Math.pow(g - bgG, 2) +
            Math.pow(b - bgB, 2)
          );
          if (distance < currentTolerance) {
            data[i + 3] = 0;
          } else if (distance < currentTolerance + 20) {
            const feather = (distance - currentTolerance) / 20;
            data[i + 3] = Math.floor(feather * 255);
          }
        }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: 'logo' | 'signature' | 'stamp') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File is too large. Please upload an image under 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = async () => {
        setIsProcessing(key);
        const processedImage = await processImage(reader.result as string, tolerance);
        onUpdate({ ...settings, [key]: processedImage });
        setIsProcessing(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateAIStamp = async () => {
    if (!settings.name) {
      alert("Please enter a School Name first.");
      return;
    }

    setIsGeneratingStamp(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const shape = settings.stampShape || 'rectangle';
      
      const prompt = `Generate an authentic, high-fidelity professional rubber institutional stamp for '${settings.name}'. 
      SHAPE: ${shape === 'round' ? 'A perfect circular seal with outer double-line border.' : 'A sharp-cornered rectangular frame with double-line border.'}
      CONTENT:
      - Main: '${settings.name}' centered in a bold, weathered institutional serif font.
      - Details: '${settings.location}' in a smaller, elegant font at the bottom inner edge.
      STYLE:
      - Color: Deep rich Navy Blue ink (#000080).
      - Texture: Distressed, aged rubber stamp look with realistic ink bleed, slightly grainy/salty texture, and intentional imperfect/chipped edges for realism.
      - PADDING: Text MUST have generous internal padding from all borders (at least 20-25% whitespace) so text doesn't touch the edges.
      - Background: SOLID PURE WHITE (#FFFFFF) only. No shadows, no gradients.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64Data = `data:image/png;base64,${part.inlineData.data}`;
            const transparentImage = await processImage(base64Data, tolerance);
            onUpdate({ ...settings, stamp: transparentImage });
            break;
          }
        }
      }
    } catch (error: any) {
      console.error("AI Stamp Generation failed:", error);
    } finally {
      setIsGeneratingStamp(false);
    }
  };

  const generateAISignature = async () => {
    setIsGeneratingSignature(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `A professional, elegant hand-drawn cursive signature of an academic director. Ink: Dark blue fountain pen ink. Texture: Smooth, realistic variable-pressure strokes. Background: SOLID PURE WHITE (#FFFFFF). No extra elements.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64Data = `data:image/png;base64,${part.inlineData.data}`;
            const transparentImage = await processImage(base64Data, tolerance);
            onUpdate({ ...settings, signature: transparentImage });
            break;
          }
        }
      }
    } catch (error) {
      console.error("AI Signature Generation failed:", error);
    } finally {
      setIsGeneratingSignature(false);
    }
  };

  const inputClasses = "w-full px-4 py-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 transition placeholder:text-slate-400 shadow-sm";

  return (
    <div className="space-y-8 pb-12">
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-600" />
            School Information
          </h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">School Name</label>
            <input type="text" name="name" value={settings.name} onChange={handleInputChange} className={inputClasses} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">Tagline</label>
            <input type="text" name="tagline" value={settings.tagline} onChange={handleInputChange} className={inputClasses} />
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-bold text-slate-600 uppercase">Address / Location</label>
            <input type="text" name="address" value={settings.address} onChange={handleInputChange} className={inputClasses} />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Palette className="w-5 h-5 text-amber-500" />
            Branding & Style
          </h3>
          <div className="flex items-center gap-3 bg-white px-4 py-1.5 rounded-full border border-slate-200 shadow-sm">
             <SlidersHorizontal className="w-4 h-4 text-slate-400" />
             <label className="text-[10px] font-bold text-slate-500 uppercase">Sensitivity</label>
             <input type="range" min="10" max="150" value={tolerance} onChange={(e) => setTolerance(parseInt(e.target.value))} className="w-24 h-1.5 accent-blue-600" />
          </div>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 uppercase">Official Logo</label>
            <div className="relative group h-32 w-full bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center overflow-hidden">
              {isProcessing === 'logo' ? <Loader2 className="w-6 h-6 animate-spin text-blue-500" /> : settings.logo ? <img src={settings.logo} className="max-h-full max-w-full p-2 object-contain" /> : <ImageIcon className="w-8 h-8 text-slate-300" />}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                <label className="cursor-pointer bg-white text-slate-900 px-3 py-1 rounded-full text-[10px] font-bold">
                  Upload <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-600 uppercase">Official Stamp</label>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => onUpdate({...settings, stampShape: 'rectangle'})}
                  className={`p-1 rounded transition ${settings.stampShape === 'rectangle' ? 'bg-blue-100 text-blue-600' : 'text-slate-400'}`}
                ><Square className="w-3 h-3" /></button>
                <button 
                  onClick={() => onUpdate({...settings, stampShape: 'round'})}
                  className={`p-1 rounded transition ${settings.stampShape === 'round' ? 'bg-blue-100 text-blue-600' : 'text-slate-400'}`}
                ><Circle className="w-3 h-3" /></button>
              </div>
            </div>
            <div className="relative group h-32 w-full bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center overflow-hidden">
              {isProcessing === 'stamp' || isGeneratingStamp ? <Loader2 className="w-6 h-6 animate-spin text-amber-500" /> : settings.stamp ? <img src={settings.stamp} className="max-h-full max-w-full p-2 object-contain" /> : <Stamp className="w-8 h-8 text-slate-300" />}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                <label className="cursor-pointer bg-white text-slate-900 px-3 py-1 rounded-full text-[10px] font-bold">
                  Upload <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'stamp')} />
                </label>
                <button onClick={generateAIStamp} className="bg-amber-500 text-white px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                   <Wand2 className="w-3 h-3" /> AI Gen
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-600 uppercase">Director Signature</label>
            <div className="relative group h-32 w-full bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center overflow-hidden">
              {isProcessing === 'signature' || isGeneratingSignature ? <Loader2 className="w-6 h-6 animate-spin text-blue-500" /> : settings.signature ? <img src={settings.signature} className="max-h-full max-w-full p-2 object-contain" /> : <Signature className="w-8 h-8 text-slate-300" />}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                <label className="cursor-pointer bg-white text-slate-900 px-3 py-1 rounded-full text-[10px] font-bold">
                  Upload <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'signature')} />
                </label>
                <button onClick={generateAISignature} className="bg-blue-600 text-white px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
                  <Wand2 className="w-3 h-3" /> AI Gen
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SchoolSettingsForm;
