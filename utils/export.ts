
/**
 * Utility functions for client-side document export.
 * Relies on window.html2canvas and window.jspdf added in index.html.
 */

declare global {
  interface Window {
    html2canvas: any;
    jspdf: any;
    jsPDF: any;
  }
}

/**
 * Captures a DOM element and downloads it as an image.
 */
export const exportToImage = async (element: HTMLElement, fileName: string): Promise<void> => {
  try {
    const html2canvas = window.html2canvas;
    if (!html2canvas) {
      throw new Error("html2canvas library not loaded");
    }

    const canvas = await html2canvas(element, {
      scale: 3, 
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff'
    });
    
    const image = canvas.toDataURL("image/png");
    const link = document.createElement('a');
    link.download = fileName;
    link.href = image;
    link.click();
  } catch (error) {
    console.error("Failed to export image:", error);
    alert("Export failed. Please check console for details.");
  }
};

/**
 * Captures a DOM element and downloads it as a professional PDF.
 */
export const exportToPdf = async (element: HTMLElement, fileName: string, orientation: 'p' | 'l' = 'l'): Promise<void> => {
  try {
    const html2canvas = window.html2canvas;
    const JsPDFConstructor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;

    if (!html2canvas || !JsPDFConstructor) {
      throw new Error("Required libraries (html2canvas or jsPDF) are not loaded correctly.");
    }

    // Capture the element with optimized settings for PDF
    const canvas = await html2canvas(element, {
      scale: 3, 
      useCORS: true,
      allowTaint: false,
      logging: false,
      backgroundColor: '#ffffff',
      imageTimeout: 20000,
      onclone: async (clonedDoc: Document) => {
        // Ensure all images are fully rendered
        const images = Array.from(clonedDoc.getElementsByTagName('img'));
        await Promise.all(images.map(img => {
          if (img.complete) return Promise.resolve();
          return new Promise(resolve => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        }));
        // Small delay to ensure CSS gradients (ruled lines) are processed
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    });
    
    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    
    const pdf = new JsPDFConstructor({
      orientation: orientation === 'p' ? 'portrait' : 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });
    
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'SLOW');
    pdf.save(fileName);
  } catch (error) {
    console.error("Failed to export PDF:", error);
    alert(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};
