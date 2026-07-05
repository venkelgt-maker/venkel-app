// ===== ÉTAT GLOBAL =====
let currentUser = null;
let currentModule = 'dashboard';
let currentEditId = null;
let allMissions = [];
let allClients = [];
let allChauffeurs = [];
let allSousTraitants = [];
let allVehicules = [];

// ===== AUTHENTIFICATION =====
auth.onAuthStateChanged(user => {
    if (user) {
        currentUser = user;
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('appContainer').style.display = 'flex';
        document.getElementById('userEmail').textContent = user.email;
        initializeApp();
    } else {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('appContainer').style.display = 'none';
    }
});

document.getElementById('googleLoginBtn').addEventListener('click', () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider).catch(error => {
        alert('Erreur de connexion: ' + error.message);
    });
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    auth.signOut().then(() => {
        currentUser = null;
        allMissions = [];
        allClients = [];
        allChauffeurs = [];
        allSousTraitants = [];
        allVehicules = [];
    });
});

// ===== INITIALISATION =====
function initializeApp() {
    loadAllData();
    setupMenuListeners();
    setupModuleListeners();
    setupDashboard();
}

function setupMenuListeners() {
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            switchModule(item.dataset.module);
        });
    });
}

function switchModule(moduleName) {
    document.querySelectorAll('.module').forEach(m => m.classList.remove('active'));
    document.getElementById('module-' + moduleName).classList.add('active');
    currentModule = moduleName;

    // Initialiser le module
    switch(moduleName) {
        case 'missions':
            loadMissionsView();
            break;
        case 'clients':
            loadClientsView();
            break;
        case 'chauffeurs':
            loadChauffeursView();
            break;
        case 'soustrait':
            loadSousTraitantsView();
            break;
        case 'vehicules':
            loadVehiculesView();
            break;
        case 'calendrier':
            loadCalendarView();
            break;
        case 'dashboard':
            updateDashboard();
            break;
    }
}

// ===== CHARGEMENT DES DONNÉES =====
async function loadAllData() {
    const userId = currentUser.uid;
    
    try {
        // Charger les clients
        const clientsSnapshot = await db.collection('users').doc(userId)
            .collection('clients').get();
        allClients = clientsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Charger les missions
        const missionsSnapshot = await db.collection('users').doc(userId)
            .collection('missions').get();
        allMissions = missionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Charger les chauffeurs
        const chauffSnapshot = await db.collection('users').doc(userId)
            .collection('chauffeurs').get();
        allChauffeurs = chauffSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Charger les sous-traitants
        const stSnapshot = await db.collection('users').doc(userId)
            .collection('sous_traitants').get();
        allSousTraitants = stSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Charger les véhicules
        const vehSnapshot = await db.collection('users').doc(userId)
            .collection('vehicules').get();
        allVehicules = vehSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        console.log('Données chargées avec succès');
        updateDashboard();
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
    }
}

// ===== TABLEAU DE BORD =====
function setupDashboard() {
    // Boutons des modales
    document.getElementById('btnNewMission').addEventListener('click', () => openMissionModal());
    document.getElementById('btnNewClient').addEventListener('click', () => openClientModal());
    document.getElementById('btnNewChauffeur').addEventListener('click', () => openChauffeurModal());
    document.getElementById('btnNewSousT').addEventListener('click', () => openSoustraitModal());
    document.getElementById('btnNewVehicule').addEventListener('click', () => openVehiculeModal());

    // Fermer modales
    document.querySelectorAll('.btn-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('show');
        });
    });

    // Formulaires
    document.getElementById('missionForm').addEventListener('submit', saveMission);
    document.getElementById('clientForm').addEventListener('submit', saveClient);
    document.getElementById('chauffeurForm').addEventListener('submit', saveChauffeur);
    document.getElementById('soustraitForm').addEventListener('submit', saveSousTraitant);
    document.getElementById('vehiculeForm').addEventListener('submit', saveVehicule);

    // Date du jour par défaut
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('missionDate').value = today;
}

