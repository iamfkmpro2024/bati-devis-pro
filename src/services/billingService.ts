import { 
  Invoice, 
  InvoiceLine, 
  Payment, 
  InvoiceReminder, 
  BillingStats, 
  BillingFilter, 
  BillingSortOptions,
  InvoiceGenerationOptions,
  InvoiceTemplate,
  RecurringInvoice
} from '@/types/billing';
import { DevisData } from '@/types/devis';
import { Project } from '@/types/project';

export class BillingService {
  private static instance: BillingService;
  private invoices: Invoice[] = [];
  private templates: InvoiceTemplate[] = [];
  private recurringInvoices: RecurringInvoice[] = [];

  private constructor() {
    this.initializeDemoData();
  }

  public static getInstance(): BillingService {
    if (!BillingService.instance) {
      BillingService.instance = new BillingService();
    }
    return BillingService.instance;
  }

  // Génération de factures
  public generateInvoiceFromDevis(devisData: DevisData, options: InvoiceGenerationOptions): Invoice {
    const invoiceId = this.generateId();
    const numeroFacture = this.generateInvoiceNumber();

    // Convertir les prestations du devis en lignes de facture
    const lignes: InvoiceLine[] = devisData.prestations.map(prestation => {
      const montantHT = prestation.quantite * prestation.prixUnitaire;
      const montantTVA = montantHT * (prestation.tauxTVA / 100);
      const montantTTC = montantHT + montantTVA;

      return {
        id: this.generateId(),
        description: prestation.description,
        quantite: prestation.quantite,
        unite: prestation.unite,
        prixUnitaire: prestation.prixUnitaire,
        tauxTVA: prestation.tauxTVA,
        montantHT,
        montantTVA,
        montantTTC
      };
    });

    // Ajuster pour les factures d'acompte
    if (options.type === 'facture_acompte' && options.pourcentageAcompte) {
      const pourcentage = options.pourcentageAcompte / 100;
      lignes.forEach(ligne => {
        ligne.quantite = ligne.quantite * pourcentage;
        ligne.montantHT = ligne.montantHT * pourcentage;
        ligne.montantTVA = ligne.montantTVA * pourcentage;
        ligne.montantTTC = ligne.montantTTC * pourcentage;
        ligne.description = `Acompte ${options.pourcentageAcompte}% - ${ligne.description}`;
      });
    }

    // Calculer les totaux
    const sousTotal = lignes.reduce((acc, ligne) => acc + ligne.montantHT, 0);
    const montantTVA = lignes.reduce((acc, ligne) => acc + ligne.montantTVA, 0);
    const totalTTC = lignes.reduce((acc, ligne) => acc + ligne.montantTTC, 0);

    const invoice: Invoice = {
      id: invoiceId,
      numeroFacture,
      numeroDevis: devisData.numeroDevis,
      type: options.type,
      statut: 'brouillon',
      dateCreation: new Date(),
      dateEmission: new Date(),
      dateEcheance: options.dateEcheance || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      
      client: {
        nom: devisData.clientName,
        email: devisData.clientEmail,
        telephone: devisData.clientPhone,
        adresse: devisData.projectLocation || '',
        siret: devisData.clientSiret,
        tva: devisData.clientTVA
      },

      entreprise: {
        nom: 'Bâti Devis',
        adresse: '123 Rue de la Construction, 75001 Paris',
        siret: '12345678901234',
        tva: 'FR12345678901',
        email: 'contact@bati-devis.fr',
        telephone: '01 23 45 67 89'
      },

      lignes,
      sousTotal,
      tauxTVA: devisData.tauxTVA,
      montantTVA,
      totalTTC,
      devise: devisData.devise,

      modalitesPaiement: options.modalitesPaiement || 'Virement bancaire sous 30 jours',
      conditionsPaiement: 'Paiement à réception de facture',
      compteBancaire: {
        iban: 'FR76 1234 5678 9012 3456 789',
        bic: 'BNPAFRPP',
        banque: 'BNP Paribas'
      },

      notes: options.notes,
      rappels: [],
      paiements: []
    };

    this.invoices.push(invoice);
    return invoice;
  }

