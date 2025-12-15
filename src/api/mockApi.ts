// Mock API Layer - Simulates backend with realistic delays

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Local Storage Keys
const STORAGE_KEYS = {
  CLIENTS: 'lexflow_clients',
  DRAFTS: 'lexflow_drafts',
  DOCUMENTS: 'lexflow_documents',
  MATTERS: 'lexflow_matters',
  MESSAGES: 'lexflow_messages',
  NOTIFICATIONS: 'lexflow_notifications',
  TEMPLATES: 'lexflow_templates',
};

// Initialize mock data if not exists
const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.CLIENTS)) {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify([
      { id: '1', name: 'ABC Pvt Ltd', gstin: '29ABCDE1234F1Z5', pan: 'ABCDE1234F', type: 'Company', status: 'active' },
      { id: '2', name: 'XYZ Industries', gstin: '27XYZAB5678G1Z2', pan: 'XYZAB5678G', type: 'Company', status: 'active' },
      { id: '3', name: 'Tech Solutions Pvt Ltd', gstin: '19TECHZ9876H1Z9', pan: 'TECHZ9876H', type: 'Company', status: 'active' },
    ]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.DRAFTS)) {
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify([
      { id: '1', title: 'Reply to GST Notice - SCN/2025/1234', clientId: '1', clientName: 'ABC Pvt Ltd', status: 'ai-generated', lastEdited: new Date().toISOString(), content: '<p>Draft content here...</p>' },
      { id: '2', title: 'Income Tax Appeal - AY 2024-25', clientId: '2', clientName: 'XYZ Industries', status: 'in-progress', lastEdited: new Date(Date.now() - 86400000).toISOString(), content: '<p>Appeal draft...</p>' },
      { id: '3', title: 'Board Resolution - AGM 2025', clientId: '3', clientName: 'Tech Solutions Pvt Ltd', status: 'human-reviewed', lastEdited: new Date(Date.now() - 259200000).toISOString(), content: '<p>Resolution draft...</p>' },
    ]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.DOCUMENTS)) {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify([
      { id: '1', name: 'GST Notice SCN-2025-1234.pdf', clientId: '1', type: 'Notice', domain: 'GST', date: '2025-11-15', size: '2.4 MB', summary: 'Show cause notice regarding input tax credit discrepancies for Q2 2025' },
      { id: '2', name: 'Income Tax Assessment Order.pdf', clientId: '2', type: 'Order', domain: 'Income Tax', date: '2025-11-20', size: '1.8 MB', summary: 'Assessment order for AY 2024-25 with additions under Section 68' },
      { id: '3', name: 'Vendor Agreement - ABC Corp.docx', clientId: '1', type: 'Contract', domain: 'Corporate', date: '2025-11-25', size: '856 KB', summary: 'Service agreement with payment terms and deliverables' },
    ]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([
      { id: '1', title: 'New GST Circular 215/2025', description: 'Clarification on Input Tax Credit for construction services', date: '2025-12-04', type: 'law-update', read: false },
      { id: '2', title: 'Budget 2026 Highlights', description: 'Key changes in corporate tax rates and incentives', date: '2025-12-03', type: 'law-update', read: false },
      { id: '3', title: 'GSTR-3B Due - ABC Pvt Ltd', description: 'Filing due in 3 days', date: '2025-12-04', type: 'deadline', read: false },
      { id: '4', title: 'Income Tax Notice Response Due', description: 'Response to Section 143(2) notice for XYZ Industries due in 5 days', date: '2025-12-02', type: 'deadline', read: false },
      { id: '5', title: 'New TDS Rate Changes', description: 'Updated TDS rates effective from January 2026 for professional services', date: '2025-12-01', type: 'law-update', read: false },
      { id: '6', title: 'Client Message - Tech Solutions', description: 'New query regarding GST registration for additional business vertical', date: '2025-12-03', type: 'client', read: false },
    ]));
  }
};

initializeStorage();