function updateDashboard() {
    const today = new Date().toDateString();

    // Missions du jour
    const missionsAujourdhui = allMissions.filter(m => {
        const mDate = new Date(m.date).toDateString();
        return mDate === today;
    });

    document.getElementById('stat-livraisons').textContent = missionsAujourdhui.length;

    // Chiffre d'affaires
    const caAujourdhui = missionsAujourdhui.reduce((sum, m) => sum + (parseFloat(m.prixVente) || 0), 0);
    document.getElementById('stat-ca-jour').textContent = caAujourdhui.toFixed(2) + ' €';

    const caTotal = allMissions.reduce((sum, m) => sum + (parseFloat(m.prixVente) || 0), 0);
    document.getElementById('stat-ca-total').textContent = caTotal.toFixed(2) + ' €';

    // Véhicules en maintenance
    const vehiculesEntretien = allVehicules.filter(v => v.contrTechDate && new Date(v.contrTechDate) < new Date());
    document.getElementById('stat-maintenance').textContent = vehiculesEntretien.length;

    // Afficher les missions du jour
    const tbody = document.getElementById('dash-missions-body');
    if (missionsAujourdhui.length > 0) {
        tbody.innerHTML = missionsAujourdhui.map(m => {
            const client = allClients.find(c => c.id === m.clientId);
            const assignee = m.typeAssigne === 'chauffeur' 
                ? allChauffeurs.find(c => c.id === m.assigneId) 
                : allSousTraitants.find(s => s.id === m.assigneId);
            
            return `<tr>
                <td><strong>${m.numeroOrdre}</strong></td>
                <td>${client ? client.nom : 'N/A'}</td>
                <td>${m.chargePerso || 'N/A'}</td>
                <td><span class="status-badge ${getStatusClass(m.statut)}">${m.statut}</span></td>
                <td>${assignee ? assignee.nom || assignee.raison_sociale : 'N/A'}</td>
            </tr>`;
        }).join('');
    } else {
        tbody.innerHTML = '<tr><td colspan="5" class="empty">Pas de missions aujourd\'hui</td></tr>';
    }

    // Rappels
    updateReminders();
}

function updateReminders() {
    const reminders = [];
    const today = new Date();

    // Contrôles techniques
    allVehicules.forEach(v => {
        if (v.contrTechDate) {
            const date = new Date(v.contrTechDate);
            const daysLeft = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
            if (daysLeft > 0 && daysLeft <= 30) {
                reminders.push({
                    type: 'Contrôle technique',
                    desc: `${v.plaque} dans ${daysLeft} jour(s)`,
                    date: v.contrTechDate,
                    urgent: daysLeft <= 7
                });
            }
        }
    });

    // Permis
    allChauffeurs.forEach(c => {
        if (c.permisDate) {
            const date = new Date(c.permisDate);
            const daysLeft = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
            if (daysLeft > 0 && daysLeft <= 30) {
                reminders.push({
                    type: 'Permis',
                    desc: `${c.nom} ${c.prenom} dans ${daysLeft} jour(s)`,
                    date: c.permisDate,
                    urgent: daysLeft <= 7
                });
            }
        }
    });

    const remindersHtml = reminders.length > 0
        ? reminders.map(r => `
            <div class="reminder-item ${r.urgent ? 'urgent' : ''}">
                <div>
                    <div class="reminder-text">⚠️ ${r.type}: ${r.desc}</div>
                </div>
            </div>
        `).join('')
        : '<p class="empty">Aucun rappel</p>';

    document.getElementById('dash-rappels').innerHTML = remindersHtml;
}

// ===== MODULE MISSIONS =====
async function generateMissionNumber() {
    const missionCount = allMissions.length + 1;
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    return `ORD-${year}${month}-${String(missionCount).padStart(4, '0')}`;
}

function openMissionModal(missionId = null) {
    currentEditId = missionId;
    const modal = document.getElementById('missionModal');
    
    if (missionId) {
        const mission = allMissions.find(m => m.id === missionId);
        document.getElementById('missionNum').value = mission.numeroOrdre;
        document.getElementById('missionDate').value = mission.date;
        document.getElementById('missionClient').value = mission.clientId;
        document.getElementById('missionChargePerso').value = mission.chargePerso || '';
        document.getElementById('missionLivraison').value = mission.livraison || '';
        document.getElementById('missionMarchandise').value = mission.marchandise || '';
        document.getElementById('missionRefClient').value = mission.refClient || '';
        document.getElementById('missionPrixVente').value = mission.prixVente || '';
        document.getElementById('missionPrixSousT').value = mission.prixSousT || '';
        document.getElementById('missionTypeAssigne').value = mission.typeAssigne;
        document.getElementById('missionAssigne').value = mission.assigneId;
        document.getElementById('missionStatut').value = mission.statut;
        document.getElementById('missionObservations').value = mission.observations || '';
    } else {
        generateMissionNumber().then(num => {
            document.getElementById('missionNum').value = num;
        });
        document.getElementById('missionForm').reset();
        document.getElementById('missionDate').value = new Date().toISOString().split('T')[0];
    }

    updateMissionSelects();
    modal.classList.add('show');
}

