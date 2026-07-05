# 🚛 VenKel - Logiciel de Gestion de Transport

Bienvenue dans **VenKel**, une application web complète pour gérer votre entreprise de transport routier.

## 📋 Contenu du Dossier

```
venkel/
├── index.html              # Fichier principal à ouvrir
├── styles.css              # Feuille de styles
├── app.js                  # Logique JavaScript
├── firebase-config.js      # Configuration Firebase
└── README.md              # Ce fichier
```

## 🚀 Démarrage Rapide

### Option 1 : Ouvrir directement
1. Double-cliquez sur `index.html`
2. Le fichier s'ouvre dans votre navigateur
3. Connectez-vous avec votre compte Google
4. C'est prêt !

### Option 2 : Serveur local (recommandé pour une meilleure sécurité)

**Sur Windows :**
```bash
# Installez Python (si ce n'est pas fait)
# Puis dans le dossier du projet :
python -m http.server 8000
```
Allez sur `http://localhost:8000` dans votre navigateur

**Sur Mac/Linux :**
```bash
cd /chemin/vers/venkel
python3 -m http.server 8000
```
Allez sur `http://localhost:8000`

## 📦 Configuration Firebase

La configuration est déjà intégrée avec vos paramètres :
- ✅ Projet ID: `venkel-app-64ac1`
- ✅ Authentification Google activée
- ✅ Firestore prêt à l'emploi

## 🎯 Utilisation

### 1️⃣ Connexion
- Cliquez sur "Se connecter avec Google"
- Utilisez votre compte Google
- ✅ Seul vous pouvez accéder à vos données

### 2️⃣ Créer les Données de Base

**Commencez par :**
1. **Clients** → Ajoutez vos clients
2. **Chauffeurs** → Ajoutez vos chauffeurs
3. **Sous-traitants** → Ajoutez vos sous-traitants
4. **Véhicules** → Enregistrez vos véhicules
5. **Missions** → Créez des ordres de transport

### 3️⃣ Modules Disponibles

#### 📊 Tableau de Bord
- Vue d'ensemble en temps réel
- Missions du jour
- Chiffre d'affaires
- Rappels importants

#### 📋 Missions
- Créer des ordres de transport
- Assigner à des chauffeurs/sous-traitants
- Suivre le statut
- Enregistrer les prix

#### 👥 Clients
- Fiche client complète
- Historique des missions
- Contacts et adresses

#### 🧑‍💼 Chauffeurs
- Gestion des permis
- Historique des missions
- Dates d'expiration

#### 🏢 Sous-traitants
- Assurance et licences
- Missions réalisées
- Documents administratifs

#### 🚗 Véhicules
- Suivi des entretiens
- Contrôle technique
- Kilométrage

#### 📅 Calendrier
- Vue mois/semaine/jour
- Missions planifiées
- Rappels

## 💾 Sauvegarde et Portabilité

### Vos données sont sauvegardées dans Firestore (Google Cloud)
✅ **Avantages :**
- Accessible depuis n'importe quel ordinateur
- Automatiquement sauvegardé
- Pas de perte de données

### Pour transférer sur un autre ordinateur
1. Copiez le dossier `venkel/` sur un disque dur/clé USB
2. Ouvrez `index.html` sur le nouvel ordinateur
3. Connectez-vous avec le même compte Google
4. ✅ Toutes vos données seront disponibles

## ⚙️ Configuration Avancée

### Ajouter des utilisateurs
1. Aller sur [Google Cloud Console](https://console.cloud.google.com)
2. Sélectionner le projet `venkel-app-64ac1`
3. Aller à **Authentication** → **Users**
4. Les nouveaux utilisateurs qui se connectent seront ajoutés automatiquement

### Sauvegarder vos données
Firestore sauvegarde automatiquement, mais vous pouvez aussi :
1. Aller à [Firebase Console](https://console.firebase.google.com)
2. Sélectionner votre projet
3. Aller à **Firestore Database**
4. Exporter vos données si nécessaire

## 🛡️ Sécurité

- ✅ Authentification Google obligatoire
- ✅ Chaque utilisateur ne voit que ses données
- ✅ HTTPS automatique sur Firestore
- ✅ Pas de données sensibles stockées localement

## 📱 Compatible

- ✅ Desktop (Chrome, Firefox, Safari, Edge)
- ✅ Tablet (iPad, Android)
- ✅ Mobile (Affichage responsive)

## ⚠️ Dépannage

### "Erreur de connexion"
- Vérifiez votre connexion internet
- Vérifiez que vous utilisez un compte Google valide
- Effacez le cache du navigateur

### "Les données ne se sauvegardent pas"
- Vérifiez votre connexion internet
- Vérifiez que Firestore est actif sur [Firebase Console](https://console.firebase.google.com)

### "Page blanche à l'ouverture"
- Attendez quelques secondes, c'est normal
- Vérifiez la console du navigateur (F12) pour les erreurs
- Videz le cache et rechargez (Ctrl+Shift+R)

## 📞 Support

Problème ? Vérifiez :
1. Votre connexion internet
2. Que vous êtes connecté avec Google
3. La console du navigateur (F12) pour les messages d'erreur
4. Les paramètres de Firestore sur [console.firebase.google.com](https://console.firebase.google.com)

## 🎨 Personnalisation

Pour modifier les couleurs, ouvrez `styles.css` et modifiez les variables CSS au début du fichier :

```css
:root {
    --primary-color: #2563eb;      /* Couleur principale */
    --secondary-color: #7c3aed;    /* Couleur secondaire */
    /* ... */
}
```

## 📈 Améliorations Futures Possibles

- Export en PDF/Excel
- Factures automatiques
- SMS/Email de notification
- Signature numérique des missions
- Géolocalisation des véhicules
- Intégration bancaire

---

**Merci d'utiliser VenKel ! 🚛**

Créé avec ❤️ pour votre entreprise de transport
