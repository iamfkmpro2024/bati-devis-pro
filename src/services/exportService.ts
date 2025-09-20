import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, TextRun, Table, TableCell, TableRow, WidthType } from 'docx';
import { saveAs } from 'file-saver';
import { DevisData } from '@/types/devis';

export class ExportService {
  /**
   * Exporte un devis en PDF
   */
  static async exportToPDF(devisData: DevisData, elementId?: string): Promise<void> {
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      if (elementId) {
        // Export depuis un élément HTML existant
        const element = document.getElementById(elementId);
        if (element) {
          const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            allowTaint: true
          });
          
          const imgData = canvas.toDataURL('image/png');
          const imgWidth = 210; // A4 width in mm
          const pageHeight = 295; // A4 height in mm
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          let heightLeft = imgHeight;
          
          let position = 0;
          
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
          
          while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
          }
        }
      } else {
        // Génération PDF programmatique
        this.generatePDFContent(pdf, devisData);
      }
      
      const fileName = `devis_${devisData.numeroDevis || 'nouveau'}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Erreur lors de l\'export PDF:', error);
      throw new Error('Impossible d\'exporter le devis en PDF');
    }
  }

  /**
   * Exporte un devis en Excel
   */
  static async exportToExcel(devisData: DevisData): Promise<void> {
    try {
      const workbook = XLSX.utils.book_new();
      
      // Feuille principale avec les informations du devis
      const mainData = [
        ['DEVIS', ''],
        ['Numéro de devis', devisData.numeroDevis || 'N/A'],
        ['Date', devisData.dateCreation ? new Date(devisData.dateCreation).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR')],
        ['Validité', devisData.validite ? `${devisData.validite} jours` : '30 jours'],
        [''],
        ['INFORMATIONS CLIENT', ''],
        ['Nom', devisData.client?.nom || ''],
        ['Email', devisData.client?.email || ''],
        ['Téléphone', devisData.client?.telephone || ''],
        ['Adresse', devisData.client?.adresse || ''],
        [''],
        ['DÉTAILS DU PROJET', ''],
        ['Type de projet', devisData.typeProjet || ''],
        ['Surface', devisData.surface ? `${devisData.surface} m²` : ''],
        ['Description', devisData.description || ''],
        [''],
        ['PRESTATIONS', ''],
        ['Prestation', 'Quantité', 'Prix unitaire', 'Total']
      ];

      // Ajout des prestations
      if (devisData.prestations && devisData.prestations.length > 0) {
        devisData.prestations.forEach(prestation => {
          mainData.push([
            prestation.nom,
            prestation.quantite?.toString() || '1',
            prestation.prixUnitaire ? `${prestation.prixUnitaire}€` : '0€',
            prestation.total ? `${prestation.total}€` : '0€'
          ]);
        });
      }

      // Totaux
      mainData.push(
        [''],
        ['TOTAUX', ''],
        ['Sous-total HT', `${devisData.sousTotal || 0}€`],
        ['TVA', `${devisData.tva || 0}€`],
        ['Total TTC', `${devisData.totalTTC || 0}€`]
      );

      const worksheet = XLSX.utils.aoa_to_sheet(mainData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Devis');

      const fileName = `devis_${devisData.numeroDevis || 'nouveau'}_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error('Erreur lors de l\'export Excel:', error);
      throw new Error('Impossible d\'exporter le devis en Excel');
    }
  }

  /**
   * Exporte un devis en Word
   */
  static async exportToWord(devisData: DevisData): Promise<void> {
    try {
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            // En-tête
            new Paragraph({
              children: [
                new TextRun({
                  text: "DEVIS",
                  bold: true,
                  size: 32,
                })
              ],
              spacing: { after: 400 }
            }),

            // Informations du devis
            new Paragraph({
              children: [
                new TextRun({
                  text: `Numéro de devis: ${devisData.numeroDevis || 'N/A'}`,
                  bold: true
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Date: ${devisData.dateCreation ? new Date(devisData.dateCreation).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR')}`
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Validité: ${devisData.validite || 30} jours`
                })
              ],
              spacing: { after: 400 }
            }),

            // Informations client
            new Paragraph({
              children: [
                new TextRun({
                  text: "INFORMATIONS CLIENT",
                  bold: true,
                  size: 24
                })
              ],
              spacing: { after: 200 }
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Nom: ${devisData.client?.nom || ''}`
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Email: ${devisData.client?.email || ''}`
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Téléphone: ${devisData.client?.telephone || ''}`
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Adresse: ${devisData.client?.adresse || ''}`
                })
              ],
              spacing: { after: 400 }
            }),

            // Détails du projet
            new Paragraph({
              children: [
                new TextRun({
                  text: "DÉTAILS DU PROJET",
                  bold: true,
                  size: 24
                })
              ],
              spacing: { after: 200 }
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Type de projet: ${devisData.typeProjet || ''}`
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Surface: ${devisData.surface ? `${devisData.surface} m²` : ''}`
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Description: ${devisData.description || ''}`
                })
              ],
              spacing: { after: 400 }
            }),

            // Prestations
            new Paragraph({
              children: [
                new TextRun({
                  text: "PRESTATIONS",
                  bold: true,
                  size: 24
                })
              ],
              spacing: { after: 200 }
            })
          ]
        }]
      });

      // Ajout du tableau des prestations si elles existent
      if (devisData.prestations && devisData.prestations.length > 0) {
        const tableRows = [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Prestation", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Quantité", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Prix unitaire", bold: true })] })] }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Total", bold: true })] })] })
            ]
          })
        ];

        devisData.prestations.forEach(prestation => {
          tableRows.push(
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: prestation.nom })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: prestation.quantite?.toString() || '1' })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `${prestation.prixUnitaire || 0}€` })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: `${prestation.total || 0}€` })] })] })
              ]
            })
          );
        });

        const table = new Table({
          rows: tableRows,
          width: { size: 100, type: WidthType.PERCENTAGE }
        });

        doc.addSection({
          children: [table]
        });
      }

      const buffer = await Packer.toBuffer(doc);
      const fileName = `devis_${devisData.numeroDevis || 'nouveau'}_${new Date().toISOString().split('T')[0]}.docx`;
      saveAs(new Blob([buffer]), fileName);
    } catch (error) {
      console.error('Erreur lors de l\'export Word:', error);
      throw new Error('Impossible d\'exporter le devis en Word');
    }
  }

  /**
   * Génère le contenu PDF programmatiquement
   */
  private static generatePDFContent(pdf: jsPDF, devisData: DevisData): void {
    let yPosition = 20;
    const lineHeight = 7;
    const margin = 20;

    // En-tête
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('DEVIS', margin, yPosition);
    yPosition += lineHeight * 2;

    // Informations du devis
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Numéro: ${devisData.numeroDevis || 'N/A'}`, margin, yPosition);
    yPosition += lineHeight;
    pdf.text(`Date: ${devisData.dateCreation ? new Date(devisData.dateCreation).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR')}`, margin, yPosition);
    yPosition += lineHeight;
    pdf.text(`Validité: ${devisData.validite || 30} jours`, margin, yPosition);
    yPosition += lineHeight * 2;

    // Informations client
    pdf.setFont('helvetica', 'bold');
    pdf.text('INFORMATIONS CLIENT', margin, yPosition);
    yPosition += lineHeight;
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Nom: ${devisData.client?.nom || ''}`, margin, yPosition);
    yPosition += lineHeight;
    pdf.text(`Email: ${devisData.client?.email || ''}`, margin, yPosition);
    yPosition += lineHeight;
    pdf.text(`Téléphone: ${devisData.client?.telephone || ''}`, margin, yPosition);
    yPosition += lineHeight;
    pdf.text(`Adresse: ${devisData.client?.adresse || ''}`, margin, yPosition);
    yPosition += lineHeight * 2;

    // Détails du projet
    pdf.setFont('helvetica', 'bold');
    pdf.text('DÉTAILS DU PROJET', margin, yPosition);
    yPosition += lineHeight;
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Type: ${devisData.typeProjet || ''}`, margin, yPosition);
    yPosition += lineHeight;
    pdf.text(`Surface: ${devisData.surface ? `${devisData.surface} m²` : ''}`, margin, yPosition);
    yPosition += lineHeight;
    
    // Description avec gestion du texte long
    if (devisData.description) {
      const splitDescription = pdf.splitTextToSize(devisData.description, 170);
      pdf.text(`Description: ${splitDescription[0]}`, margin, yPosition);
      yPosition += lineHeight;
      for (let i = 1; i < splitDescription.length; i++) {
        pdf.text(splitDescription[i], margin + 20, yPosition);
        yPosition += lineHeight;
      }
    }
    yPosition += lineHeight;

    // Prestations
    if (devisData.prestations && devisData.prestations.length > 0) {
      pdf.setFont('helvetica', 'bold');
      pdf.text('PRESTATIONS', margin, yPosition);
      yPosition += lineHeight * 1.5;

      // En-têtes du tableau
      pdf.text('Prestation', margin, yPosition);
      pdf.text('Qté', margin + 80, yPosition);
      pdf.text('Prix unit.', margin + 110, yPosition);
      pdf.text('Total', margin + 150, yPosition);
      yPosition += lineHeight;

      // Ligne de séparation
      pdf.line(margin, yPosition - 2, margin + 170, yPosition - 2);
      yPosition += 2;

      pdf.setFont('helvetica', 'normal');
      devisData.prestations.forEach(prestation => {
        pdf.text(prestation.nom, margin, yPosition);
        pdf.text((prestation.quantite || 1).toString(), margin + 80, yPosition);
        pdf.text(`${prestation.prixUnitaire || 0}€`, margin + 110, yPosition);
        pdf.text(`${prestation.total || 0}€`, margin + 150, yPosition);
        yPosition += lineHeight;
      });

      yPosition += lineHeight;

      // Totaux
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Sous-total HT: ${devisData.sousTotal || 0}€`, margin + 100, yPosition);
      yPosition += lineHeight;
      pdf.text(`TVA: ${devisData.tva || 0}€`, margin + 100, yPosition);
      yPosition += lineHeight;
      pdf.text(`Total TTC: ${devisData.totalTTC || 0}€`, margin + 100, yPosition);
    }
  }
}