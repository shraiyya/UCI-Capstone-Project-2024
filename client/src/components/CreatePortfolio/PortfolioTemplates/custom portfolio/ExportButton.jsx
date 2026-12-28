import React from 'react';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { portfolioDocument } from './exportDocument.mjs';
pdfMake.vfs = pdfFonts.pdfMake?.vfs || pdfFonts;
export default function ExportButton({ sections }) {
  return <button onClick={() => pdfMake.createPdf(portfolioDocument(sections)).download('portfolio.pdf')} className="export-button">Export as PDF</button>;
}