function closeMissionModal() {
    document.getElementById('missionModal').classList.remove('show');
    currentEditId = null;
}

function updateMissionSelects() {
    // Remplir clients
    const clientSelect = document.getElementById('missionClient');
    clientSelect.innerHTML = '<option value="">Sélectionner un client...</option>' + 
        allClients.map(c => `<option value="${c.id}">${c.nom}</option>`).join('');

    // Remplir chauffeurs et sous-traitants
    const assigneSelect = document.getElementById('missionAssigne');
    const typeSelect = document.getElementById('missionTypeAssigne');
    
    typeSelect.addEventListener('change', () => {
        const type = typeSelect.value;
        const items = type === 'chauffeur' ? allChauffeurs : allSousTraitants;
        assigneSelect.innerHTML = items.map(i => 
            `<option value="${i.id}">${i.nom || i.raison_sociale}</option>`
        ).join('');
    });

    // Initialiser
    const type = typeSelect.value || 'chauffeur';
    const items = type === 'chauffeur' ? allChauffeurs : allSousTraitants;
    assigneSelect.innerHTML = items.map(i => 
        `<option value="${i.id}">${i.nom || i.raison_sociale}</option>`
    ).join('');
}

async function saveMission(e) {
    e.preventDefault();
    
    const missionData = {
        numeroOrdre: document.getElementById('missionNum').value,
        date: document.getElementById('missionDate').value,
        clientId: document.getElementById('missionClient').value,
        chargePerso: document.getElementById('missionChargePerso').value,
        livraison: document.getElementById('missionLivraison').value,
        marchandise: document.getElementById('missionMarchandise').value,
        refClient: document.getElementById('missionRefClient').value,
        prixVente: parseFloat(document.getElementById('missionPrixVente').value),
        prixSousT: parseFloat(document.getElementById('missionPrixSousT').value) || 0,
        typeAssigne: document.getElementById('missionTypeAssigne').value,
        assigneId: document.getElementById('missionAssigne').value,
        statut: document.getElementById('missionStatut').value,
        observations: document.getElementById('missionObservations').value,
        createdAt: currentEditId ? allMissions.find(m => m.id === currentEditId).createdAt : new Date().toISOString()
    };

    try {
        if (currentEditId) {
            await db.collection('users').doc(currentUser.uid)
                .collection('missions').doc(currentEditId).update(missionData);
        } else {
            await db.collection('users').doc(currentUser.uid)
                .collection('missions').add(missionData);
        }
        
        closeMissionModal();
        loadAllData();
        showNotification('Mission enregistrée avec succès');
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    }
}

function loadMissionsView() {
    updateMissionSelects();
    renderMissionsTable();
    
    // Filtres
    document.getElementById('filterMission').addEventListener('keyup', renderMissionsTable);
    document.getElementById('filterStatus').addEventListener('change', renderMissionsTable);
}

