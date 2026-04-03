import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  RotateCcw, 
  Printer, 
  Plus, 
  Trash2, 
  ChevronRight, 
  Layers, 
  Maximize2, 
  Grid, 
  FileText,
  ArrowRightLeft,
  Ruler,
  Square,
  History,
  Settings,
  Triangle,
  Box,
  X,
  CheckCircle2,
  AlertCircle,
  Shapes
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

// Conversion factors relative to Square Feet
const FACTORS = {
  sqft: 1,
  sqmeter: 10.7639,
  hectare: 107639.1,
  decimal: 435.6,
  acre: 43560,
  bigha: 27225,
  katha: 1361.25,
  dhur: 68.0625,
  dhurki: 3.403125,
  furki: 0.17015625,
  gaj: 9
};

type UnitKey = keyof typeof FACTORS;

interface InputRow {
  id: string;
  value: string;
  unit: UnitKey;
}

interface IrregularSection {
  id: string;
  length: string;
  width: string;
}

const UNIT_LABELS: Record<UnitKey, string> = {
  sqft: 'Sq. Feet',
  sqmeter: 'Sq. Meter',
  hectare: 'Hectare',
  decimal: 'Decimal',
  acre: 'Acre',
  bigha: 'Bigha',
  katha: 'Katha',
  dhur: 'Dhur',
  dhurki: 'Dhurki',
  furki: 'Furki',
  gaj: 'Gaj'
};

const UNIT_LABELS_HI: Record<UnitKey, string> = {
  sqft: 'वर्ग फुट',
  sqmeter: 'वर्ग मीटर',
  hectare: 'हेक्टेयर',
  decimal: 'डेसिमल',
  acre: 'एकड़',
  bigha: 'बिघा',
  katha: 'कट्ठा',
  dhur: 'धुर',
  dhurki: 'धुरकी',
  furki: 'फुरकी',
  gaj: 'गज'
};

