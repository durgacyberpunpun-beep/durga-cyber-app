import React, { useState, useCallback, useMemo } from 'react';
import { 
  FilePlus, 
  Trash2, 
  Download, 
  GripVertical, 
  FileText, 
  Image as ImageIcon, 
  X, 
  Settings2,
  Loader2,
  Plus
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent 
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  useSortable,
  rectSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import { PDFPageItem, extractPagesFromPdf, imageToPdfPage, mergeAndCompressPdf } from '../lib/pdf-utils';
import { cn, formatBytes } from '../lib/utils';

// --- Sortable Page Item Component ---
interface SortablePageProps {
  page: PDFPageItem;
  onRemove: (id: string) => void;
}

const SortablePage = ({ page, onRemove }: SortablePageProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative bg-white rounded-xl border border-slate-200 p-3 shadow-sm transition-all hover:shadow-md",
        isDragging && "opacity-50 scale-105 shadow-2xl ring-2 ring-blue-500"
      )}
    >
      <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onRemove(page.id)}
          className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div 
          {...attributes} 
          {...listeners}
          className="w-full aspect-[3/4] bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100 cursor-grab active:cursor-grabbing overflow-hidden"
        >
          {page.previewUrl ? (
            <img src={page.previewUrl} alt="preview" className="w-full h-full object-contain" />
          ) : (
            <div className="flex flex-col items-center text-slate-400">
              <FileText size={32} />
              <span className="text-[10px] font-medium mt-1">Page {page.pageIndex + 1}</span>
            </div>
          )}
        </div>
        
        <div className="w-full">
          <p className="text-[11px] font-medium text-slate-600 truncate w-full text-center">
            {page.fileName}
          </p>
        </div>
      </div>
    </div>
  );
};