function renderMissionsTable() {
    const filterText = (document.getElementById('filterMission').value || '').toLowerCase();
    const filterStatus = document.getElementById('filterStatus').value;

    let filtered = allMissions;
    
    if (filterText) {
        filtered = filtered.filter(m => {
            const client = allClients.find(c => c.id === m.clientId);
            return (m.numeroOrdre.toLowerCase().includes(filterText) ||
                    (client && client.nom.toLowerCase().includes(filterText)));
        });
    }

    if (filterStatus) {
        filtered = filtered.filter(m => m.statut === filterStatus);
    }

    const tbody = document.getElementById('missionsTableBody');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty">Aucune mission</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(m => {
        const client = allClients.find(c => c.id === m.clientId);
        const assignee = m.typeAssigne === 'chauffeur' 
            ? allChauffeurs.find(c => c.id === m.assigneId) 
            : allSousTraitants.find(s => s.id === m.assigneId);

        const statusClass = {
            'À faire': 'todo',
            'En cours': 'en-cours',
            'Terminé': 'termine',
            'Facturé': 'facture'
        }[m.statut] || 'todo';

        return `<tr>
            <td><strong>${m.numeroOrdre}</strong></td>
            <td>${m.date}</td>
            <td>${client ? client.nom : 'N/A'}</td>
            <td>${m.chargePerso || 'N/A'}</td>
            <td>${m.livraison || 'N/A'}</td>
            <td>${m.prixVente.toFixed(2)} €</td>
            <td><span class="status-badge ${statusClass}">${m.statut}</span></td>
            <td>${assignee ? (assignee.nom || assignee.raison_sociale) : 'N/A'}</td>
            <td>
                <button class="btn-danger" onclick="editMission('${m.id}')">✏️ Éditer</button>
                <button class="btn-danger" onclick="deleteMission('${m.id}')">🗑️ Supprimer</button>
            </td>
        </tr>`;
    }).join('');
}

function editMission(missionId) {
    openMissionModal(missionId);
}

async function deleteMission(missionId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette mission ?')) {
        try {
            await db.collection('users').doc(currentUser.uid)
                .collection('missions').doc(missionId).delete();
            loadAllData();
            showNotification('Mission supprimée');
        } catch (error) {
            showNotification('Erreur: ' + error.message, 'error');
        }
    }
}

// ===== MODULE CLIENTS =====
function openClientModal(clientId = null) {
    currentEditId = clientId;
    const modal = document.getElementById('clientModal');
    
    if (clientId) {
        const client = allClients.find(c => c.id === clientId);
        document.getElementById('clientNom').value = client.nom || '';
        document.getElementById('clientContact').value = client.contact || '';
        document.getElementById('clientAdresse').value = client.adresse || '';
        document.getElementById('clientTel').value = client.tel || '';
        document.getElementById('clientEmail').value = client.email || '';
        document.getElementById('clientSiret').value = client.siret || '';
        document.getElementById('clientTVA').value = client.tva || '';
        document.getElementById('clientCondition').value = client.condition || '';
        document.getElementById('clientObservations').value = client.observations || '';
    } else {
        document.getElementById('clientForm').reset();
    }
    
    modal.classList.add('show');
}

function closeClientModal() {
    document.getElementById('clientModal').classList.remove('show');
    currentEditId = null;
}

async function saveClient(e) {
    e.preventDefault();
    
    const clientData = {
        nom: document.getElementById('clientNom').value,
        contact: document.getElementById('clientContact').value,
        adresse: document.getElementById('clientAdresse').value,
        tel: document.getElementById('clientTel').value,
        email: document.getElementById('clientEmail').value,
        siret: document.getElementById('clientSiret').value,
        tva: document.getElementById('clientTVA').value,
        condition: document.getElementById('clientCondition').value,
        observations: document.getElementById('clientObservations').value
    };

    try {
        if (currentEditId) {
            await db.collection('users').doc(currentUser.uid)
                .collection('clients').doc(currentEditId).update(clientData);
        } else {
            await db.collection('users').doc(currentUser.uid)
                .collection('clients').add(clientData);
        }
        
        closeClientModal();
        loadAllData();
        showNotification('Client enregistré');
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    }
}

function loadClientsView() {
    renderClientsCards();
    
    document.getElementById('filterClient').addEventListener('keyup', renderClientsCards);
}

