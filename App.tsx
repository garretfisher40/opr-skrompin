
import React, { useState, useRef, useEffect } from 'react';
import { 
  FileDown, 
  Printer, 
  Plus, 
  Trash2, 
  FileText, 
  CloudUpload,
  CheckCircle,
  RotateCcw,
  Info,
  X
} from 'lucide-react';
import { OPRData } from './types';

const LOGO_SEKOLAH = "https://i.postimg.cc/vxcg6FgY/LOGO_SEKOLAH_VECTOR.png";
const LOGO_TS25 = "https://i.postimg.cc/CB6d0PP1/TS25_VECTOR.png";
const DRIVE_LINK = "https://drive.google.com/drive/folders/1Gad5wYgAfOET9vytwZdi5CH7CTGLggdH?usp=drive_link";

const INITIAL_STATE: OPRData = {
  namaProgram: '',
  anjuran: '',
  tarikh: '',
  masa: '',
  tempat: '',
  sasaran: '',
  objektif: '',
  aktiviti: '',
  kekuatan: '',
  kelemahan: '',
  intervensi: '',
  disediakanOleh: '',
  images: []
};

const App: React.FC = () => {
  const [data, setData] = useState<OPRData>(() => {
    const saved = localStorage.getItem('opr_data');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('opr_data', JSON.stringify(data));
  }, [data]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = 6 - data.images.length;
    const filesToProcess = (Array.from(files) as File[]).slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setData(prev => ({
          ...prev,
          images: [...prev.images, reader.result as string].slice(0, 6)
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    if (window.confirm("Adakah anda pasti mahu mengosongkan semua input?")) {
      setData(INITIAL_STATE);
      localStorage.removeItem('opr_data');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleGeneratePDF = async () => {
    if (!previewRef.current) return;
    setIsGenerating(true);

    try {
      const { jsPDF } = (window as any).jspdf;
      const html2canvas = (window as any).html2canvas;

      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`OPR_${data.namaProgram.replace(/\s+/g, '_') || 'SK_ROMPIN'}.pdf`);
    } catch (err) {
      console.error("PDF generation failed", err);
      alert("Gagal menjana PDF. Sila cuba lagi.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header Bar */}
      <header className="bg-[#1e272e] text-white px-6 py-4 flex flex-col md:flex-row justify-between items-center sticky top-0 z-50 shadow-lg border-b border-blue-900">
        <div className="flex items-center gap-3 mb-4 md:mb-0">
          <div className="bg-blue-600 p-2 rounded-lg">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Sistem Penjana OPR Digital</h1>
            <p className="text-[10px] text-blue-300 uppercase tracking-widest font-semibold">SK Rompin, Negeri Sembilan</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setShowGuide(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded flex items-center gap-2 transition-all font-medium text-sm shadow-sm"
          >
            <Info size={16} /> Panduan
          </button>
          <button 
            onClick={resetForm}
            className="bg-gray-700 hover:bg-red-600 text-white px-3 py-2 rounded flex items-center gap-2 transition-all font-medium text-sm shadow-sm"
            title="Kosongkan Borang"
          >
            <RotateCcw size={16} /> Reset
          </button>
          <button 
            onClick={handleGeneratePDF}
            disabled={isGenerating}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-4 py-2 rounded flex items-center gap-2 transition-all font-medium shadow-sm"
          >
            {isGenerating ? 'Menjana...' : <><FileDown size={18} /> Muat Turun PDF</>}
          </button>
          <button 
            onClick={handlePrint}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded flex items-center gap-2 transition-all font-medium shadow-sm"
          >
            <Printer size={18} /> Cetak
          </button>
          <a 
            href={DRIVE_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded flex items-center gap-2 transition-all font-medium shadow-sm"
          >
            <CloudUpload size={18} /> Google Drive
          </a>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex flex-1 overflow-hidden bg-[#2d3436]">
        {/* Left Side: Input Panel */}
        <div className="w-full md:w-1/3 lg:w-[450px] bg-white overflow-y-auto p-6 shadow-2xl border-r border-gray-200">
          <h2 className="text-2xl font-bold text-blue-900 mb-1 uppercase">Maklumat Aktiviti</h2>
          <div className="h-1 w-20 bg-orange-400 mb-6 rounded"></div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Program / Aktiviti</label>
              <input 
                name="namaProgram"
                value={data.namaProgram}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm outline-none"
                placeholder="Contoh: Mesyuarat Agung PIBG"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Tarikh</label>
                <input 
                  name="tarikh"
                  value={data.tarikh}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none"
                  placeholder="24 Mei 2024"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Masa</label>
                <input 
                  name="masa"
                  value={data.masa}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none"
                  placeholder="8:00 Pagi"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Tempat</label>
                <input 
                  name="tempat"
                  value={data.tempat}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none"
                  placeholder="Dewan Budiman"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Anjuran</label>
                <input 
                  name="anjuran"
                  value={data.anjuran}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none"
                  placeholder="Panitia BM"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Sasaran</label>
              <input 
                name="sasaran"
                value={data.sasaran}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none"
                placeholder="Murid Tahap 2"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Objektif Aktiviti</label>
              <textarea 
                name="objektif"
                value={data.objektif}
                onChange={handleInputChange}
                rows={3}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none resize-none"
                placeholder="Nyatakan tujuan utama program..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Ringkasan Aktiviti</label>
              <textarea 
                name="aktiviti"
                value={data.aktiviti}
                onChange={handleInputChange}
                rows={3}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none resize-none"
                placeholder="Apa yang berlaku semasa program..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Kekuatan</label>
                <textarea 
                  name="kekuatan"
                  value={data.kekuatan}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none resize-none"
                  placeholder="Perkara yang baik..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Kelemahan</label>
                <textarea 
                  name="kelemahan"
                  value={data.kelemahan}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none resize-none"
                  placeholder="Kekurangan program..."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Intervensi / Penambahbaikan</label>
              <textarea 
                name="intervensi"
                value={data.intervensi}
                onChange={handleInputChange}
                rows={2}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none resize-none"
                placeholder="Langkah atasi kelemahan..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Disediakan Oleh</label>
              <input 
                name="disediakanOleh"
                value={data.disediakanOleh}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-blue-500 transition-all text-sm outline-none"
                placeholder="Nama penuh guru"
              />
            </div>

            <div className="pt-4 border-t border-gray-100">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex justify-between">
                <span>Gambar Aktiviti (Maks 6)</span>
                <span className={data.images.length === 6 ? "text-red-500" : "text-blue-500"}>
                  {data.images.length}/6
                </span>
              </label>
              
              <div className="grid grid-cols-3 gap-2 mb-3">
                {data.images.map((img, idx) => (
                  <div key={idx} className="relative aspect-video rounded border border-gray-200 overflow-hidden group bg-gray-50">
                    <img src={img} alt={`upload-${idx}`} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
                {data.images.length < 6 && (
                  <label className="flex flex-col items-center justify-center aspect-video rounded border-2 border-dashed border-gray-300 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group">
                    <Plus size={20} className="text-gray-400 group-hover:text-blue-500" />
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      className="hidden" 
                    />
                  </label>
                )}
              </div>
            </div>

            <button 
              onClick={handleGeneratePDF}
              disabled={isGenerating}
              className="w-full bg-[#27ae60] hover:bg-[#219150] text-white py-4 rounded-lg font-bold text-lg shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2 mb-10"
            >
              {isGenerating ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <><CheckCircle size={22} /> JANA LAPORAN PDF</>}
            </button>
          </div>
        </div>

        {/* Right Side: Live Preview Panel */}
        <div className="flex-1 bg-[#2d3436] p-10 overflow-y-auto flex justify-center items-start print:p-0">
          <div id="opr-content" ref={previewRef} className="a4-container">
            {/* Header Section */}
            <div className="flex justify-between items-center mb-6">
              <img src={LOGO_SEKOLAH} alt="Logo Sekolah" className="h-20 w-auto" />
              <div className="text-center">
                <h3 className="text-sm font-bold uppercase">Kementerian Pendidikan Malaysia</h3>
                <h2 className="text-lg font-bold uppercase leading-tight">Sekolah Kebangsaan Rompin</h2>
                <p className="text-[11px] leading-tight">Jalan Besar Rompin, 73500 Rompin, Negeri Sembilan.</p>
              </div>
              <img src={LOGO_TS25} alt="Logo TS25" className="h-20 w-auto" />
            </div>

            {/* Title Bar */}
            <div className="bg-[#1e272e] text-white text-center py-1.5 font-bold text-sm uppercase mb-4 tracking-wide border-y-2 border-blue-900">
              Laporan One Page Report (OPR)
            </div>

            {/* Details Table */}
            <table className="w-full border-collapse border border-gray-400 text-xs mb-6">
              <tbody>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold w-1/4 uppercase">Nama Program</td>
                  <td className="border border-gray-400 p-1.5 font-medium">{data.namaProgram || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Tarikh / Masa</td>
                  <td className="border border-gray-400 p-1.5">{data.tarikh || '-'} / {data.masa || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Tempat / Anjuran</td>
                  <td className="border border-gray-400 p-1.5">{data.tempat || '-'} / {data.anjuran || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Sasaran</td>
                  <td className="border border-gray-400 p-1.5">{data.sasaran || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Objektif</td>
                  <td className="border border-gray-400 p-1.5 whitespace-pre-wrap">{data.objektif || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Aktiviti</td>
                  <td className="border border-gray-400 p-1.5 whitespace-pre-wrap h-20 align-top">{data.aktiviti || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Kekuatan</td>
                  <td className="border border-gray-400 p-1.5 whitespace-pre-wrap">{data.kekuatan || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Kelemahan</td>
                  <td className="border border-gray-400 p-1.5 whitespace-pre-wrap">{data.kelemahan || '-'}</td>
                </tr>
                <tr>
                  <td className="border border-gray-400 bg-gray-100 p-1.5 font-bold uppercase">Intervensi</td>
                  <td className="border border-gray-400 p-1.5 whitespace-pre-wrap">{data.intervensi || '-'}</td>
                </tr>
              </tbody>
            </table>

            {/* Images Grid Section */}
            <div className="mb-4">
              <h4 className="text-[10px] font-bold uppercase border-l-4 border-blue-900 pl-2 mb-2">Lampiran Gambar Aktiviti</h4>
              <div className="grid grid-cols-3 gap-2">
                {[...Array(6)].map((_, idx) => (
                  <div key={idx} className="aspect-[4/3] bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden rounded shadow-sm">
                    {data.images[idx] ? (
                      <img src={data.images[idx]} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-[8px] text-gray-300 flex flex-col items-center">
                        <Plus size={12} />
                        <span>Gambar {idx + 1}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Section */}
            <div className="absolute bottom-10 right-10 text-right">
              <p className="text-[9px] italic mb-8">Disediakan oleh:</p>
              <div className="border-b border-black w-48 ml-auto"></div>
              <p className="text-[10px] font-bold uppercase mt-1">({data.disediakanOleh || '...........................................'})</p>
              <p className="text-[8px] text-gray-500 mt-0.5">Penjana OPR Digital SK Rompin</p>
            </div>
          </div>
        </div>
      </main>

      {/* Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2">
                <Info size={18} /> Panduan Penggunaan
              </h3>
              <button onClick={() => setShowGuide(false)} className="hover:bg-blue-700 p-1 rounded">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex gap-4">
                <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold">1</div>
                <p className="text-sm text-gray-700">Isi semua maklumat aktiviti pada panel sebelah kiri.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold">2</div>
                <p className="text-sm text-gray-700">Muat naik sehingga 6 keping gambar aktiviti yang berkaitan.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold">3</div>
                <p className="text-sm text-gray-700">Klik butang <strong>"JANA LAPORAN PDF"</strong> untuk memuat turun fail OPR anda.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center shrink-0 font-bold">4</div>
                <p className="text-sm text-gray-700">Setelah fail disimpan, klik butang <strong>"Google Drive"</strong> untuk memuat naik fail ke folder rasmi sekolah.</p>
              </div>
              <div className="bg-orange-50 p-3 rounded border border-orange-200 text-xs text-orange-800 italic">
                Nota: Data anda disimpan secara automatik dalam pelayar ini. Klik butang Reset untuk mula baru.
              </div>
            </div>
            <div className="p-4 bg-gray-50 text-center">
              <button 
                onClick={() => setShowGuide(false)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-all"
              >
                Faham & Mula
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