// Dashboard API
export const dashboardApi = {
  getCriticalItems: async () => {
    await delay(500);
    return {
      gstDue: 3,
      tdsDue: 2,
      notices: 5,
      hearings: 1,
      items: [
        { id: '1', type: 'GST Return', title: 'GSTR-3B Filing - ABC Pvt Ltd', deadline: '2025-12-20', status: 'urgent', clientId: '1' },
        { id: '2', type: 'TDS Return', title: 'Form 24Q - Q3 FY 2025-26', deadline: '2025-12-31', status: 'pending' },
        { id: '3', type: 'Notice', title: 'Income Tax Notice - PAN ABCDE1234F', deadline: '2026-01-15', status: 'action-required', clientId: '1' },
      ]
    };
  },

  getSmartAlerts: async () => {
    await delay(400);
    const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
    return notifications;
  },

  getActiveDrafts: async () => {
    await delay(300);
    const drafts = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFTS) || '[]');
    return drafts;
  },

  markNotificationRead: async (id: string) => {
    await delay(200);
    const notifications = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
    const updated = notifications.map((n: any) => n.id === id ? { ...n, read: true } : n);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
    return { success: true };
  },
};

// Drafting Studio API
export const draftingApi = {
  getTemplates: async () => {
    await delay(600);
    return [
      { id: '1', name: 'Reply to GST Show Cause Notice', description: 'Standard format for SCN replies', category: 'GST & Indirect Tax', popular: true },
      { id: '2', name: 'GST Refund Application', description: 'Format for claiming GST refunds', category: 'GST & Indirect Tax', popular: false },
      { id: '3', name: 'Reply to Income Tax Notice', description: 'Response to Section 143(2) notice', category: 'Income Tax', popular: true },
      { id: '4', name: 'Board Resolution - General', description: 'Multi-purpose board resolution', category: 'Corporate & ROC', popular: true },
    ];
  },

  getDraft: async (id: string) => {
    await delay(400);
    const drafts = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFTS) || '[]');
    return drafts.find((d: any) => d.id === id);
  },

  createDraft: async (data: any) => {
    await delay(800);
    const drafts = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFTS) || '[]');
    const newDraft = {
      id: Date.now().toString(),
      ...data,
      status: 'ai-generated',
      lastEdited: new Date().toISOString(),
      content: '<h2>Generated Draft</h2><p>This is an AI-generated draft based on your template selection. Edit as needed...</p>',
    };
    drafts.push(newDraft);
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts));
    return newDraft;
  },

  updateDraft: async (id: string, updates: any) => {
    await delay(300);
    const drafts = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFTS) || '[]');
    const updated = drafts.map((d: any) => 
      d.id === id ? { ...d, ...updates, lastEdited: new Date().toISOString() } : d
    );
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(updated));
    return updated.find((d: any) => d.id === id);
  },

  deleteDraft: async (id: string) => {
    await delay(300);
    const drafts = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAFTS) || '[]');
    const filtered = drafts.filter((d: any) => d.id !== id);
    localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(filtered));
    return { success: true };
  },

  generateWithAI: async (prompt: string) => {
    await delay(2000); // Simulate AI processing
    return {
      content: `<h2>AI-Generated Content</h2><p>Based on your request: "${prompt}"</p><p>This is a simulated AI response. In production, this would contain the actual generated legal document based on your template and client details.</p>`,
    };
  },

  // AI Rewrite Suggestions Endpoint - Backend Integration Ready
  getRewriteSuggestions: async (content: string, context?: string) => {
    await delay(1500); // Simulate AI processing
    // POST /api/drafting/rewrite-suggestions
    // Body: { content: string, context?: string }
    // Returns: { suggestions: RewriteSuggestion[] }
    return {
      suggestions: [
        {
          id: '1',
          title: 'More Concise',
          preview: content.length > 100 ? content.substring(0, 100) + '...' : content,
          description: 'Shortened version focusing on key points',
          type: 'concise' as const,
        },
        {
          id: '2', 
          title: 'More Persuasive',
          preview: 'With due respect, we submit that ' + (content.length > 80 ? content.substring(0, 80) + '...' : content),
          description: 'Stronger language with emphasis on key arguments',
          type: 'persuasive' as const,
        },
        {
          id: '3',
          title: 'More Formal',
          preview: content.replace(/don't/gi, 'do not').replace(/can't/gi, 'cannot').substring(0, 100) + '...',
          description: 'Professional tone suitable for court submissions',
          type: 'formal' as const,
        },
      ],
    };
  },

  // Apply specific rewrite suggestion - Backend Integration Ready
  applyRewriteSuggestion: async (suggestionId: string, originalContent: string) => {
    await delay(2000);
    // POST /api/drafting/apply-rewrite
    // Body: { suggestionId: string, originalContent: string }
    // Returns: { rewrittenContent: string }
    let rewritten = originalContent;
    switch (suggestionId) {
      case '1': // Concise
        rewritten = originalContent.split('\n').filter((_, i) => i % 2 === 0 || i < 3).join('\n');
        break;
      case '2': // Persuasive
        rewritten = 'With due respect, we hereby submit that:\n\n' + originalContent.replace(/may/gi, 'shall').replace(/should/gi, 'must');
        break;
      case '3': // Formal
        rewritten = originalContent.replace(/don't/gi, 'do not').replace(/won't/gi, 'will not').replace(/can't/gi, 'cannot').replace(/I'm/gi, 'I am');
        break;
    }
    return { rewrittenContent: rewritten };
  },

  // Custom Template Import Endpoint - Backend Integration Ready
  importCustomTemplate: async (file: File) => {
    await delay(1500);
    // POST /api/drafting/import-template
    // Body: FormData with file
    // Returns: { template: Template }
    const content = await file.text();
    return {
      template: {
        id: `custom-${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, ''),
        description: 'Custom imported template',
        category: 'Custom Templates',
        isCustom: true,
        content: content,
        popular: false,
      },
    };
  },

  // Fetch custom templates - Backend Integration Ready
  getCustomTemplates: async () => {
    await delay(400);
    // GET /api/drafting/custom-templates
    // Returns: { templates: Template[] }
    const stored = localStorage.getItem('lexflow_custom_templates');
    return stored ? JSON.parse(stored) : [];
  },

  // Save custom template
  saveCustomTemplate: async (template: any) => {
    await delay(300);
    const templates = JSON.parse(localStorage.getItem('lexflow_custom_templates') || '[]');
    templates.push(template);
    localStorage.setItem('lexflow_custom_templates', JSON.stringify(templates));
    return template;
  },

  // Delete custom template
  deleteCustomTemplate: async (id: string) => {
    await delay(300);
    const templates = JSON.parse(localStorage.getItem('lexflow_custom_templates') || '[]');
    const filtered = templates.filter((t: any) => t.id !== id);
    localStorage.setItem('lexflow_custom_templates', JSON.stringify(filtered));
    return { success: true };
  },
};

// Research API
export const researchApi = {
  search: async (query: string, filters?: any) => {
    await delay(1500);
    return {
      results: [
        {
          id: '1',
          title: 'Commissioner of GST vs ABC Industries Ltd',
          citation: '[2024] GSTAT 1234',
          court: 'GST Appellate Tribunal',
          year: '2024',
          summary: 'Input tax credit cannot be denied merely on technical grounds when substantial compliance is established. The appellant had maintained proper records and there was no allegation of fraud.',
          relevance: 92,
          keywords: ['ITC', 'technical compliance', 'substantial compliance'],
        },
        {
          id: '2',
          title: 'XYZ Corp vs Income Tax Officer',
          citation: '[2023] ITR 5678',
          court: 'Income Tax Appellate Tribunal',
          year: '2023',
          summary: 'Reassessment proceedings under Section 148 require concrete material to form belief. Mere change of opinion does not justify reopening.',
          relevance: 88,
          keywords: ['reassessment', 'Section 148', 'change of opinion'],
        },
        {
          id: '3',
          title: 'Union of India vs DEF Traders',
          citation: '[2024] HC 9012',
          court: 'High Court',
          year: '2024',
          summary: 'E-commerce operators liability for TCS under GST. Detailed analysis of collection at source provisions.',
          relevance: 75,
          keywords: ['e-commerce', 'TCS', 'GST'],
        },
      ],
      query,
      totalResults: 3,
    };
  },

  getDocument: async (id: string) => {
    await delay(800);
    return {
      id,
      fullText: 'Full judgment text would appear here...',
      ratio: 'The key legal principle established in this case is that substantial compliance should be preferred over technical compliance when there is no allegation of fraud or misuse.',
      keyParagraphs: [
        { number: 12, text: 'The appellant has maintained all records as required under the Act...' },
        { number: 18, text: 'There is no material to suggest any fraudulent intent...' },
        { number: 24, text: 'Technical defects cannot be a ground for denying legitimate claims...' },
      ],
      relevantSections: ['Section 16(2)', 'Section 16(4)', 'Rule 36'],
    };
  },
};

// Clients API
export const clientsApi = {
  getClients: async () => {
    await delay(500);
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIENTS) || '[]');
  },

  getClient: async (id: string) => {
    await delay(400);
    const clients = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIENTS) || '[]');
    return clients.find((c: any) => c.id === id);
  },

  createClient: async (data: any) => {
    await delay(500);
    const clients = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIENTS) || '[]');
    const newClient = {
      id: Date.now().toString(),
      ...data,
      status: 'active',
    };
    clients.push(newClient);
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    return newClient;
  },

  updateClient: async (id: string, updates: any) => {
    await delay(400);
    const clients = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIENTS) || '[]');
    const updated = clients.map((c: any) => c.id === id ? { ...c, ...updates } : c);
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(updated));
    return updated.find((c: any) => c.id === id);
  },

  deleteClient: async (id: string) => {
    await delay(400);
    const clients = JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIENTS) || '[]');
    const filtered = clients.filter((c: any) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(filtered));
    return { success: true };
  },
};

// Knowledge Vault API
export const knowledgeApi = {
  getDocuments: async (filters?: any) => {
    await delay(600);
    let documents = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCUMENTS) || '[]');
    
    // Apply filters if provided
    if (filters?.clientId) {
      documents = documents.filter((d: any) => d.clientId === filters.clientId);
    }
    if (filters?.type) {
      documents = documents.filter((d: any) => d.type === filters.type);
    }
    if (filters?.domain) {
      documents = documents.filter((d: any) => d.domain === filters.domain);
    }
    if (filters?.search) {
      documents = documents.filter((d: any) => 
        d.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        d.summary.toLowerCase().includes(filters.search.toLowerCase())
      );
    }
    
    return documents;
  },

  uploadDocument: async (file: File, metadata: any) => {
    await delay(2000); // Simulate upload and processing
    const documents = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCUMENTS) || '[]');
    const newDoc = {
      id: Date.now().toString(),
      name: file.name,
      ...metadata,
      date: new Date().toISOString().split('T')[0],
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      summary: 'AI-generated summary will appear here after processing...',
    };
    documents.push(newDoc);
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
    return newDoc;
  },

  deleteDocument: async (id: string) => {
    await delay(300);
    const documents = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCUMENTS) || '[]');
    const filtered = documents.filter((d: any) => d.id !== id);
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(filtered));
    return { success: true };
  },

  getDocument: async (id: string) => {
    await delay(400);
    const documents = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCUMENTS) || '[]');
    return documents.find((d: any) => d.id === id);
  },
};

// Compliance API
export const complianceApi = {
  uploadFile: async (file: File, type: string) => {
    await delay(1500);
    return {
      success: true,
      fileId: Date.now().toString(),
      fileName: file.name,
      status: 'uploaded',
    };
  },

  reconcile: async (fileId: string) => {
    await delay(3000); // Simulate reconciliation processing
    return {
      summary: {
        totalInvoices: 1248,
        matchedInvoices: 1180,
        mismatches: 68,
        totalValue: 45680000,
        mismatchValue: 2340000,
      },
      mismatches: [
        { invoiceNo: 'INV-2025-001', gstin: '29ABCDE1234F1Z5', amount: 50000, issue: 'Not found in GSTR-2B' },
        { invoiceNo: 'INV-2025-045', gstin: '27XYZAB5678G1Z2', amount: 75000, issue: 'Amount mismatch' },
        { invoiceNo: 'INV-2025-089', gstin: '19TECHZ9876H1Z9', amount: 120000, issue: 'Ineligible ITC' },
      ],
    };
  },

  getDeadlines: async (month: string) => {
    await delay(400);
    return [
      { date: '2025-12-11', title: 'GSTR-1', description: 'Monthly return for Nov 2025', clients: 12 },
      { date: '2025-12-20', title: 'GSTR-3B', description: 'Summary return for Nov 2025', clients: 15 },
      { date: '2025-12-31', title: 'TDS Return', description: 'Form 24Q for Q3', clients: 8 },
    ];
  },
};

export default {
  dashboard: dashboardApi,
  drafting: draftingApi,
  research: researchApi,
  clients: clientsApi,
  knowledge: knowledgeApi,
  compliance: complianceApi,
};