export default function PdfMergeTool() {
  const [pages, setPages] = useState<PDFPageItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [targetSize, setTargetSize] = useState<number | null>(null);
  const [sizeUnit, setSizeUnit] = useState<'KB' | 'MB'>('MB');
  const [isMerged, setIsMerged] = useState(false);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [lastDeletedPage, setLastDeletedPage] = useState<{ page: PDFPageItem, index: number } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsProcessing(true);
    const newPages: PDFPageItem[] = [];

    for (const file of acceptedFiles) {
      if (file.type === 'application/pdf') {
        const extracted = await extractPagesFromPdf(file);
        newPages.push(...extracted);
      } else if (file.type.startsWith('image/')) {
        const imgPage = await imageToPdfPage(file);
        newPages.push(imgPage);
      }
    }

    setPages(prev => [...prev, ...newPages]);
    setIsProcessing(false);
    setIsMerged(false);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.jpg', '.jpeg', '.png']
    },
    multiple: true
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setPages((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      setIsMerged(false);
    }
  };

  const removeFile = (fileId: string) => {
    setPages(prev => prev.filter(p => p.fileId !== fileId));
    setIsMerged(false);
    setLastDeletedPage(null);
  };

  const removePage = (id: string) => {
    const index = pages.findIndex(p => p.id === id);
    if (index !== -1) {
      setLastDeletedPage({ page: pages[index], index });
      setPages(prev => prev.filter(p => p.id !== id));
      setIsMerged(false);
    }
  };

  const undoDelete = () => {
    if (lastDeletedPage) {
      setPages(prev => {
        const newPages = [...prev];
        newPages.splice(lastDeletedPage.index, 0, lastDeletedPage.page);
        return newPages;
      });
      setLastDeletedPage(null);
    }
  };

  const handleMerge = async () => {
    if (pages.length === 0) return;
    setIsProcessing(true);
    try {
      const mergedBytes = await mergeAndCompressPdf(pages, targetSize);
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      setMergedBlob(blob);
      setIsMerged(true);
    } catch (error) {
      console.error('Merge failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadPdf = () => {
    if (!mergedBlob) return;
    const url = URL.createObjectURL(mergedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merged_${Date.now()}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalSize = useMemo(() => {
    return pages.reduce((acc, p) => acc + p.originalFile.size, 0);
  }, [pages]);

  const files = useMemo(() => {
    const uniqueFiles = new Map<string, { name: string, size: number, type: string }>();
    pages.forEach(p => {
      if (!uniqueFiles.has(p.fileId)) {
        uniqueFiles.set(p.fileId, { 
          name: p.fileName, 
          size: p.originalFile.size,
          type: p.type
        });
      }
    });
    return Array.from(uniqueFiles.entries());
  }, [pages]);

  return (
    <div className="flex flex-col h-full">
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar: Controls */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="glass rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText size={16} className="text-blue-600" />
                Source Files
              </h2>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Manage your uploads</p>
            </div>
            
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {files.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4">No files uploaded</p>
              ) : (
                files.map(([id, file]) => (
                  <div key={id} className="group flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-all">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="p-1.5 bg-white rounded-lg border border-slate-100">
                        {file.type === 'pdf' ? <FileText size={14} className="text-blue-500" /> : <ImageIcon size={14} className="text-emerald-500" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-700 truncate">{file.name}</p>
                        <p className="text-[9px] font-medium text-slate-400">{formatBytes(file.size)}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeFile(id)}
                      className="p-1.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-6">
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Settings2 size={16} className="text-blue-600" />
                Settings
              </h2>
              <p className="text-xs text-slate-500">Configure your final PDF output</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Target Size (Optional)</label>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                  <input
                    type="number"
                    value={targetSize || ''}
                    onChange={(e) => setTargetSize(e.target.value ? Number(e.target.value) : null)}
                    placeholder="e.g. 5"
                    className="flex-1 bg-transparent border-none px-2 py-1.5 text-sm outline-none"
                  />
                  <div className="h-6 w-px bg-slate-200" />
                  <select
                    value={sizeUnit}
                    onChange={(e) => setSizeUnit(e.target.value as 'KB' | 'MB')}
                    className="bg-transparent border-none px-2 py-1.5 text-sm font-bold text-slate-600 outline-none cursor-pointer"
                  >
                    <option value="KB">KB</option>
                    <option value="MB">MB</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Estimated Size</span>
                  <span className="font-bold text-slate-900">{formatBytes(totalSize)}</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full w-1/3" />
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {!isMerged ? (
                <button
                  onClick={handleMerge}
                  disabled={pages.length === 0 || isProcessing}
                  className={cn(
                    "w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg",
                    pages.length === 0 || isProcessing
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 active:scale-[0.98]"
                  )}
                >
                  {isProcessing ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Plus size={18} />
                  )}
                  Merge PDF
                </button>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={downloadPdf}
                    className="w-full py-3.5 px-4 bg-emerald-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-[0.98]"
                  >
                    <Download size={18} />
                    Download Final PDF
                  </button>
                  <button
                    onClick={() => setIsMerged(false)}
                    className="w-full py-3 px-4 text-slate-500 hover:text-slate-700 text-xs font-bold transition-all"
                  >
                    Edit Pages Again
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Right Content: Page Grid */}
        <section className="lg:col-span-3 space-y-6">
          {/* Upload Area */}
          <div
            {...getRootProps()}
            className={cn(
              "relative border-2 border-dashed rounded-3xl p-12 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer",
              isDragActive 
                ? "border-blue-500 bg-blue-50/50 scale-[0.99]" 
                : "border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50/50"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
              <FilePlus size={32} />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">Add PDF or Images</h3>
              <p className="text-sm text-slate-500 mt-1">Drag files here or click to browse</p>
            </div>
          </div>

          {/* Page Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Pages List
                <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  {pages.length}
                </span>
              </h2>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <GripVertical size={14} />
                Drag to reorder
              </div>
            </div>

            {pages.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400 border border-slate-100 rounded-3xl bg-white/50 border-dashed">
                <FileText size={48} strokeWidth={1} />
                <p className="mt-4 text-sm">No pages added yet</p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={pages.map(p => p.id)}
                  strategy={rectSortingStrategy}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                    <AnimatePresence>
                      {pages.map((page) => (
                        <motion.div
                          key={page.id}
                          layout
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={{ duration: 0.2 }}
                        >
                          <SortablePage 
                            page={page} 
                            onRemove={removePage} 
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </section>
      </main>

      {/* Undo Notification */}
      <AnimatePresence>
        {lastDeletedPage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10 backdrop-blur-xl">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Page Removed</span>
                <span className="text-sm font-medium truncate max-w-[200px]">{lastDeletedPage.page.fileName} (Page {lastDeletedPage.page.pageIndex + 1})</span>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <button
                onClick={undoDelete}
                className="text-blue-400 hover:text-blue-300 font-bold text-sm transition-colors flex items-center gap-2"
              >
                Undo
              </button>
              <button
                onClick={() => setLastDeletedPage(null)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