function renderClientsCards() {
    const filterText = (document.getElementById('filterClient').value || '').toLowerCase();
    let filtered = allClients;

    if (filterText) {
        filtered = filtered.filter(c => 
            c.nom.toLowerCase().includes(filterText) ||
            (c.contact && c.contact.toLowerCase().includes(filterText))
        );
    }

    const container = document.getElementById('clientsList');
    
    if (filtered.length === 0) {
        container.innerHTML = '<p class="empty">Aucun client</p>';
        return;
    }

    container.innerHTML = filtered.map(c => {
        const missions = allMissions.filter(m => m.clientId === c.id).length;
        return `<div class="card">
            <div class="card-header">
                <div class="card-title">${c.nom}</div>
                <div class="card-actions">
                    <button onclick="openClientModal('${c.id}')">✏️ Éditer</button>
                    <button onclick="deleteClient('${c.id}')" class="btn-danger">🗑️</button>
                </div>
            </div>
            <div class="card-content">
                <div class="card-field">
                    <span class="card-label">Contact</span>
                    <span class="card-value">${c.contact || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Téléphone</span>
                    <span class="card-value">${c.tel || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Email</span>
                    <span class="card-value">${c.email || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Adresse</span>
                    <span class="card-value">${c.adresse || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Missions</span>
                    <span class="card-value">${missions}</span>
                </div>
            </div>
        </div>`;
    }).join('');
}

async function deleteClient(clientId) {
    if (confirm('Êtes-vous sûr ? Les missions associées ne seront pas supprimées.')) {
        try {
            await db.collection('users').doc(currentUser.uid)
                .collection('clients').doc(clientId).delete();
            loadAllData();
            showNotification('Client supprimé');
        } catch (error) {
            showNotification('Erreur: ' + error.message, 'error');
        }
    }
}

// ===== MODULE CHAUFFEURS =====
function openChauffeurModal(chauffeurId = null) {
    currentEditId = chauffeurId;
    const modal = document.getElementById('chauffeurModal');
    
    if (chauffeurId) {
        const ch = allChauffeurs.find(c => c.id === chauffeurId);
        document.getElementById('chauffeurNom').value = ch.nom || '';
        document.getElementById('chauffeurPrenom').value = ch.prenom || '';
        document.getElementById('chauffeurTel').value = ch.tel || '';
        document.getElementById('chauffeurAdresse').value = ch.adresse || '';
        document.getElementById('chauffeurPermis').value = ch.permis || '';
        document.getElementById('chauffeurPermisDate').value = ch.permisDate || '';
        document.getElementById('chauffeurObservations').value = ch.observations || '';
    } else {
        document.getElementById('chauffeurForm').reset();
    }
    
    modal.classList.add('show');
}

function closeChauffeurModal() {
    document.getElementById('chauffeurModal').classList.remove('show');
    currentEditId = null;
}

async function saveChauffeur(e) {
    e.preventDefault();
    
    const data = {
        nom: document.getElementById('chauffeurNom').value,
        prenom: document.getElementById('chauffeurPrenom').value,
        tel: document.getElementById('chauffeurTel').value,
        adresse: document.getElementById('chauffeurAdresse').value,
        permis: document.getElementById('chauffeurPermis').value,
        permisDate: document.getElementById('chauffeurPermisDate').value,
        observations: document.getElementById('chauffeurObservations').value
    };

    try {
        if (currentEditId) {
            await db.collection('users').doc(currentUser.uid)
                .collection('chauffeurs').doc(currentEditId).update(data);
        } else {
            await db.collection('users').doc(currentUser.uid)
                .collection('chauffeurs').add(data);
        }
        
        closeChauffeurModal();
        loadAllData();
        showNotification('Chauffeur enregistré');
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    }
}

function loadChauffeursView() {
    renderChauffeursCards();
    document.getElementById('filterChauffeur').addEventListener('keyup', renderChauffeursCards);
}

function renderChauffeursCards() {
    const filterText = (document.getElementById('filterChauffeur').value || '').toLowerCase();
    let filtered = allChauffeurs;

    if (filterText) {
        filtered = filtered.filter(c => 
            (c.nom && c.nom.toLowerCase().includes(filterText)) ||
            (c.prenom && c.prenom.toLowerCase().includes(filterText))
        );
    }

    const container = document.getElementById('chauffeursList');
    
    if (filtered.length === 0) {
        container.innerHTML = '<p class="empty">Aucun chauffeur</p>';
        return;
    }

    container.innerHTML = filtered.map(c => {
        const missions = allMissions.filter(m => m.assigneId === c.id && m.typeAssigne === 'chauffeur').length;
        const permisValide = c.permisDate && new Date(c.permisDate) > new Date();
        
        return `<div class="card">
            <div class="card-header">
                <div class="card-title">${c.nom} ${c.prenom}</div>
                <div class="card-actions">
                    <button onclick="openChauffeurModal('${c.id}')">✏️ Éditer</button>
                    <button onclick="deleteChauffeur('${c.id}')" class="btn-danger">🗑️</button>
                </div>
            </div>
            <div class="card-content">
                <div class="card-field">
                    <span class="card-label">Téléphone</span>
                    <span class="card-value">${c.tel || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Adresse</span>
                    <span class="card-value">${c.adresse || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Permis ${permisValide ? '✅' : '❌'}</span>
                    <span class="card-value">${c.permisDate ? c.permisDate : 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Missions</span>
                    <span class="card-value">${missions}</span>
                </div>
            </div>
        </div>`;
    }).join('');
}