export default function BhumiMapiTool() {
  const [rows, setRows] = useState<InputRow[]>([
    { id: '1', value: '3.125', unit: 'decimal' }
  ]);
  const [activeTab, setActiveTab] = useState<'converter' | 'area' | 'irregular' | 'triangle' | 'quadrilateral'>('converter');
  
  // Area Calc State
  const [areaInput, setAreaInput] = useState({ length: '', width: '', unit: 'sqft' as UnitKey });
  
  // Irregular State
  const [irregularSections, setIrregularSections] = useState<IrregularSection[]>([
    { id: '1', length: '', width: '' }
  ]);
  const [irregularUnit, setIrregularUnit] = useState<UnitKey>('sqft');

  // Triangle State
  const [triangleInput, setTriangleInput] = useState({ sideA: '', sideB: '', sideC: '', unit: 'sqft' as UnitKey });

  // Quadrilateral State
  const [quadInput, setQuadInput] = useState({ sideA: '', sideB: '', sideC: '', sideD: '', diag: '', unit: 'sqft' as UnitKey });

  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printLanguage, setPrintLanguage] = useState<'hi' | 'en'>('hi');

  const totalSqFt = useMemo(() => {
    if (activeTab === 'converter') {
      return rows.reduce((sum, row) => {
        const val = parseFloat(row.value) || 0;
        return sum + (val * FACTORS[row.unit]);
      }, 0);
    } else if (activeTab === 'area') {
      const l = parseFloat(areaInput.length) || 0;
      const w = parseFloat(areaInput.width) || 0;
      const area = l * w;
      return area * FACTORS[areaInput.unit];
    } else if (activeTab === 'irregular') {
      const area = irregularSections.reduce((sum, sec) => {
        const l = parseFloat(sec.length) || 0;
        const w = parseFloat(sec.width) || 0;
        return sum + (l * w);
      }, 0);
      return area * FACTORS[irregularUnit];
    } else if (activeTab === 'triangle') {
      const a = parseFloat(triangleInput.sideA) || 0;
      const b = parseFloat(triangleInput.sideB) || 0;
      const c = parseFloat(triangleInput.sideC) || 0;
      if (a > 0 && b > 0 && c > 0) {
        const s = (a + b + c) / 2;
        const areaSq = s * (s - a) * (s - b) * (s - c);
        const area = Math.sqrt(Math.abs(areaSq));
        return area * FACTORS[triangleInput.unit];
      }
      return 0;
    } else if (activeTab === 'quadrilateral') {
      const a = parseFloat(quadInput.sideA) || 0;
      const b = parseFloat(quadInput.sideB) || 0;
      const c = parseFloat(quadInput.sideC) || 0;
      const d = parseFloat(quadInput.sideD) || 0;
      const d1 = parseFloat(quadInput.diag) || 0;
      
      let area = 0;
      if (a > 0 && b > 0 && d1 > 0) {
        const s1 = (a + b + d1) / 2;
        area += Math.sqrt(Math.abs(s1 * (s1 - a) * (s1 - b) * (s1 - d1)));
      }
      if (c > 0 && d > 0 && d1 > 0) {
        const s2 = (c + d + d1) / 2;
        area += Math.sqrt(Math.abs(s2 * (s2 - c) * (s2 - d) * (s2 - d1)));
      }
      return area * FACTORS[quadInput.unit];
    }
    return 0;
  }, [rows, activeTab, areaInput, irregularSections, triangleInput, quadInput]);

  const results = useMemo(() => {
    if (totalSqFt === 0) return null;
    return {
      hectare: totalSqFt / FACTORS.hectare,
      sqmeter: totalSqFt / FACTORS.sqmeter,
      decimal: totalSqFt / FACTORS.decimal,
      katha: totalSqFt / FACTORS.katha,
      bigha: totalSqFt / FACTORS.bigha,
      dhur: totalSqFt / FACTORS.dhur,
      dhurki: totalSqFt / FACTORS.dhurki,
      furki: totalSqFt / FACTORS.furki,
      acre: totalSqFt / FACTORS.acre,
      sqft: totalSqFt,
      gaj: totalSqFt / FACTORS.gaj
    };
  }, [totalSqFt]);

  const traditionalBreakdown = useMemo(() => {
    if (totalSqFt === 0) return null;
    
    let remaining = totalSqFt;
    const bigha = Math.floor(remaining / FACTORS.bigha);
    remaining %= FACTORS.bigha;
    
    const katha = Math.floor(remaining / FACTORS.katha);
    remaining %= FACTORS.katha;
    
    const dhur = Math.floor(remaining / FACTORS.dhur);
    remaining %= FACTORS.dhur;

    const parts = [];
    if (bigha > 0) parts.push(`${bigha} बिघा (Bigha)`);
    if (katha > 0) parts.push(`${katha} कट्ठा (Katha)`);
    if (dhur > 0) parts.push(`${dhur} धुर (Dhur)`);
    
    return parts.join(', ') || '0 धुर (Dhur)';
  }, [totalSqFt]);

  const acreDecimalBreakdown = useMemo(() => {
    if (totalSqFt === 0) return null;
    const acre = Math.floor(totalSqFt / FACTORS.acre);
    const decimal = (totalSqFt % FACTORS.acre) / FACTORS.decimal;
    
    const parts = [];
    if (acre > 0) parts.push(`${acre} एकड़ (Acre)`);
    if (decimal > 0) parts.push(`${decimal.toFixed(2)} डेसिमल (Decimal)`);
    
    return parts.join(', ') || '0 डेसिमल (Decimal)';
  }, [totalSqFt]);

  const addRow = () => {
    setRows([...rows, { id: Math.random().toString(), value: '', unit: 'sqft' }]);
  };

  const removeRow = (id: string) => {
    if (rows.length > 1) {
      setRows(rows.filter(r => r.id !== id));
    }
  };

  const updateRow = (id: string, updates: Partial<InputRow>) => {
    setRows(rows.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const addIrregularSection = () => {
    setIrregularSections([...irregularSections, { id: Math.random().toString(), length: '', width: '' }]);
  };

  const removeIrregularSection = (id: string) => {
    if (irregularSections.length > 1) {
      setIrregularSections(irregularSections.filter(s => s.id !== id));
    }
  };

  const updateIrregularSection = (id: string, updates: Partial<IrregularSection>) => {
    setIrregularSections(irregularSections.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const clearData = () => {
    setRows([{ id: '1', value: '', unit: 'sqft' }]);
    setAreaInput({ length: '', width: '', unit: 'sqft' });
    setIrregularSections([{ id: '1', length: '', width: '' }]);
    setIrregularUnit('sqft');
    setTriangleInput({ sideA: '', sideB: '', sideC: '', unit: 'sqft' });
    setQuadInput({ sideA: '', sideB: '', sideC: '', sideD: '', diag: '', unit: 'sqft' });
  };

  const handlePrint = (lang: 'hi' | 'en') => {
    setPrintLanguage(lang);
    setShowPrintModal(false);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20 print:p-0">
      {/* Header Section */}
      <div className="text-center space-y-6 print:hidden">
        <div className="flex flex-col items-center justify-center gap-4">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-blue-200 border border-white/20"
          >
            <Ruler size={32} />
          </motion.div>
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">दुर्गा साइबर मापी</h2>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em]">Expert Land Suite v2.0</p>
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] font-hindi">
          सटीक भूमि मापन <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">एवं गणना विशेषज्ञ।</span>
        </h1>
        <p className="text-slate-500 font-medium max-w-lg mx-auto text-sm font-hindi leading-relaxed">
          भूमि मापन और रूपांतरण के लिए सबसे सटीक और विश्वसनीय उपकरण। <br/>
          <span className="text-slate-400 text-[10px] uppercase tracking-widest font-black">Professional Grade Accuracy</span>
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center sticky top-4 z-30 print:hidden">
        <div className="bg-white/70 backdrop-blur-xl p-2 rounded-[2.5rem] flex flex-wrap justify-center gap-1 border border-white/40 shadow-2xl shadow-slate-200/50">
          {[
            { id: 'converter', label: 'रूपांतरण', icon: ArrowRightLeft },
            { id: 'area', label: 'क्षेत्रफल', icon: Square },
            { id: 'irregular', label: 'अनियमित', icon: Shapes },
            { id: 'triangle', label: 'त्रिभुज', icon: Triangle },
            { id: 'quadrilateral', label: 'चतुर्भुज', icon: Box },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-black transition-all duration-300 font-hindi",
                activeTab === tab.id 
                  ? "bg-blue-600 text-white shadow-xl shadow-blue-200 scale-105" 
                  : "text-slate-500 hover:bg-white hover:text-blue-600"
              )}
            >
              <tab.icon size={16} strokeWidth={2.5} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Input Card */}
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/60 p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600" />
        
        <div className="space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === 'converter' && (
              <motion.div 
                key="converter"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {rows.map((row, index) => (
                  <div 
                    key={row.id}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end group"
                  >
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                        Value {index + 1}
                      </label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-500">
                          <Calculator size={18} />
                        </div>
                        <input
                          type="number"
                          value={row.value}
                          onChange={(e) => updateRow(row.id, { value: e.target.value })}
                          placeholder="0.00"
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 relative">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                        Select Unit
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={row.unit}
                          onChange={(e) => updateRow(row.id, { unit: e.target.value as UnitKey })}
                          className="flex-1 px-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700 appearance-none cursor-pointer"
                        >
                          {Object.entries(UNIT_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                          ))}
                        </select>
                        <div className="absolute right-14 top-[2.6rem] pointer-events-none text-slate-400">
                          <Settings size={18} className="animate-spin-slow" />
                        </div>
                        {rows.length > 1 && (
                          <button 
                            onClick={() => removeRow(row.id)}
                            className="p-4 text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                          >
                            <Trash2 size={20} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={addRow}
                  className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center gap-3 text-slate-500 font-bold hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30 transition-all group"
                >
                  <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-blue-100">
                    <Plus size={14} />
                  </div>
                  Add Another Unit (e.g. Bigha + Katha)
                </button>
              </motion.div>
            )}

            {activeTab === 'area' && (
              <motion.div 
                key="area"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Length</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                        <Ruler size={20} />
                      </div>
                      <input
                        type="number"
                        value={areaInput.length}
                        onChange={(e) => setAreaInput({ ...areaInput, length: e.target.value })}
                        placeholder="0.0"
                        className="w-full pl-12 pr-4 py-5 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/5 transition-all outline-none font-bold text-slate-700 text-lg"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Width</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                        <Ruler size={20} />
                      </div>
                      <input
                        type="number"
                        value={areaInput.width}
                        onChange={(e) => setAreaInput({ ...areaInput, width: e.target.value })}
                        placeholder="0.0"
                        className="w-full pl-12 pr-4 py-5 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:shadow-lg focus:shadow-blue-500/5 transition-all outline-none font-bold text-slate-700 text-lg"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Input Unit</label>
                    <select
                      value={areaInput.unit}
                      onChange={(e) => setAreaInput({ ...areaInput, unit: e.target.value as UnitKey })}
                      className="w-full px-4 py-5 bg-white border-2 border-slate-100 rounded-2xl focus:border-blue-500 transition-all outline-none font-bold text-slate-700 text-lg appearance-none cursor-pointer"
                    >
                      {Object.entries(UNIT_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'irregular' && (
              <motion.div 
                key="irregular"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Irregular Land Sections</h3>
                  <div className="flex items-center gap-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Unit:</label>
                    <select
                      value={irregularUnit}
                      onChange={(e) => setIrregularUnit(e.target.value as UnitKey)}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                      {Object.entries(UNIT_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {irregularSections.map((sec, index) => (
                    <div key={sec.id} className="p-6 border-2 border-slate-50 rounded-[2rem] bg-slate-50/30 space-y-4 relative group">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">Section {index + 1}</span>
                        {irregularSections.length > 1 && (
                          <button onClick={() => removeIrregularSection(sec.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Length</label>
                          <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300">
                              <Ruler size={14} />
                            </div>
                            <input
                              type="number"
                              value={sec.length}
                              onChange={(e) => updateIrregularSection(sec.id, { length: e.target.value })}
                              placeholder="0.0"
                              className="w-full pl-9 pr-3 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-700"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Width</label>
                          <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300">
                              <Ruler size={14} />
                            </div>
                            <input
                              type="number"
                              value={sec.width}
                              onChange={(e) => updateIrregularSection(sec.id, { width: e.target.value })}
                              placeholder="0.0"
                              className="w-full pl-9 pr-3 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-700"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={addIrregularSection}
                  className="w-full py-5 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center gap-3 text-slate-500 font-bold hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30 transition-all"
                >
                  <Maximize2 size={18} />
                  Add Another Section (Teda-Medha Jamin)
                </button>
                <p className="text-[10px] text-slate-400 text-center font-medium">
                  Divide irregular land into rectangular sections and sum them up.
                </p>
              </motion.div>
            )}

            {activeTab === 'triangle' && (
              <motion.div 
                key="triangle"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Triangle Dimensions</h3>
                  <div className="flex items-center gap-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Input Unit:</label>
                    <select
                      value={triangleInput.unit}
                      onChange={(e) => setTriangleInput({ ...triangleInput, unit: e.target.value as UnitKey })}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                      {Object.entries(UNIT_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Side A</label>
                    <input
                      type="number"
                      value={triangleInput.sideA}
                      onChange={(e) => setTriangleInput({ ...triangleInput, sideA: e.target.value })}
                      placeholder="0.0"
                      className="w-full px-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Side B</label>
                    <input
                      type="number"
                      value={triangleInput.sideB}
                      onChange={(e) => setTriangleInput({ ...triangleInput, sideB: e.target.value })}
                      placeholder="0.0"
                      className="w-full px-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Side C</label>
                    <input
                      type="number"
                      value={triangleInput.sideC}
                      onChange={(e) => setTriangleInput({ ...triangleInput, sideC: e.target.value })}
                      placeholder="0.0"
                      className="w-full px-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                    />
                  </div>
                </div>

                {/* Validation Section */}
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <CheckCircle2 size={14} />
                    Validation Rules (Heron's Formula)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { label: 'A + B > C', valid: (parseFloat(triangleInput.sideA) || 0) + (parseFloat(triangleInput.sideB) || 0) > (parseFloat(triangleInput.sideC) || 0) },
                      { label: 'B + C > A', valid: (parseFloat(triangleInput.sideB) || 0) + (parseFloat(triangleInput.sideC) || 0) > (parseFloat(triangleInput.sideA) || 0) },
                      { label: 'A + C > B', valid: (parseFloat(triangleInput.sideA) || 0) + (parseFloat(triangleInput.sideC) || 0) > (parseFloat(triangleInput.sideB) || 0) },
                    ].map((rule, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-100">
                        <span className="text-sm font-bold text-slate-600">{rule.label}</span>
                        {rule.valid ? <CheckCircle2 className="text-emerald-500" size={18} /> : <AlertCircle className="text-red-500" size={18} />}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'quadrilateral' && (
              <motion.div 
                key="quadrilateral"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Quadrilateral Dimensions</h3>
                  <div className="flex items-center gap-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Input Unit:</label>
                    <select
                      value={quadInput.unit}
                      onChange={(e) => setQuadInput({ ...quadInput, unit: e.target.value as UnitKey })}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
                    >
                      {Object.entries(UNIT_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[
                    { label: 'Side A', key: 'sideA' },
                    { label: 'Side B', key: 'sideB' },
                    { label: 'Side C', key: 'sideC' },
                    { label: 'Side D', key: 'sideD' },
                    { label: 'Diagonal', key: 'diag' },
                  ].map((field) => (
                    <div key={field.key} className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{field.label}</label>
                      <input
                        type="number"
                        value={quadInput[field.key as keyof typeof quadInput]}
                        onChange={(e) => setQuadInput({ ...quadInput, [field.key]: e.target.value })}
                        placeholder="0.0"
                        className="w-full px-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white transition-all outline-none font-bold text-slate-700"
                      />
                    </div>
                  ))}
                </div>

                {/* Validation Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Triangle size={14} />
                      Triangle 1 (A, B, Diag)
                    </h4>
                    <div className="space-y-2">
                      {[
                        { label: 'A + B > Diag', valid: (parseFloat(quadInput.sideA) || 0) + (parseFloat(quadInput.sideB) || 0) > (parseFloat(quadInput.diag) || 0) },
                        { label: 'B + Diag > A', valid: (parseFloat(quadInput.sideB) || 0) + (parseFloat(quadInput.diag) || 0) > (parseFloat(quadInput.sideA) || 0) },
                        { label: 'A + Diag > B', valid: (parseFloat(quadInput.sideA) || 0) + (parseFloat(quadInput.diag) || 0) > (parseFloat(quadInput.sideB) || 0) },
                      ].map((rule, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-white rounded-xl border border-slate-100">
                          <span className="text-xs font-bold text-slate-600">{rule.label}</span>
                          {rule.valid ? <CheckCircle2 className="text-emerald-500" size={16} /> : <AlertCircle className="text-red-500" size={16} />}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Triangle size={14} />
                      Triangle 2 (C, D, Diag)
                    </h4>
                    <div className="space-y-2">
                      {[
                        { label: 'C + D > Diag', valid: (parseFloat(quadInput.sideC) || 0) + (parseFloat(quadInput.sideD) || 0) > (parseFloat(quadInput.diag) || 0) },
                        { label: 'D + Diag > C', valid: (parseFloat(quadInput.sideD) || 0) + (parseFloat(quadInput.diag) || 0) > (parseFloat(quadInput.sideC) || 0) },
                        { label: 'C + Diag > D', valid: (parseFloat(quadInput.sideC) || 0) + (parseFloat(quadInput.diag) || 0) > (parseFloat(quadInput.sideD) || 0) },
                      ].map((rule, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-white rounded-xl border border-slate-100">
                          <span className="text-xs font-bold text-slate-600">{rule.label}</span>
                          {rule.valid ? <CheckCircle2 className="text-emerald-500" size={16} /> : <AlertCircle className="text-red-500" size={16} />}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Results Grid */}
      {results && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'hectare', label: 'HECTARE', short: 'Ha', color: 'emerald' },
              { key: 'sqmeter', label: 'SQ. METER', short: 'M²', color: 'indigo' },
              { key: 'decimal', label: 'DECIMAL', short: 'Dec', color: 'blue' },
              { key: 'katha', label: 'KATHA', short: 'Kth', color: 'violet' },
              { key: 'bigha', label: 'BIGHA', short: 'Bgh', color: 'purple' },
              { key: 'dhur', label: 'DHUR', short: 'Dhr', color: 'fuchsia' },
              { key: 'dhurki', label: 'DHURKI', short: 'Drk', color: 'pink' },
              { key: 'furki', label: 'FURKI', short: 'Frk', color: 'rose' },
              { key: 'acre', label: 'ACRE', short: 'Acr', color: 'emerald' },
              { key: 'sqft', label: 'SQ. FEET', short: 'Ft²', color: 'teal' },
              { key: 'gaj', label: 'GAJ', short: 'Gaj', color: 'cyan' },
            ].map((item) => (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all group"
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all group-hover:scale-110",
                  item.color === 'blue' ? "bg-blue-50 text-blue-600" :
                  item.color === 'indigo' ? "bg-indigo-50 text-indigo-600" :
                  item.color === 'violet' ? "bg-violet-50 text-violet-600" :
                  item.color === 'purple' ? "bg-purple-50 text-purple-600" :
                  item.color === 'fuchsia' ? "bg-fuchsia-50 text-fuchsia-600" :
                  item.color === 'pink' ? "bg-pink-50 text-pink-600" :
                  item.color === 'rose' ? "bg-rose-50 text-rose-600" :
                  item.color === 'emerald' ? "bg-emerald-50 text-emerald-600" :
                  item.color === 'teal' ? "bg-teal-50 text-teal-600" :
                  "bg-cyan-50 text-cyan-600"
                )}>
                  <Grid size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-hindi">{UNIT_LABELS_HI[item.key] || item.label}</p>
                  <p className="text-lg font-black text-slate-900">
                    {(results?.[item.key as keyof typeof results] || 0).toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    <span className="text-[10px] font-bold text-slate-400 ml-1.5 font-hindi">{UNIT_LABELS_HI[item.key] || item.short}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Summary Sections */}
          <div className="grid grid-cols-1 gap-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-200/50 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                <Maximize2 size={120} />
              </div>
              
              {/* Status Badge */}
              {(activeTab === 'triangle' || activeTab === 'quadrilateral') && (
                <div className="absolute top-6 right-6 z-20">
                  {(() => {
                    let isValid = true;
                    if (activeTab === 'triangle') {
                      const a = parseFloat(triangleInput.sideA) || 0;
                      const b = parseFloat(triangleInput.sideB) || 0;
                      const c = parseFloat(triangleInput.sideC) || 0;
                      isValid = (a + b > c) && (b + c > a) && (a + c > b);
                    } else if (activeTab === 'quadrilateral') {
                      const a = parseFloat(quadInput.sideA) || 0;
                      const b = parseFloat(quadInput.sideB) || 0;
                      const c = parseFloat(quadInput.sideC) || 0;
                      const d = parseFloat(quadInput.sideD) || 0;
                      const d1 = parseFloat(quadInput.diag) || 0;
                      const t1Valid = (a + b > d1) && (b + d1 > a) && (a + d1 > b);
                      const t2Valid = (c + d > d1) && (d + d1 > c) && (c + d1 > d);
                      isValid = t1Valid && t2Valid;
                    }

                    return (
                      <div className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2",
                        isValid ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
                      )}>
                        <div className={cn("w-2 h-2 rounded-full bg-white animate-pulse")} />
                        {isValid ? "सही परिणाम (Accurate)" : "अनुमानित परिणाम (Approx)"}
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                    <Maximize2 size={24} />
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-wider font-hindi">एकड़ और डेसिमल का विवरण (Acre & Decimal)</h3>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black font-hindi">{acreDecimalBreakdown}</p>
                  {(() => {
                    if (activeTab === 'triangle' || activeTab === 'quadrilateral') {
                      let isValid = true;
                      if (activeTab === 'triangle') {
                        const a = parseFloat(triangleInput.sideA) || 0;
                        const b = parseFloat(triangleInput.sideB) || 0;
                        const c = parseFloat(triangleInput.sideC) || 0;
                        isValid = (a + b > c) && (b + c > a) && (a + c > b);
                      } else if (activeTab === 'quadrilateral') {
                        const a = parseFloat(quadInput.sideA) || 0;
                        const b = parseFloat(quadInput.sideB) || 0;
                        const c = parseFloat(quadInput.sideC) || 0;
                        const d = parseFloat(quadInput.sideD) || 0;
                        const d1 = parseFloat(quadInput.diag) || 0;
                        const t1Valid = (a + b > d1) && (b + d1 > a) && (a + d1 > b);
                        const t2Valid = (c + d > d1) && (d + d1 > c) && (c + d1 > d);
                        isValid = t1Valid && t2Valid;
                      }
                      if (!isValid) return (
                        <p className="text-[10px] font-bold text-white/70 italic flex items-center gap-1">
                          <AlertCircle size={12} />
                          यह परिणाम गणितीय नियमों का पालन किए बिना निकाला गया है
                        </p>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-emerald-600 to-teal-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-emerald-200/50 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                <Ruler size={120} />
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                    <FileText size={24} />
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-wider font-hindi">बिघा, कट्ठा, धुर का विवरण (Traditional Breakdown)</h3>
                </div>
                <p className="text-4xl font-black font-hindi">{traditionalBreakdown}</p>
              </div>
            </motion.div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row gap-4 pt-4 print:hidden">
            <button 
              onClick={clearData}
              className="flex-1 flex items-center justify-center gap-3 py-5 bg-red-50 text-red-600 font-black rounded-2xl hover:bg-red-100 transition-all active:scale-95"
            >
              <RotateCcw size={20} />
              साफ़ करें (Clear Data)
            </button>
            <button 
              onClick={() => setShowPrintModal(true)}
              className="flex-1 flex items-center justify-center gap-3 py-5 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all active:scale-95"
            >
              <Printer size={20} />
              Print / Save PDF
            </button>
          </div>
        </div>
      )}

      {/* Print Language Modal */}
      <AnimatePresence>
        {showPrintModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => setShowPrintModal(false)}
                className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} className="text-slate-400" />
              </button>

              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-4">
                    <Printer size={32} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">Choose Language</h3>
                  <p className="text-slate-500 font-medium">Select the language for your report</p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <button 
                    onClick={() => handlePrint('hi')}
                    className="flex items-center justify-between p-5 bg-slate-50 hover:bg-blue-50 border-2 border-slate-100 hover:border-blue-200 rounded-2xl transition-all group"
                  >
                    <div className="text-left">
                      <p className="text-lg font-black text-slate-900 group-hover:text-blue-600">Hindi (हिंदी)</p>
                      <p className="text-xs text-slate-500">Generate report in Hindi</p>
                    </div>
                    <ChevronRight size={20} className="text-slate-300 group-hover:text-blue-400" />
                  </button>

                  <button 
                    onClick={() => handlePrint('en')}
                    className="flex items-center justify-between p-5 bg-slate-50 hover:bg-blue-50 border-2 border-slate-100 hover:border-blue-200 rounded-2xl transition-all group"
                  >
                    <div className="text-left">
                      <p className="text-lg font-black text-slate-900 group-hover:text-blue-600">English</p>
                      <p className="text-xs text-slate-500">Generate report in English</p>
                    </div>
                    <ChevronRight size={20} className="text-slate-300 group-hover:text-blue-400" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print Layout (Hidden in UI) */}
      <div className="hidden print:block bg-white min-h-screen p-8">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="flex justify-between items-start border-b-2 border-slate-100 pb-8">
            <div className="space-y-2">
              <h1 className="text-4xl font-black text-blue-600">दुर्गा साइबर मापी</h1>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Professional Land Calculation Report</p>
              <p className="text-sm font-bold text-slate-700">पुनपुन ब्लॉक के पास, वीणा मार्केट के अंदर</p>
              <p className="text-sm font-bold text-slate-700">Mob: 9234608097</p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Report Date</p>
              <p className="text-lg font-black text-slate-900">{new Date().toLocaleDateString()}</p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 border-l-4 border-blue-600 pl-4">
              {printLanguage === 'hi' ? 'जमीन की माप का विवरण' : 'Land Measurement Details'}
            </h2>
            
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Input Value</p>
                  <p className="text-xl font-black text-slate-900">
                    {activeTab === 'converter' ? rows.map(r => `${r.value} ${UNIT_LABELS[r.unit]}`).join(' + ') : 
                     activeTab === 'area' ? `${areaInput.length}ft x ${areaInput.width}ft` :
                     activeTab === 'irregular' ? `${irregularSections.length} Sections` :
                     `${triangleInput.sideA}, ${triangleInput.sideB}, ${triangleInput.sideC}`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Area</p>
                  <p className="text-xl font-black text-blue-600">{totalSqFt.toFixed(2)} Sq. Ft</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {results && Object.entries(results).map(([key, val]) => (
                <div key={key} className="p-4 border border-slate-100 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {printLanguage === 'hi' ? (
                      key === 'decimal' ? 'डेसिमल' :
                      key === 'katha' ? 'कट्ठा' :
                      key === 'bigha' ? 'बिघा' :
                      key === 'dhur' ? 'धुर' :
                      key === 'dhurki' ? 'धुरकी' :
                      key === 'furki' ? 'फुरकी' :
                      key === 'acre' ? 'एकड़' :
                      key === 'sqft' ? 'वर्ग फुट' : 'गज'
                    ) : UNIT_LABELS[key as UnitKey]}
                  </p>
                  <p className="text-lg font-black text-slate-900">
                    {(val || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
                <p className="text-xs font-black text-blue-600 uppercase tracking-widest mb-2">
                  {printLanguage === 'hi' ? 'एकड़ और डेसिमल का विवरण' : 'Acre & Decimal Breakdown'}
                </p>
                <p className="text-xl font-black text-blue-900">{acreDecimalBreakdown}</p>
              </div>
              <div className="p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
                <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-2">
                  {printLanguage === 'hi' ? 'बिघा, कट्ठा, धुर का विवरण' : 'Traditional Breakdown'}
                </p>
                <p className="text-xl font-black text-emerald-900">{traditionalBreakdown}</p>
              </div>
            </div>
          </div>

          <div className="pt-20 flex justify-between items-end">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-blue-600">
                <Ruler size={20} />
                <span className="font-black">दुर्गा साइबर मापी</span>
              </div>
              <p className="text-xs text-slate-500">यह रिपोर्ट दुर्गा साइबर मापी द्वारा सटीक गणना के आधार पर तैयार की गई है।</p>
            </div>
            <div className="text-center border-t border-slate-300 pt-2 px-10">
              <p className="text-sm font-bold text-slate-900">हस्ताक्षर</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="text-center space-y-2 pt-10 border-t border-slate-100 print:hidden">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Durga Cyber Mapi</p>
        <p className="text-xs text-slate-400 font-medium">Designed for professionals.</p>
        <p className="text-[10px] text-slate-300">© 2026 Durga Cyber Mapi. All rights reserved.</p>
      </div>
    </div>
  );
}
