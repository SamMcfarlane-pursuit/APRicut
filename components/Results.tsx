import React, { useState, useEffect } from 'react';
import { AnalysisResult, Fee } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { 
  AlertTriangle, CheckCircle, Copy, Download, Share2, 
  TrendingDown, ShieldCheck, DollarSign, Calculator, ChevronDown, ChevronUp, MessageSquarePlus
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ResultsProps {
  data: AnalysisResult;
  onReset: () => void;
}

const Results: React.FC<ResultsProps> = ({ data, onReset }) => {
  const [copied, setCopied] = useState(false);
  const [showManualCompare, setShowManualCompare] = useState(false);
  const [manualRate, setManualRate] = useState<number | ''>('');
  const [countUp, setCountUp] = useState(0);
  const [animationComplete, setAnimationComplete] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Manual compare calculation
  const calculatedSavings = (() => {
    const loanAmount = data.loanDetails.totalAmountFinanced;
    const term = data.loanDetails.termMonths;
    const currentRate = data.loanDetails.apr / 100 / 12;
    
    const comparisonRateVal = manualRate !== '' ? (manualRate as number) : data.marketComparison.fairApr;
    const comparisonRate = comparisonRateVal / 100 / 12;
    
    // Helper for PMT
    const pmt = (p: number, r: number, n: number) => {
        if (r === 0) return p / n;
        return p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    }

    const currentMonthly = pmt(loanAmount, currentRate, term);
    const newMonthly = pmt(loanAmount, comparisonRate, term);
    
    const monthlySave = currentMonthly - newMonthly;
    const totalInterestSave = monthlySave * term;
    
    // Add avoidable fees to total savings
    const avoidableFees = data.fees
      .filter(f => f.category === 'Red')
      .reduce((sum, f) => sum + f.amount, 0);

    return {
      currentMonthly,
      newMonthly,
      monthly: Math.max(0, monthlySave),
      totalInterest: Math.max(0, totalInterestSave),
      total: Math.max(0, totalInterestSave + avoidableFees)
    };
  })();

  useEffect(() => {
    // Animate the savings number
    const target = calculatedSavings.total;
    const duration = 1500;
    const steps = 60;
    const stepValue = target / steps;
    let current = 0;
    
    setAnimationComplete(false);
    
    const timer = setInterval(() => {
      current += stepValue;
      if (current >= target) {
        setCountUp(target);
        setAnimationComplete(true);
        clearInterval(timer);
      } else {
        setCountUp(current);
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [calculatedSavings.total]);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(data.negotiationScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'APRicut Savings',
        text: `I just found $${Math.round(calculatedSavings.total)} in potential savings on my auto loan with APRicut!`,
        url: window.location.href,
      });
    } else {
      alert("Sharing available on mobile devices.");
    }
  };

  const handleStorySubmit = () => {
     window.open("https://forms.google.com/placeholder", "_blank");
  };

  const handleDownloadPDF = () => {
    setIsGeneratingPdf(true);
    
    try {
      const doc = new jsPDF();
      
      // Branding / Header
      doc.setFontSize(22);
      doc.setTextColor(234, 88, 12); // Apricot-600
      doc.text("APRicut", 14, 20);
      
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42); // Slate-900
      doc.text("Contract Audit Report", 14, 28);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 34);

      // Potential Savings Highlight
      doc.setFontSize(14);
      doc.setTextColor(22, 163, 74); // Green-600
      doc.setFont("helvetica", "bold");
      doc.text(`Total Potential Savings: $${Math.round(calculatedSavings.total).toLocaleString()}`, 14, 44);

      // Executive Summary
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      const summaryLines = doc.splitTextToSize(`Summary: ${data.summary}`, 180);
      doc.text(summaryLines, 14, 54);

      let finalY = 54 + (summaryLines.length * 5) + 5;

      // Loan Details Table
      doc.setFontSize(13);
      doc.setTextColor(234, 88, 12);
      doc.text("Loan Details", 14, finalY);
      
      autoTable(doc, {
        startY: finalY + 3,
        head: [['Item', 'Value']],
        body: [
            ['Lender', data.loanDetails.lenderName],
            ['APR', `${data.loanDetails.apr}%`],
            ['Term', `${data.loanDetails.termMonths} months`],
            ['Monthly Payment', `$${data.loanDetails.monthlyPayment}`],
            ['Total Financed', `$${data.loanDetails.totalAmountFinanced.toLocaleString()}`],
            ['Total Interest (Est.)', `$${data.loanDetails.totalInterest.toLocaleString()}`],
        ],
        theme: 'striped',
        headStyles: { fillColor: [234, 88, 12] },
        styles: { fontSize: 10 }
      });
      
      // @ts-ignore
      finalY = doc.lastAutoTable.finalY + 12;

      // Fee Breakdown Table
      doc.setFontSize(13);
      doc.setTextColor(234, 88, 12);
      doc.text("Fee Breakdown", 14, finalY);

      const feeRows = [...data.fees]
        .sort((a, b) => {
          const p = { 'Red': 0, 'Yellow': 1, 'Green': 2 };
          return p[a.category as keyof typeof p] - p[b.category as keyof typeof p];
        })
        .map(fee => [
          fee.name,
          `$${fee.amount.toLocaleString()}`,
          fee.category.toUpperCase(),
          fee.description
      ]);

      autoTable(doc, {
        startY: finalY + 3,
        head: [['Fee Name', 'Amount', 'Category', 'Description']],
        body: feeRows,
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [15, 23, 42] }, // Slate 900
        columnStyles: {
            0: { cellWidth: 40 }, 
            1: { cellWidth: 25, halign: 'right' }, 
            2: { cellWidth: 25, fontStyle: 'bold' },
            3: { cellWidth: 'auto' }
        },
        didParseCell: function(data) {
            if (data.section === 'body' && data.column.index === 2) {
                const cat = data.cell.raw as string;
                if (cat === 'RED') {
                    data.cell.styles.textColor = [220, 38, 38];
                } else if (cat === 'YELLOW') {
                    data.cell.styles.textColor = [202, 138, 4];
                } else if (cat === 'GREEN') {
                    data.cell.styles.textColor = [22, 163, 74];
                }
            }
        }
      });

      // @ts-ignore
      finalY = doc.lastAutoTable.finalY + 12;

      // Negotiation Script Section
      if (finalY + 40 > 280) {
        doc.addPage();
        finalY = 20;
      }

      doc.setFontSize(13);
      doc.setTextColor(234, 88, 12);
      doc.text("Negotiation Script", 14, finalY);
      
      doc.setDrawColor(200);
      doc.setFillColor(248, 250, 252); // Slate 50
      doc.roundedRect(14, finalY + 3, 180, 25, 3, 3, 'FD');
      
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "italic");
      const scriptLines = doc.splitTextToSize(`"${data.negotiationScript}"`, 170);
      doc.text(scriptLines, 19, finalY + 13);

      // Disclaimer
      const pageHeight = doc.internal.pageSize.height;
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.setFont("helvetica", "normal");
      doc.text("Disclaimer: APRicut is an AI-powered educational tool. Verify all figures with your lender.", 14, pageHeight - 10);

      doc.save(`APRicut_Report_${new Date().toISOString().slice(0,10)}.pdf`);
    } catch (e) {
      console.error("PDF Generation failed", e);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Red': return 'bg-red-50 border-l-4 border-red-500';
      case 'Yellow': return 'bg-yellow-50 border-l-4 border-yellow-500';
      case 'Green': return 'bg-green-50 border-l-4 border-green-500';
      default: return 'bg-white';
    }
  };

  const getCategoryBadge = (cat: string) => {
     switch (cat) {
      case 'Red': return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">JUNK FEE</span>;
      case 'Yellow': return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">NEGOTIABLE</span>;
      case 'Green': return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">STANDARD</span>;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Ticker Header */}
        <div className="bg-slate-900 rounded-2xl p-6 text-center text-white shadow-xl transform transition-all hover:scale-[1.01]">
          <h2 className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-2">Total Avoidable Cost</h2>
          <div className="text-5xl sm:text-6xl font-extrabold text-apricot-500 tracking-tight">
            ${Math.round(countUp).toLocaleString()}
          </div>
          <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full bg-slate-800 text-xs text-slate-400 border border-slate-700">
             <ShieldCheck className="w-3 h-3 mr-1 text-green-500" />
             Confidence: {data.confidenceScore}
          </div>
        </div>

        {/* Success Story Prompt - Shown after animation */}
        {animationComplete && calculatedSavings.total > 0 && (
           <div className="bg-apricot-50 border border-apricot-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 animate-pulse-once shadow-sm transition-opacity duration-1000 ease-in">
              <div className="flex items-center text-center sm:text-left">
                 <div className="hidden sm:flex p-2 bg-apricot-100 rounded-full mr-3 shrink-0">
                    <MessageSquarePlus className="w-5 h-5 text-apricot-600" />
                 </div>
                 <div>
                    <h4 className="font-bold text-apricot-900 text-sm sm:text-base">Document your win!</h4>
                    <p className="text-xs sm:text-sm text-apricot-700">Help us hit 25 case studies. Share your story.</p>
                 </div>
              </div>
              <button 
                 onClick={handleStorySubmit}
                 className="w-full sm:w-auto px-4 py-2 bg-white border border-apricot-300 text-apricot-700 font-semibold rounded-lg hover:bg-apricot-100 transition-colors text-sm shadow-sm flex items-center justify-center"
              >
                 <MessageSquarePlus className="w-4 h-4 mr-2 sm:hidden" />
                 Submit Story
              </button>
           </div>
        )}

        {/* APR Comparison & Manual Input */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
               <div className="text-center sm:text-left">
                  <p className="text-sm text-gray-500">Your APR</p>
                  <p className="text-3xl font-bold text-red-500">{data.loanDetails.apr}%</p>
               </div>
               <div className="flex-1 w-full sm:px-8">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                     <div className="h-full bg-gradient-to-r from-green-500 to-red-500 w-full relative">
                        <div 
                          className="absolute h-4 w-1 bg-black -top-1" 
                          style={{ left: `${Math.min(100, (data.loanDetails.apr / 20) * 100)}%` }} 
                        />
                     </div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                     <span>0%</span>
                     <span>Market: {data.marketComparison.fairApr}%</span>
                     <span>20%+</span>
                  </div>
               </div>
               <div className="text-center sm:text-right">
                  <p className="text-sm text-gray-500">Fair Market</p>
                  <p className="text-3xl font-bold text-green-500">{data.marketComparison.fairApr}%</p>
               </div>
            </div>

            <button 
              onClick={() => setShowManualCompare(!showManualCompare)}
              className="mt-6 flex items-center text-sm text-apricot-600 font-medium hover:text-apricot-700"
            >
              <Calculator className="w-4 h-4 mr-1" />
              {showManualCompare ? "Hide Calculator" : "I have a better quote"}
              {showManualCompare ? <ChevronUp className="w-4 h-4 ml-1"/> : <ChevronDown className="w-4 h-4 ml-1"/>}
            </button>

            {showManualCompare && (
              <div className="mt-4 p-5 bg-slate-50 rounded-xl border border-slate-200 animate-fade-in space-y-4">
                 <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Enter Better Quote APR (%)</label>
                    <div className="relative">
                       <input 
                         type="number" 
                         value={manualRate}
                         onChange={(e) => setManualRate(e.target.value === '' ? '' : parseFloat(e.target.value))}
                         placeholder={`e.g. ${data.marketComparison.fairApr}`}
                         className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-apricot-500 focus:ring-apricot-500 sm:text-sm p-2.5 border pl-3 pr-12"
                       />
                       <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                         <span className="text-gray-500 sm:text-sm">%</span>
                       </div>
                    </div>
                 </div>

                 {manualRate !== '' && (
                    <div className="grid grid-cols-2 gap-3 pt-2">
                       <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                          <p className="text-xs text-gray-500 uppercase font-semibold">Monthly Payment</p>
                          <div className="flex items-baseline gap-2 mt-1">
                             <span className="text-lg font-bold text-slate-900">${Math.round(calculatedSavings.newMonthly).toLocaleString()}</span>
                             <span className="text-xs text-gray-400 line-through">${Math.round(calculatedSavings.currentMonthly).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-green-600 font-medium mt-1">
                             Save ${Math.round(calculatedSavings.monthly).toLocaleString()}/mo
                          </p>
                       </div>
                       <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                          <p className="text-xs text-gray-500 uppercase font-semibold">Total Interest Saved</p>
                          <div className="mt-1">
                             <span className="text-lg font-bold text-green-600">${Math.round(calculatedSavings.totalInterest).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">Over {data.loanDetails.termMonths} months</p>
                       </div>
                    </div>
                 )}
              </div>
            )}
          </div>
        </div>

        {/* Fee Analysis Table (Red/Yellow/Green) */}
        <div className="space-y-4">
           <h3 className="text-lg font-bold text-slate-900 flex items-center">
             <AlertTriangle className="w-5 h-5 mr-2 text-slate-900" />
             Contract Audit
           </h3>
           
           <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             {[...data.fees].sort((a, b) => {
                // Sort Red -> Yellow -> Green
                const priority = { Red: 0, Yellow: 1, Green: 2 };
                return priority[a.category as keyof typeof priority] - priority[b.category as keyof typeof priority];
             }).map((fee, idx) => (
               <div key={idx} className={`p-4 border-b last:border-b-0 ${getCategoryColor(fee.category)} flex justify-between items-start transition hover:bg-opacity-80`}>
                 <div className="pr-4">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-slate-900">{fee.name}</h4>
                      {getCategoryBadge(fee.category)}
                    </div>
                    <p className="text-sm text-slate-600 leading-snug">{fee.description}</p>
                 </div>
                 <div className="text-right whitespace-nowrap">
                    <span className="block font-bold text-slate-900">${fee.amount.toLocaleString()}</span>
                    {fee.category === 'Red' && (
                       <span className="text-xs text-red-600 font-bold">REMOVE</span>
                    )}
                 </div>
               </div>
             ))}
           </div>
        </div>

        {/* Action Center */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {/* Negotiation Script */}
           <div className="bg-slate-900 rounded-xl p-5 shadow-lg md:col-span-2">
              <div className="flex justify-between items-center mb-3">
                 <h3 className="text-white font-bold flex items-center">
                    <Copy className="w-4 h-4 mr-2" />
                    Negotiation Script
                 </h3>
                 <button onClick={handleCopyScript} className="text-xs bg-slate-700 hover:bg-slate-600 text-white px-2 py-1 rounded transition">
                    {copied ? "Copied!" : "Copy"}
                 </button>
              </div>
              <p className="text-slate-300 font-mono text-sm leading-relaxed p-3 bg-slate-800 rounded border border-slate-700">
                 "{data.negotiationScript}"
              </p>
           </div>

           <button 
             onClick={handleDownloadPDF} 
             disabled={isGeneratingPdf}
             className="flex items-center justify-center p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 text-slate-900 font-medium transition disabled:opacity-50"
           >
              {isGeneratingPdf ? (
                <>Generating...</>
              ) : (
                <>
                  <Download className="w-5 h-5 mr-2 text-gray-500" />
                  Download Report
                </>
              )}
           </button>

           <button onClick={handleShare} className="flex items-center justify-center p-4 bg-apricot-600 text-white rounded-xl shadow-md hover:bg-apricot-700 font-medium transition">
              <Share2 className="w-5 h-5 mr-2" />
              Share Savings
           </button>
        </div>

        <div className="text-center pt-8 pb-12">
           <button onClick={onReset} className="text-sm text-gray-500 hover:text-gray-900 underline">
              Scan another contract
           </button>
        </div>

      </div>
    </div>
  );
};

export default Results;