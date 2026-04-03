import { PDFDocument, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';

// Set up the worker for pdfjs-dist v3.11.174
// Using the legacy build to avoid ESM dynamic import issues in some environments
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js';

export interface PDFPageItem {
  id: string;
  fileId: string;
  pageIndex: number;
  fileName: string;
  type: 'pdf' | 'image';
  previewUrl: string;
  originalFile: File;
}

export async function extractPagesFromPdf(file: File): Promise<PDFPageItem[]> {
  const arrayBuffer = await file.arrayBuffer();
  
  // Load for metadata/extraction with pdf-lib
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();
  
  // Load for rendering with pdfjs-dist
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  
  const pages: PDFPageItem[] = [];

  for (let i = 0; i < pageCount; i++) {
    const pageNum = i + 1;
    const page = await pdf.getPage(pageNum);
    
    // Render page to canvas for preview
    const viewport = page.getViewport({ scale: 0.5 }); // Lower scale for thumbnails
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (context) {
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;
      
      const previewUrl = canvas.toDataURL('image/jpeg', 0.7);
      
      pages.push({
        id: `${file.name}-${i}-${Math.random().toString(36).substr(2, 9)}`,
        fileId: file.name,
        pageIndex: i,
        fileName: file.name,
        type: 'pdf',
        previewUrl: previewUrl,
        originalFile: file,
      });
    }
  }
  return pages;
}

export async function imageToPdfPage(file: File): Promise<PDFPageItem> {
  return {
    id: `${file.name}-${Math.random().toString(36).substr(2, 9)}`,
    fileId: file.name,
    pageIndex: 0,
    fileName: file.name,
    type: 'image',
    previewUrl: URL.createObjectURL(file),
    originalFile: file,
  };
}

export async function mergeAndCompressPdf(
  pages: PDFPageItem[],
  targetSizeMb: number | null
): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  for (const pageItem of pages) {
    if (pageItem.type === 'pdf') {
      const arrayBuffer = await pageItem.originalFile.arrayBuffer();
      const donorPdf = await PDFDocument.load(arrayBuffer);
      const [copiedPage] = await mergedPdf.copyPages(donorPdf, [pageItem.pageIndex]);
      mergedPdf.addPage(copiedPage);
    } else {
      const imageBytes = await pageItem.originalFile.arrayBuffer();
      let image;
      
      // Basic compression: if targetSize is set, we could potentially resize the image here.
      // For now, we'll embed as is, but we could use a canvas to resize if needed.
      
      if (pageItem.originalFile.type === 'image/jpeg') {
        image = await mergedPdf.embedJpg(imageBytes);
      } else if (pageItem.originalFile.type === 'image/png') {
        image = await mergedPdf.embedPng(imageBytes);
      } else {
        continue;
      }

      const page = mergedPdf.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });
    }
  }

  // Basic "compression" by re-encoding if target size is set.
  // Real PDF compression is complex, but we can try to reduce image quality if we had more control.
  // For now, we'll just return the merged PDF.
  return await mergedPdf.save();
}