  public generateInvoiceFromProject(project: Project, options: InvoiceGenerationOptions): Invoice {
    const invoiceId = this.generateId();
    const numeroFacture = this.generateInvoiceNumber();

    // Créer des lignes basées sur les tâches terminées du projet
    const tachesTerminees = project.taches.filter(t => t.statut === 'terminee');
    const lignes: InvoiceLine[] = tachesTerminees.map(tache => {
      const montantHT = (tache.tempsReel || tache.tempsEstime || 0) * 50; // 50€/heure par défaut
      const montantTVA = montantHT * 0.2; // 20% TVA
      const montantTTC = montantHT + montantTVA;

      return {
        id: this.generateId(),
        description: tache.titre,
        quantite: tache.tempsReel || tache.tempsEstime || 0,
        unite: 'heure',
        prixUnitaire: 50,
        tauxTVA: 20,
        montantHT,
        montantTVA,
        montantTTC
      };
    });

    // Ajouter les lignes personnalisées si fournies
    if (options.lignesPersonnalisees) {
      options.lignesPersonnalisees.forEach(ligneCustom => {
        const montantHT = ligneCustom.quantite * ligneCustom.prixUnitaire;
        const montantTVA = montantHT * (ligneCustom.tauxTVA / 100);
        const montantTTC = montantHT + montantTVA;

        lignes.push({
          ...ligneCustom,
          id: this.generateId(),
          montantHT,
          montantTVA,
          montantTTC
        });
      });
    }

    const sousTotal = lignes.reduce((acc, ligne) => acc + ligne.montantHT, 0);
    const montantTVA = lignes.reduce((acc, ligne) => acc + ligne.montantTVA, 0);
    const totalTTC = lignes.reduce((acc, ligne) => acc + ligne.montantTTC, 0);

    const invoice: Invoice = {
      id: invoiceId,
      numeroFacture,
      numeroProjet: project.numeroProjet,
      type: options.type,
      statut: 'brouillon',
      dateCreation: new Date(),
      dateEmission: new Date(),
      dateEcheance: options.dateEcheance || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      
      client: project.client,
      
      entreprise: {
        nom: 'Bâti Devis',
        adresse: '123 Rue de la Construction, 75001 Paris',
        siret: '12345678901234',
        tva: 'FR12345678901',
        email: 'contact@bati-devis.fr',
        telephone: '01 23 45 67 89'
      },

      lignes,
      sousTotal,
      tauxTVA: 20,
      montantTVA,
      totalTTC,
      devise: project.budget.devise,

      modalitesPaiement: options.modalitesPaiement || 'Virement bancaire sous 30 jours',
      conditionsPaiement: 'Paiement à réception de facture',
      compteBancaire: {
        iban: 'FR76 1234 5678 9012 3456 789',
        bic: 'BNPAFRPP',
        banque: 'BNP Paribas'
      },

      notes: options.notes,
      rappels: [],
      paiements: []
    };

    this.invoices.push(invoice);
    return invoice;
  }

