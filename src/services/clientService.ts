import { Client, ClientFormData, ClientFilters, ClientStats } from '../types/client';

class ClientService {
  private storageKey = 'bati-devis-clients';

  // Récupérer tous les clients
  getClients(): Client[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Erreur lors de la récupération des clients:', error);
      return [];
    }
  }

  // Récupérer un client par ID
  getClientById(id: string): Client | null {
    const clients = this.getClients();
    return clients.find(client => client.id === id) || null;
  }

  // Créer un nouveau client
  createClient(clientData: ClientFormData): Client {
    const clients = this.getClients();
    const newClient: Client = {
      id: this.generateId(),
      ...clientData,
      adresse: {
        rue: clientData.rue,
        ville: clientData.ville,
        codePostal: clientData.codePostal,
        pays: clientData.pays
      },
      dateCreation: new Date(),
      dateModification: new Date(),
      statut: 'prospect'
    };

    clients.push(newClient);
    this.saveClients(clients);
    return newClient;
  }

  // Mettre à jour un client
  updateClient(id: string, clientData: Partial<ClientFormData>): Client | null {
    const clients = this.getClients();
    const index = clients.findIndex(client => client.id === id);
    
    if (index === -1) return null;

    const updatedClient: Client = {
      ...clients[index],
      ...clientData,
      adresse: clientData.rue ? {
        rue: clientData.rue,
        ville: clientData.ville || clients[index].adresse.ville,
        codePostal: clientData.codePostal || clients[index].adresse.codePostal,
        pays: clientData.pays || clients[index].adresse.pays
      } : clients[index].adresse,
      dateModification: new Date()
    };

    clients[index] = updatedClient;
    this.saveClients(clients);
    return updatedClient;
  }

  // Supprimer un client
  deleteClient(id: string): boolean {
    const clients = this.getClients();
    const filteredClients = clients.filter(client => client.id !== id);
    
    if (filteredClients.length === clients.length) return false;
    
    this.saveClients(filteredClients);
    return true;
  }

  // Rechercher et filtrer les clients
  searchClients(filters: ClientFilters): Client[] {
    let clients = this.getClients();

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      clients = clients.filter(client => 
        client.nom.toLowerCase().includes(searchTerm) ||
        client.prenom?.toLowerCase().includes(searchTerm) ||
        client.entreprise?.toLowerCase().includes(searchTerm) ||
        client.email.toLowerCase().includes(searchTerm) ||
        client.telephone.includes(searchTerm)
      );
    }

    if (filters.statut) {
      clients = clients.filter(client => client.statut === filters.statut);
    }

    if (filters.typeClient) {
      clients = clients.filter(client => client.typeClient === filters.typeClient);
    }

    if (filters.ville) {
      clients = clients.filter(client => 
        client.adresse.ville.toLowerCase().includes(filters.ville!.toLowerCase())
      );
    }

    return clients;
  }

  // Obtenir les statistiques des clients
  getClientStats(): ClientStats {
    const clients = this.getClients();
    
    return {
      total: clients.length,
      actifs: clients.filter(c => c.statut === 'actif').length,
      prospects: clients.filter(c => c.statut === 'prospect').length,
      particuliers: clients.filter(c => c.typeClient === 'particulier').length,
      professionnels: clients.filter(c => c.typeClient === 'professionnel').length
    };
  }

  // Changer le statut d'un client
  updateClientStatus(id: string, statut: Client['statut']): Client | null {
    const clients = this.getClients();
    const index = clients.findIndex(client => client.id === id);
    
    if (index === -1) return null;

    clients[index] = {
      ...clients[index],
      statut,
      dateModification: new Date()
    };

    this.saveClients(clients);
    return clients[index];
  }

  // Méthodes privées
  private saveClients(clients: Client[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(clients));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des clients:', error);
    }
  }

  private generateId(): string {
    return 'client_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Exporter les clients (pour sauvegarde)
  exportClients(): string {
    const clients = this.getClients();
    return JSON.stringify(clients, null, 2);
  }

  // Importer les clients (depuis sauvegarde)
  importClients(jsonData: string): boolean {
    try {
      const clients = JSON.parse(jsonData);
      if (Array.isArray(clients)) {
        this.saveClients(clients);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur lors de l\'importation des clients:', error);
      return false;
    }
  }
}

export const clientService = new ClientService();