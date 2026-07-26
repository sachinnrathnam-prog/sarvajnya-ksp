import jsPDF from 'jspdf';
import confetti from 'canvas-confetti';
import type { ChatMessage, UserProfile, Language } from '../types';

export function exportIntelligenceDossierPdf(
  message: ChatMessage,
  currentUser: UserProfile,
  language: Language
) {
  const isKn = language === 'kn';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Background Dark Header Banner
  doc.setFillColor(10, 17, 40);
  doc.rect(0, 0, 210, 38, 'F');

  // Gold Trim Line
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 38, 210, 2, 'F');

  // Title Headers
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('KARNATAKA STATE POLICE (KSP)', 15, 15);

  doc.setFontSize(11);
  doc.setTextColor(212, 175, 55);
  doc.text('STATE CRIME RECORDS BUREAU (SCRB) - SARVAJNYA AI DOSSIER', 15, 22);

  doc.setFontSize(9);
  doc.setTextColor(200, 210, 230);
  doc.text(`DATE & TIME: ${new Date().toLocaleString()} | CLASSIFICATION: CONFIDENTIAL`, 15, 29);

  // Investigator & Badge Context
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`INVESTIGATING OFFICER: ${currentUser.name} (${currentUser.badgeNumber})`, 15, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(`STATION: ${currentUser.station} | ROLE CLEARANCE: ${currentUser.role}`, 15, 54);

  // Line separator
  doc.setDrawColor(226, 232, 240);
  doc.line(15, 58, 195, 58);

  // Section 1: Query & AI Findings
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(10, 17, 40);
  doc.text('1. INVESTIGATION QUERY & SYNTHESIS', 15, 66);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(`QUERY: "${message.textEng}"`, 15, 74);

  // Wrap response text
  const splitText = doc.splitTextToSize(
    isKn
      ? `[Ellara Kannada Synthesis]: ${message.textKn}`
      : `[Sarvajnya Synthesis]: ${message.textEng}`,
    180
  );
  doc.text(splitText, 15, 82);

  let currentY = 82 + splitText.length * 6 + 6;

  // Section 2: Explainable AI Audit Trail
  if (message.xaiAudit) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 17, 40);
    doc.text('2. EXPLAINABLE AI (XAI) AUDIT & EVIDENCE LINEAGE', 15, currentY);

    currentY += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);

    doc.text(`• Confidence Score: ${message.xaiAudit.confidenceScore}%`, 15, currentY);
    currentY += 5;
    doc.text(`• Execution Time: ${message.xaiAudit.executionTimeMs} ms`, 15, currentY);
    currentY += 5;
    doc.text(`• Dataset Sources: ${message.xaiAudit.datasetSources.join(', ')}`, 15, currentY);
    currentY += 5;
    doc.text(`• Cryptographic Audit Token: ${message.xaiAudit.auditHash}`, 15, currentY);

    currentY += 8;
    doc.setFont('helvetica', 'bold');
    doc.text('TRANSLATED SQL QUERY:', 15, currentY);
    currentY += 5;
    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    const sqlLines = doc.splitTextToSize(message.xaiAudit.sqlTranslation, 180);
    doc.text(sqlLines, 15, currentY);

    currentY += sqlLines.length * 4 + 8;
  }

  // Footer & Official Sign-off
  doc.setDrawColor(212, 175, 55);
  doc.line(15, 270, 195, 270);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('OFFICIAL KARNATAKA STATE POLICE RECORD - GENERATED VIA SARVAJNYA AI PLATFORM', 15, 276);
  doc.text(`PAGE 1 OF 1 | HASH: ${message.xaiAudit?.auditHash || '0xKSP-9921'}`, 135, 276);

  // Save PDF file
  const filename = `KSP_Sarvajnya_Dossier_${Date.now()}.pdf`;
  doc.save(filename);

  // Trigger celebration confetti
  confetti({
    particleCount: 50,
    spread: 60,
    origin: { y: 0.8 },
  });
}