  // Gestion des factures
  public getInvoices(filter?: BillingFilter, sort?: BillingSortOptions): Invoice[] {
    let filteredInvoices = [...this.invoices];

    // Appliquer les filtres
    if (filter) {
      if (filter.statut && filter.statut.length > 0) {
        filteredInvoices = filteredInvoices.filter(i => filter.statut!.includes(i.statut));
      }

      if (filter.type && filter.type.length > 0) {
        filteredInvoices = filteredInvoices.filter(i => filter.type!.includes(i.type));
      }

      if (filter.dateEmission) {
        filteredInvoices = filteredInvoices.filter(i => 
          i.dateEmission >= filter.dateEmission!.debut && i.dateEmission <= filter.dateEmission!.fin
        );
      }

      if (filter.dateEcheance) {
        filteredInvoices = filteredInvoices.filter(i => 
          i.dateEcheance >= filter.dateEcheance!.debut && i.dateEcheance <= filter.dateEcheance!.fin
        );
      }

      if (filter.client) {
        filteredInvoices = filteredInvoices.filter(i => 
          i.client.nom.toLowerCase().includes(filter.client!.toLowerCase())
        );
      }

      if (filter.montant) {
        filteredInvoices = filteredInvoices.filter(i => 
          i.totalTTC >= filter.montant!.min && i.totalTTC <= filter.montant!.max
        );
      }

      if (filter.recherche) {
        const searchTerm = filter.recherche.toLowerCase();
        filteredInvoices = filteredInvoices.filter(i => 
          i.numeroFacture.toLowerCase().includes(searchTerm) ||
          i.client.nom.toLowerCase().includes(searchTerm) ||
          i.notes?.toLowerCase().includes(searchTerm)
        );
      }
    }

    // Appliquer le tri
    if (sort) {
      filteredInvoices.sort((a, b) => {
        let aValue: any, bValue: any;

        switch (sort.champ) {
          case 'dateCreation':
            aValue = a.dateCreation.getTime();
            bValue = b.dateCreation.getTime();
            break;
          case 'dateEmission':
            aValue = a.dateEmission.getTime();
            bValue = b.dateEmission.getTime();
            break;
          case 'dateEcheance':
            aValue = a.dateEcheance.getTime();
            bValue = b.dateEcheance.getTime();
            break;
          case 'numeroFacture':
            aValue = a.numeroFacture.toLowerCase();
            bValue = b.numeroFacture.toLowerCase();
            break;
          case 'client':
            aValue = a.client.nom.toLowerCase();
            bValue = b.client.nom.toLowerCase();
            break;
          case 'totalTTC':
            aValue = a.totalTTC;
            bValue = b.totalTTC;
            break;
          default:
            return 0;
        }

        if (aValue < bValue) return sort.ordre === 'asc' ? -1 : 1;
        if (aValue > bValue) return sort.ordre === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filteredInvoices;
  }

  public getInvoiceById(id: string): Invoice | undefined {
    return this.invoices.find(i => i.id === id);
  }

  public updateInvoice(id: string, updates: Partial<Invoice>): Invoice | null {
    const invoiceIndex = this.invoices.findIndex(i => i.id === id);
    if (invoiceIndex === -1) return null;

    this.invoices[invoiceIndex] = { ...this.invoices[invoiceIndex], ...updates };
    return this.invoices[invoiceIndex];
  }

  public updateInvoiceStatus(id: string, statut: Invoice['statut']): boolean {
    const invoice = this.getInvoiceById(id);
    if (!invoice) return false;

    invoice.statut = statut;
    
    if (statut === 'payee' && !invoice.datePaiement) {
      invoice.datePaiement = new Date();
    }

    return true;
  }

  // Gestion des paiements
  public addPayment(invoiceId: string, payment: Omit<Payment, 'id'>): Payment | null {
    const invoice = this.getInvoiceById(invoiceId);
    if (!invoice) return null;

    const newPayment: Payment = {
      ...payment,
      id: this.generateId()
    };

    invoice.paiements.push(newPayment);

    // Vérifier si la facture est entièrement payée
    const totalPaye = invoice.paiements.reduce((acc, p) => acc + p.montant, 0);
    if (totalPaye >= invoice.totalTTC) {
      invoice.statut = 'payee';
      invoice.datePaiement = new Date();
    }

    return newPayment;
  }

  // Gestion des rappels
  public sendReminder(invoiceId: string, type: InvoiceReminder['type']): boolean {
    const invoice = this.getInvoiceById(invoiceId);
    if (!invoice) return false;

    const reminder: InvoiceReminder = {
      id: this.generateId(),
      dateEnvoi: new Date(),
      type,
      envoye: true
    };

    invoice.rappels.push(reminder);
    return true;
  }

  // Statistiques
  public getBillingStats(): BillingStats {
    const totalFactures = this.invoices.length;
    const facturesEnvoyees = this.invoices.filter(i => i.statut !== 'brouillon').length;
    const facturesPayees = this.invoices.filter(i => i.statut === 'payee').length;
    
    // Factures en retard (échéance dépassée et non payées)
    const maintenant = new Date();
    const facturesEnRetard = this.invoices.filter(i => 
      i.statut !== 'payee' && i.statut !== 'brouillon' && i.dateEcheance < maintenant
    ).length;

    // Chiffres d'affaires
    const chiffresAffaires = this.invoices
      .filter(i => i.statut === 'payee')
      .reduce((acc, invoice) => {
        acc.total += invoice.totalTTC;
        
        // CA du mois courant
        const debutMois = new Date();
        debutMois.setDate(1);
        debutMois.setHours(0, 0, 0, 0);
        
        if (invoice.datePaiement && invoice.datePaiement >= debutMois) {
          acc.moisCourant += invoice.totalTTC;
        }

        // CA de l'année en cours
        const debutAnnee = new Date();
        debutAnnee.setMonth(0, 1);
        debutAnnee.setHours(0, 0, 0, 0);
        
        if (invoice.datePaiement && invoice.datePaiement >= debutAnnee) {
          acc.anneeEnCours += invoice.totalTTC;
        }

        return acc;
      }, { total: 0, moisCourant: 0, anneeEnCours: 0, devise: 'EUR' as const });

    // Créances en cours
    const creancesEnCours = this.invoices
      .filter(i => i.statut === 'envoyee')
      .reduce((acc, i) => acc + i.totalTTC, 0);

    // Délai moyen de paiement
    const facturesPayeesAvecDelai = this.invoices.filter(i => 
      i.statut === 'payee' && i.datePaiement
    );
    
    const delaiMoyenPaiement = facturesPayeesAvecDelai.length > 0 
      ? facturesPayeesAvecDelai.reduce((acc, invoice) => {
          const delai = Math.ceil((invoice.datePaiement!.getTime() - invoice.dateEmission.getTime()) / (1000 * 60 * 60 * 24));
          return acc + delai;
        }, 0) / facturesPayeesAvecDelai.length
      : 0;

    // Taux de recouvrement
    const tauxRecouvrement = facturesEnvoyees > 0 ? (facturesPayees / facturesEnvoyees) * 100 : 0;

    return {
      totalFactures,
      facturesEnvoyees,
      facturesPayees,
      facturesEnRetard,
      chiffresAffaires,
      creancesEnCours,
      delaiMoyenPaiement,
      tauxRecouvrement
    };
  }

  // Méthodes utilitaires
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private generateInvoiceNumber(): string {
    const year = new Date().getFullYear();
    const count = this.invoices.length + 1;
    return `FACT-${year}-${count.toString().padStart(4, '0')}`;
  }

  private initializeDemoData(): void {
    // Ajouter quelques factures de démonstration
    const demoInvoice: Invoice = {
      id: 'demo-invoice-1',
      numeroFacture: 'FACT-2024-0001',
      numeroDevis: 'DEV-2024-001',
      type: 'facture',
      statut: 'envoyee',
      dateCreation: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      dateEmission: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      dateEcheance: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      
      client: {
        nom: 'Jean Dupont',
        email: 'jean.dupont@email.com',
        telephone: '06 12 34 56 78',
        adresse: '123 Rue de la Paix, 75001 Paris'
      },

      entreprise: {
        nom: 'Bâti Devis',
        adresse: '123 Rue de la Construction, 75001 Paris',
        siret: '12345678901234',
        tva: 'FR12345678901',
        email: 'contact@bati-devis.fr',
        telephone: '01 23 45 67 89'
      },

      lignes: [
        {
          id: 'ligne-1',
          description: 'Rénovation cuisine complète',
          quantite: 1,
          unite: 'forfait',
          prixUnitaire: 15000,
          tauxTVA: 20,
          montantHT: 15000,
          montantTVA: 3000,
          montantTTC: 18000
        },
        {
          id: 'ligne-2',
          description: 'Rénovation salle de bain',
          quantite: 1,
          unite: 'forfait',
          prixUnitaire: 8000,
          tauxTVA: 20,
          montantHT: 8000,
          montantTVA: 1600,
          montantTTC: 9600
        }
      ],

      sousTotal: 23000,
      tauxTVA: 20,
      montantTVA: 4600,
      totalTTC: 27600,
      devise: 'EUR',

      modalitesPaiement: 'Virement bancaire sous 30 jours',
      conditionsPaiement: 'Paiement à réception de facture',
      compteBancaire: {
        iban: 'FR76 1234 5678 9012 3456 789',
        bic: 'BNPAFRPP',
        banque: 'BNP Paribas'
      },

      rappels: [],
      paiements: []
    };

    this.invoices.push(demoInvoice);
  }
}