async function deleteChauffeur(chauffeurId) {
    if (confirm('Supprimer ce chauffeur ?')) {
        try {
            await db.collection('users').doc(currentUser.uid)
                .collection('chauffeurs').doc(chauffeurId).delete();
            loadAllData();
            showNotification('Chauffeur supprimé');
        } catch (error) {
            showNotification('Erreur: ' + error.message, 'error');
        }
    }
}

// ===== MODULE SOUS-TRAITANTS =====
function openSoustraitModal(stId = null) {
    currentEditId = stId;
    const modal = document.getElementById('soustraitModal');
    
    if (stId) {
        const st = allSousTraitants.find(s => s.id === stId);
        document.getElementById('soustraitNom').value = st.raison_sociale || '';
        document.getElementById('soustraitContact').value = st.contact || '';
        document.getElementById('soustraitAdresse').value = st.adresse || '';
        document.getElementById('soustraitTel').value = st.tel || '';
        document.getElementById('soustraitEmail').value = st.email || '';
        document.getElementById('soustraitSiret').value = st.siret || '';
        document.getElementById('soustraitAssurance').value = st.assurance || '';
        document.getElementById('soustraitLicence').value = st.licence || '';
        document.getElementById('soustraitObservations').value = st.observations || '';
    } else {
        document.getElementById('soustraitForm').reset();
    }
    
    modal.classList.add('show');
}

function closeSoustraitModal() {
    document.getElementById('soustraitModal').classList.remove('show');
    currentEditId = null;
}

async function saveSousTraitant(e) {
    e.preventDefault();
    
    const data = {
        raison_sociale: document.getElementById('soustraitNom').value,
        contact: document.getElementById('soustraitContact').value,
        adresse: document.getElementById('soustraitAdresse').value,
        tel: document.getElementById('soustraitTel').value,
        email: document.getElementById('soustraitEmail').value,
        siret: document.getElementById('soustraitSiret').value,
        assurance: document.getElementById('soustraitAssurance').value,
        licence: document.getElementById('soustraitLicence').value,
        observations: document.getElementById('soustraitObservations').value
    };

    try {
        if (currentEditId) {
            await db.collection('users').doc(currentUser.uid)
                .collection('sous_traitants').doc(currentEditId).update(data);
        } else {
            await db.collection('users').doc(currentUser.uid)
                .collection('sous_traitants').add(data);
        }
        
        closeSoustraitModal();
        loadAllData();
        showNotification('Sous-traitant enregistré');
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    }
}

function loadSousTraitantsView() {
    renderSousTraitantsCards();
    document.getElementById('filterSousT').addEventListener('keyup', renderSousTraitantsCards);
}

function renderSousTraitantsCards() {
    const filterText = (document.getElementById('filterSousT').value || '').toLowerCase();
    let filtered = allSousTraitants;

    if (filterText) {
        filtered = filtered.filter(s => 
            (s.raison_sociale && s.raison_sociale.toLowerCase().includes(filterText)) ||
            (s.contact && s.contact.toLowerCase().includes(filterText))
        );
    }

    const container = document.getElementById('soustraitList');
    
    if (filtered.length === 0) {
        container.innerHTML = '<p class="empty">Aucun sous-traitant</p>';
        return;
    }

    container.innerHTML = filtered.map(s => {
        const missions = allMissions.filter(m => m.assigneId === s.id && m.typeAssigne === 'soustrait').length;
        const assuranceOk = s.assurance ? '✅' : '❌';
        
        return `<div class="card">
            <div class="card-header">
                <div class="card-title">${s.raison_sociale}</div>
                <div class="card-actions">
                    <button onclick="openSoustraitModal('${s.id}')">✏️ Éditer</button>
                    <button onclick="deleteSousTraitant('${s.id}')" class="btn-danger">🗑️</button>
                </div>
            </div>
            <div class="card-content">
                <div class="card-field">
                    <span class="card-label">Contact</span>
                    <span class="card-value">${s.contact || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Téléphone</span>
                    <span class="card-value">${s.tel || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Assurance ${assuranceOk}</span>
                    <span class="card-value">${s.assurance || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Missions</span>
                    <span class="card-value">${missions}</span>
                </div>
            </div>
        </div>`;
    }).join('');
}

