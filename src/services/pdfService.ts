import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Devis } from '../types/devis';
import { devisService } from './devisService';

export interface PDFExportOptions {
  format?: 'A4' | 'letter';
  orientation?: 'portrait' | 'landscape';
  includeHeader?: boolean;
  includeFooter?: boolean;
  includeSignature?: boolean;
  watermark?: string;
  quality?: number;
}

export interface PDFTemplate {
  id: string;
  name: string;
  description: string;
  headerHeight: number;
  footerHeight: number;
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  colors: {
    primary: string;
    secondary: string;
    text: string;
    border: string;
  };
  fonts: {
    title: { size: number; weight: string };
    subtitle: { size: number; weight: string };
    body: { size: number; weight: string };
    small: { size: number; weight: string };
  };
}

class PDFService {
  private defaultTemplate: PDFTemplate = {
    id: 'default',
    name: 'Template Standard',
    description: 'Template par défaut pour les devis',
    headerHeight: 80,
    footerHeight: 40,
    margins: { top: 20, right: 20, bottom: 20, left: 20 },
    colors: {
      primary: '#2563eb',
      secondary: '#64748b',
      text: '#1f2937',
      border: '#e5e7eb'
    },
    fonts: {
      title: { size: 20, weight: 'bold' },
      subtitle: { size: 16, weight: 'bold' },
      body: { size: 12, weight: 'normal' },
      small: { size: 10, weight: 'normal' }
    }
  };

  /**
   * Exporte un devis en PDF
   */
  async exportDevisToPDF(
    devis: Devis,
    options: PDFExportOptions = {},
    template: PDFTemplate = this.defaultTemplate
  ): Promise<Blob> {
    const {
      format = 'A4',
      orientation = 'portrait',
      includeHeader = true,
      includeFooter = true,
      includeSignature = false,
      watermark,
      quality = 1.0
    } = options;

    // Créer le document PDF
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let currentY = template.margins.top;

    // Ajouter le watermark si spécifié
    if (watermark) {
      this.addWatermark(pdf, watermark, pageWidth, pageHeight);
    }

    // Header
    if (includeHeader) {
      currentY = this.addHeader(pdf, devis, template, currentY, pageWidth);
    }

    // Informations client et projet
    currentY = this.addClientInfo(pdf, devis, template, currentY, pageWidth);
    currentY += 10;

    // Tableau des éléments
    currentY = this.addItemsTable(pdf, devis, template, currentY, pageWidth, pageHeight);

    // Totaux
    currentY = this.addTotals(pdf, devis, template, currentY, pageWidth);

    // Signature si demandée
    if (includeSignature) {
      currentY = this.addSignatureSection(pdf, template, currentY, pageWidth);
    }

    // Footer
    if (includeFooter) {
      this.addFooter(pdf, devis, template, pageHeight);
    }

    // Retourner le blob
    return pdf.output('blob');
  }