async function deleteSousTraitant(stId) {
    if (confirm('Supprimer ce sous-traitant ?')) {
        try {
            await db.collection('users').doc(currentUser.uid)
                .collection('sous_traitants').doc(stId).delete();
            loadAllData();
            showNotification('Sous-traitant supprimé');
        } catch (error) {
            showNotification('Erreur: ' + error.message, 'error');
        }
    }
}

// ===== MODULE VÉHICULES =====
function openVehiculeModal(vehiculeId = null) {
    currentEditId = vehiculeId;
    const modal = document.getElementById('vehiculeModal');
    
    if (vehiculeId) {
        const v = allVehicules.find(v => v.id === vehiculeId);
        document.getElementById('vehiculePlaque').value = v.plaque || '';
        document.getElementById('vehiculeMarque').value = v.marque || '';
        document.getElementById('vehiculeModele').value = v.modele || '';
        document.getElementById('vehiculeKm').value = v.km || '';
        document.getElementById('vehiculeVidange').value = v.vidange || '';
        document.getElementById('vehiculeContrTech').value = v.contrTechDate || '';
        document.getElementById('vehiculePneus').value = v.pneus || '';
        document.getElementById('vehiculeFreins').value = v.freins || '';
        document.getElementById('vehiculeNotes').value = v.notes || '';
    } else {
        document.getElementById('vehiculeForm').reset();
    }
    
    modal.classList.add('show');
}

function closeVehiculeModal() {
    document.getElementById('vehiculeModal').classList.remove('show');
    currentEditId = null;
}

async function saveVehicule(e) {
    e.preventDefault();
    
    const data = {
        plaque: document.getElementById('vehiculePlaque').value,
        marque: document.getElementById('vehiculeMarque').value,
        modele: document.getElementById('vehiculeModele').value,
        km: parseInt(document.getElementById('vehiculeKm').value) || 0,
        vidange: parseInt(document.getElementById('vehiculeVidange').value) || 0,
        contrTechDate: document.getElementById('vehiculeContrTech').value,
        pneus: document.getElementById('vehiculePneus').value,
        freins: document.getElementById('vehiculeFreins').value,
        notes: document.getElementById('vehiculeNotes').value
    };

    try {
        if (currentEditId) {
            await db.collection('users').doc(currentUser.uid)
                .collection('vehicules').doc(currentEditId).update(data);
        } else {
            await db.collection('users').doc(currentUser.uid)
                .collection('vehicules').add(data);
        }
        
        closeVehiculeModal();
        loadAllData();
        showNotification('Véhicule enregistré');
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    }
}

function loadVehiculesView() {
    renderVehiculesCards();
    document.getElementById('filterVehicule').addEventListener('keyup', renderVehiculesCards);
}

function renderVehiculesCards() {
    const filterText = (document.getElementById('filterVehicule').value || '').toLowerCase();
    let filtered = allVehicules;

    if (filterText) {
        filtered = filtered.filter(v => 
            (v.plaque && v.plaque.toLowerCase().includes(filterText)) ||
            (v.marque && v.marque.toLowerCase().includes(filterText))
        );
    }

    const container = document.getElementById('vehiculesList');
    
    if (filtered.length === 0) {
        container.innerHTML = '<p class="empty">Aucun véhicule</p>';
        return;
    }

    container.innerHTML = filtered.map(v => {
        const contrTechOk = v.contrTechDate && new Date(v.contrTechDate) > new Date();
        
        return `<div class="card">
            <div class="card-header">
                <div class="card-title">${v.plaque}</div>
                <div class="card-actions">
                    <button onclick="openVehiculeModal('${v.id}')">✏️ Éditer</button>
                    <button onclick="deleteVehicule('${v.id}')" class="btn-danger">🗑️</button>
                </div>
            </div>
            <div class="card-content">
                <div class="card-field">
                    <span class="card-label">Marque</span>
                    <span class="card-value">${v.marque || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Modèle</span>
                    <span class="card-value">${v.modele || 'N/A'}</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Kilométrage</span>
                    <span class="card-value">${v.km || 0} km</span>
                </div>
                <div class="card-field">
                    <span class="card-label">Contrôle Technique ${contrTechOk ? '✅' : '⚠️'}</span>
                    <span class="card-value">${v.contrTechDate || 'N/A'}</span>
                </div>
            </div>
        </div>`;
    }).join('');
}

async function deleteVehicule(vehiculeId) {
    if (confirm('Supprimer ce véhicule ?')) {
        try {
            await db.collection('users').doc(currentUser.uid)
                .collection('vehicules').doc(vehiculeId).delete();
            loadAllData();
            showNotification('Véhicule supprimé');
        } catch (error) {
            showNotification('Erreur: ' + error.message, 'error');
        }
    }
}

// ===== MODULE CALENDRIER =====
let currentCalendarDate = new Date();

function loadCalendarView() {
    renderCalendar();
    
    document.getElementById('prevMonth').addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
        renderCalendar();
    });

    document.getElementById('viewDay').addEventListener('click', () => switchCalendarView('day'));
    document.getElementById('viewWeek').addEventListener('click', () => switchCalendarView('week'));
    document.getElementById('viewMonth').addEventListener('click', () => switchCalendarView('month'));
}

function renderCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    // Mois et année
    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    document.getElementById('calendarMonthYear').textContent = `${monthNames[month]} ${year}`;

    // Créer le calendrier
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    let html = '';
    const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    
    dayNames.forEach(day => {
        html += `<div class="calendar-day-header">${day}</div>`;
    });

    // Jours du mois précédent
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        html += `<div class="calendar-day other-month">${prevMonthLastDay - i}</div>`;
    }

    // Jours du mois courant
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isToday = date.toDateString() === today.toDateString();
        
        // Missions de ce jour
        const dayMissions = allMissions.filter(m => {
            const mDate = new Date(m.date).toDateString();
            return mDate === date.toDateString();
        });

        html += `<div class="calendar-day ${isToday ? 'today' : ''}">
            <div class="calendar-day-number">${day}</div>
            <div class="calendar-day-events">
                ${dayMissions.slice(0, 2).map(m => `<small>📦 ${m.numeroOrdre}</small>`).join('')}
                ${dayMissions.length > 2 ? `<small>+${dayMissions.length - 2}</small>` : ''}
            </div>
        </div>`;
    }

    // Jours du mois suivant
    const totalCells = document.querySelectorAll('.calendar-grid').length * 7;
    const remainingCells = (7 - ((startingDayOfWeek + daysInMonth) % 7)) % 7;
    for (let day = 1; day <= remainingCells; day++) {
        html += `<div class="calendar-day other-month">${day}</div>`;
    }

    document.getElementById('calendarGrid').innerHTML = html;
}

function switchCalendarView(view) {
    document.querySelectorAll('.btn-view-option').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Pour l'instant, on garde l'affichage mensuel
    // On peut ajouter des vues jour/semaine plus tard
}

// ===== UTILITAIRES =====
function showNotification(message, type = 'success') {
    // Créer une notification simple
    const notification = document.createElement('div');
    notification.className = type === 'error' ? 'error-message' : 'success-message';
    notification.textContent = message;
    notification.style.cssText = 'position: fixed; top: 20px; right: 20px; padding: 1rem; border-radius: 8px; z-index: 9999; max-width: 400px;';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function getStatusClass(statut) {
    const mapping = {
        'À faire': 'todo',
        'En cours': 'en-cours',
        'Terminé': 'termine',
        'Facturé': 'facture'
    };
    return mapping[statut] || 'todo';
}

// ===== MODULE LISTENERS =====
function setupModuleListeners() {
    // Les listeners sont déjà configurés dans setupDashboard()
}