  /**
   * Exporte depuis un élément HTML
   */
  async exportHTMLToPDF(
    element: HTMLElement,
    filename: string,
    options: PDFExportOptions = {}
  ): Promise<Blob> {
    const {
      format = 'A4',
      orientation = 'portrait',
      quality = 1.0
    } = options;

    // Capturer l'élément HTML
    const canvas = await html2canvas(element, {
      scale: quality,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    const imgWidth = pageWidth - 20; // Marges de 10mm de chaque côté
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 10; // Marge du haut

    // Ajouter la première page
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - 20;

    // Ajouter des pages supplémentaires si nécessaire
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight + 10;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - 20;
    }

    return pdf.output('blob');
  }

  /**
   * Télécharge le PDF
   */
  downloadPDF(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Prévisualise le PDF dans un nouvel onglet
   */
  previewPDF(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  }

  // Méthodes privées pour construire le PDF

  private addWatermark(pdf: jsPDF, text: string, pageWidth: number, pageHeight: number): void {
    pdf.setTextColor(200, 200, 200);
    pdf.setFontSize(50);
    pdf.text(text, pageWidth / 2, pageHeight / 2, {
      angle: 45,
      align: 'center'
    });
  }

  private addHeader(
    pdf: jsPDF,
    devis: Devis,
    template: PDFTemplate,
    startY: number,
    pageWidth: number
  ): number {
    const { margins, colors, fonts } = template;
    let currentY = startY;

    // Logo/Titre de l'entreprise (à gauche)
    pdf.setTextColor(colors.primary);
    pdf.setFontSize(fonts.title.size);
    pdf.text('BÂTI DEVIS', margins.left, currentY);

    // Informations de contact (à droite)
    pdf.setTextColor(colors.text);
    pdf.setFontSize(fonts.small.size);
    const contactInfo = [
      'Email: contact@bati-devis.com',
      'Tél: +243 XXX XXX XXX',
      'Kinshasa, RD Congo'
    ];

    contactInfo.forEach((info, index) => {
      pdf.text(info, pageWidth - margins.right, currentY + (index * 4), { align: 'right' });
    });

    currentY += 25;

    // Titre du document
    pdf.setTextColor(colors.primary);
    pdf.setFontSize(fonts.subtitle.size);
    pdf.text('DEVIS', pageWidth / 2, currentY, { align: 'center' });

    currentY += 10;

    // Numéro et date
    pdf.setTextColor(colors.text);
    pdf.setFontSize(fonts.body.size);
    pdf.text(`N° ${devis.id}`, margins.left, currentY);
    pdf.text(`Date: ${devis.createdAt.toLocaleDateString('fr-FR')}`, pageWidth - margins.right, currentY, { align: 'right' });

    return currentY + 15;
  }

  private addClientInfo(
    pdf: jsPDF,
    devis: Devis,
    template: PDFTemplate,
    startY: number,
    pageWidth: number
  ): number {
    const { margins, colors, fonts } = template;
    let currentY = startY;

    // Section Client
    pdf.setTextColor(colors.primary);
    pdf.setFontSize(fonts.subtitle.size);
    pdf.text('INFORMATIONS CLIENT', margins.left, currentY);

    currentY += 8;
    pdf.setTextColor(colors.text);
    pdf.setFontSize(fonts.body.size);

    const clientInfo = [
      `Nom: ${devis.clientName}`,
      `Email: ${devis.clientEmail}`,
      `Téléphone: ${devis.clientPhone}`,
      `Adresse: ${devis.clientAddress}`
    ].filter(info => !info.endsWith(': '));

    clientInfo.forEach(info => {
      pdf.text(info, margins.left, currentY);
      currentY += 5;
    });

    // Section Projet (à droite)
    currentY = startY + 8;
    const projectStartX = pageWidth / 2 + 10;

    pdf.setTextColor(colors.primary);
    pdf.setFontSize(fonts.subtitle.size);
    pdf.text('INFORMATIONS PROJET', projectStartX, startY);

    pdf.setTextColor(colors.text);
    pdf.setFontSize(fonts.body.size);

    const projectInfo = [
      `Projet: ${devis.projectName}`,
      `Description: ${devis.projectDescription}`,
      `Lieu: ${devis.projectLocation}`
    ].filter(info => !info.endsWith(': '));

    projectInfo.forEach(info => {
      pdf.text(info, projectStartX, currentY);
      currentY += 5;
    });

    return Math.max(currentY, startY + 8 + (Math.max(clientInfo.length, projectInfo.length) * 5));
  }

  private addItemsTable(
    pdf: jsPDF,
    devis: Devis,
    template: PDFTemplate,
    startY: number,
    pageWidth: number,
    pageHeight: number
  ): number {
    const { margins, colors, fonts } = template;
    let currentY = startY;

    // Titre du tableau
    pdf.setTextColor(colors.primary);
    pdf.setFontSize(fonts.subtitle.size);
    pdf.text('DÉTAIL DES PRESTATIONS', margins.left, currentY);
    currentY += 10;

    // Headers du tableau
    const tableStartX = margins.left;
    const tableWidth = pageWidth - margins.left - margins.right;
    const colWidths = {
      description: tableWidth * 0.4,
      quantity: tableWidth * 0.15,
      unit: tableWidth * 0.15,
      unitPrice: tableWidth * 0.15,
      total: tableWidth * 0.15
    };

    // Header background
    pdf.setFillColor(240, 240, 240);
    pdf.rect(tableStartX, currentY - 5, tableWidth, 8, 'F');

    // Header text
    pdf.setTextColor(colors.text);
    pdf.setFontSize(fonts.body.size);
    
    let colX = tableStartX + 2;
    pdf.text('Description', colX, currentY);
    colX += colWidths.description;
    pdf.text('Qté', colX, currentY);
    colX += colWidths.quantity;
    pdf.text('Unité', colX, currentY);
    colX += colWidths.unit;
    pdf.text('Prix unit.', colX, currentY);
    colX += colWidths.unitPrice;
    pdf.text('Total', colX, currentY);

    currentY += 8;

    // Lignes du tableau
    devis.items.forEach((item, index) => {
      // Vérifier si on a besoin d'une nouvelle page
      if (currentY > pageHeight - 50) {
        pdf.addPage();
        currentY = margins.top;
      }

      // Alternance de couleur de fond
      if (index % 2 === 0) {
        pdf.setFillColor(250, 250, 250);
        pdf.rect(tableStartX, currentY - 4, tableWidth, 6, 'F');
      }

      pdf.setTextColor(colors.text);
      pdf.setFontSize(fonts.small.size);

      colX = tableStartX + 2;
      
      // Description (avec retour à la ligne si nécessaire)
      const description = item.name;
      if (description.length > 30) {
        const lines = pdf.splitTextToSize(description, colWidths.description - 4);
        pdf.text(lines, colX, currentY);
        if (lines.length > 1) currentY += (lines.length - 1) * 4;
      } else {
        pdf.text(description, colX, currentY);
      }

      colX += colWidths.description;
      pdf.text(item.quantity.toString(), colX, currentY);
      
      colX += colWidths.quantity;
      pdf.text(item.unit, colX, currentY);
      
      colX += colWidths.unit;
      const unitPrice = devis.currency === 'USD' ? item.unitPriceUSD : item.unitPriceCDF;
      pdf.text(devisService.formatCurrency(unitPrice, devis.currency), colX, currentY);
      
      colX += colWidths.unitPrice;
      const total = unitPrice * item.quantity;
      pdf.text(devisService.formatCurrency(total, devis.currency), colX, currentY);

      currentY += 8;
    });

    // Ligne de séparation
    pdf.setDrawColor(colors.border);
    pdf.line(tableStartX, currentY, tableStartX + tableWidth, currentY);

    return currentY + 5;
  }

  private addTotals(
    pdf: jsPDF,
    devis: Devis,
    template: PDFTemplate,
    startY: number,
    pageWidth: number
  ): number {
    const { margins, colors, fonts } = template;
    let currentY = startY;

    const totalsStartX = pageWidth - margins.right - 80;

    // Sous-total
    pdf.setTextColor(colors.text);
    pdf.setFontSize(fonts.body.size);
    pdf.text('Sous-total:', totalsStartX, currentY);
    pdf.text(devisService.formatCurrency(devis.subtotal, devis.currency), pageWidth - margins.right, currentY, { align: 'right' });
    currentY += 6;

    // Remise si applicable
    if (devis.discountRate > 0) {
      const discountAmount = devis.subtotal * (devis.discountRate / 100);
      pdf.text(`Remise (${devis.discountRate}%):`, totalsStartX, currentY);
      pdf.text(`-${devisService.formatCurrency(discountAmount, devis.currency)}`, pageWidth - margins.right, currentY, { align: 'right' });
      currentY += 6;
    }

    // TVA
    const taxAmount = (devis.subtotal - (devis.subtotal * (devis.discountRate / 100))) * (devis.taxRate / 100);
    pdf.text(`TVA (${devis.taxRate}%):`, totalsStartX, currentY);
    pdf.text(devisService.formatCurrency(taxAmount, devis.currency), pageWidth - margins.right, currentY, { align: 'right' });
    currentY += 8;

    // Total final
    pdf.setTextColor(colors.primary);
    pdf.setFontSize(fonts.subtitle.size);
    pdf.text('TOTAL:', totalsStartX, currentY);
    pdf.text(devisService.formatCurrency(devis.total, devis.currency), pageWidth - margins.right, currentY, { align: 'right' });

    return currentY + 15;
  }

  private addSignatureSection(
    pdf: jsPDF,
    template: PDFTemplate,
    startY: number,
    pageWidth: number
  ): number {
    const { margins, colors, fonts } = template;
    let currentY = startY;

    pdf.setTextColor(colors.text);
    pdf.setFontSize(fonts.body.size);

    // Conditions
    pdf.text('Conditions:', margins.left, currentY);
    currentY += 6;
    pdf.setFontSize(fonts.small.size);
    const conditions = [
      '• Devis valable 30 jours',
      '• Acompte de 30% à la commande',
      '• Solde à la livraison',
      '• Prix TTC en ' + (template.id === 'usd' ? 'USD' : 'CDF')
    ];

    conditions.forEach(condition => {
      pdf.text(condition, margins.left + 5, currentY);
      currentY += 4;
    });

    // Signatures
    currentY += 10;
    const signatureY = currentY;
    
    // Client
    pdf.setFontSize(fonts.body.size);
    pdf.text('Signature Client:', margins.left, signatureY);
    pdf.text('Date: ___________', margins.left, signatureY + 20);

    // Entreprise
    pdf.text('Signature Entreprise:', pageWidth - margins.right - 60, signatureY);
    pdf.text('Date: ___________', pageWidth - margins.right - 60, signatureY + 20);

    return signatureY + 30;
  }

  private addFooter(
    pdf: jsPDF,
    devis: Devis,
    template: PDFTemplate,
    pageHeight: number
  ): void {
    const { margins, colors, fonts } = template;
    const footerY = pageHeight - margins.bottom;

    pdf.setTextColor(colors.secondary);
    pdf.setFontSize(fonts.small.size);
    
    // Ligne de séparation
    pdf.setDrawColor(colors.border);
    pdf.line(margins.left, footerY - 5, pdf.internal.pageSize.getWidth() - margins.right, footerY - 5);

    // Texte du footer
    pdf.text('Généré par Bâti Devis - www.bati-devis.com', margins.left, footerY);
    pdf.text(`Page ${pdf.getCurrentPageInfo().pageNumber}`, pdf.internal.pageSize.getWidth() - margins.right, footerY, { align: 'right' });
  }

  /**
   * Génère un nom de fichier pour le PDF
   */
  generateFilename(devis: Devis): string {
    const date = devis.createdAt.toISOString().split('T')[0];
    const clientName = devis.clientName.replace(/[^a-zA-Z0-9]/g, '_');
    const projectName = devis.projectName.replace(/[^a-zA-Z0-9]/g, '_');
    
    return `Devis_${devis.id}_${clientName}_${projectName}_${date}.pdf`;
  }
}

export const pdfService = new PDFService();