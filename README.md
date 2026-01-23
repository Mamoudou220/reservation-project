# 🍽️ Application de Réservation de Restaurant

**Angular 21+ | Firebase | Standalone Components | Signals | Material Design**

---

## 1. Contexte & Objectif

Ce projet consiste à développer une **application web complète de réservation de restaurant** avec deux espaces distincts :

- **Espace Client** : navigation du site, réservation, consultation et gestion des réservations
- **Espace Admin (Restaurant)** : dashboard sécurisé pour la gestion d'un restaurant unique

L'application offre une **expérience utilisateur exceptionnelle** avec un design moderne, des images de nourriture attrayantes, et une interface responsive optimisée pour tous les appareils.

---

## 2. Technologies Utilisées

| Élément          | Technologie                      |
| ---------------- | -------------------------------- |
| Framework        | Angular 21+                      |
| Architecture     | Standalone Components uniquement |
| Langage          | TypeScript (mode strict)         |
| State Management | Angular Signals                  |
| Backend          | Firebase (Auth + Firestore)      |
| UI/UX            | Angular Material + SCSS          |
| Email            | EmailJS                          |
| Déploiement      | Firebase Hosting                 |

---

## 3. Fonctionnalités Principales

### 🌟 Expérience Visiteur

- **Site vitrine** avec design attractif et images de nourriture
- Navigation libre sans inscription requise
- Présentation du restaurant avec galerie d'images
- Informations complètes (horaires, menu, localisation)

### 👤 Espace Client (Authentifié)

- **Inscription/Connexion sécurisée** via Firebase Auth
- **Système de réservation intelligent** :
  - Sélection date et heure avec créneaux disponibles
  - Vérification automatique des disponibilités
  - Limitation selon la capacité du restaurant
- **Gestion des réservations** :
  - Historique complet des réservations
  - Annulation possible
  - Notifications par email (confirmation/annulation)

### 🧑‍💼 Espace Admin (Restaurant)

- **Dashboard sécurisé** avec sidebar moderne
- **Gestion du restaurant unique** :
  - Configuration des créneaux horaires
  - Gestion de la capacité et des tables
  - Horaires d'ouverture personnalisables
- **Gestion des réservations** :
  - Vue d'ensemble de toutes les réservations
  - **Vue Planning** (Jour/Semaine) interactive
  - Validation/annulation des réservations
  - Filtrage et recherche avancée

---

## 4. Architecture Technique

### 🔐 Authentification & Sécurité

- **Firebase Authentication** (Email/Password)
- **Rôles utilisateur** stockés dans Firestore (`client | admin`)
- **Guards Angular** pour sécuriser les routes :
  - `AuthGuard` : vérification de l'authentification
  - `AdminGuard` : accès admin uniquement
- **Redirection automatique** selon le rôle utilisateur

### 🗄️ Base de Données (Firestore)

```
Collections :
├── users/          # Profils utilisateurs avec rôles
├── restaurants/    # Configuration du restaurant
└── reservations/   # Toutes les réservations
```

### 📧 Système d'Email

- **EmailJS** intégré pour l'envoi automatique d'emails
- **Templates personnalisés** :
  - Confirmation de réservation
  - Notification d'annulation
  - Emails personnalisés admin

---

## 5. Gestion d'État avec Signals

```typescript
// Exemples d'utilisation des Signals
currentUser = signal<User | null>(null);
restaurants = signal<Restaurant[]>([]);
reservations = signal<Reservation[]>([]);
isLoading = signal<boolean>(false);
```

**Avantages des Signals :**

- Réactivité optimale
- Performance améliorée
- Code plus lisible
- Gestion d'état simplifiée

---

## 6. UX/UI Design

### 🎨 Interface Moderne

- **Design responsive** (mobile/tablette/desktop)
- **Angular Material** pour les composants
- **Images haute qualité** de nourriture et restaurant
- **Animations fluides** et transitions

### ♿ Accessibilité

- **Labels ARIA** appropriés
- **Navigation au clavier**
- **Contraste optimisé**
- **Messages d'erreur accessibles**

### 🔔 Notifications

- **Toast notifications** pour les actions utilisateur
- **Dialogs de confirmation** pour les actions critiques
- **Loader global** pour les états de chargement

---

## 7. Installation & Configuration

### Prérequis

```bash
Node.js 18+
Angular CLI 21+
```

### Installation

```bash
git clone [repository-url]
cd restaurant-reservation
npm install
```

### Configuration Firebase

1. Suivez le guide détaillé dans `FIREBASE_SETUP.md`
2. Configurez vos clés dans `src/environments/environment.ts`
3. Configurez EmailJS pour l'envoi d'emails

### Lancement

```bash
npm start
# ou
ng serve
```

---

## 8. Structure du Projet

```
src/
├── app/
│   ├── core/
│   │   ├── guards/          # Guards de sécurité
│   │   ├── services/        # Services métier
│   │   └── models/          # Modèles TypeScript
│   ├── features/
│   │   ├── auth/           # Authentification
│   │   ├── client/         # Espace client
│   │   └── admin/          # Dashboard admin
│   ├── shared/
│   │   └── components/     # Composants réutilisables
│   └── environments/       # Configuration
```

---

## 9. Fonctionnalités Avancées

### 📊 Gestion Intelligente des Créneaux

- **Algorithme de disponibilité** en temps réel
- **Créneaux personnalisables** (durée, intervalle)
- **Limitation automatique** selon la capacité

### 📱 Responsive Design

- **Mobile-first** approach
- **Breakpoints optimisés** pour tous les écrans
- **Navigation adaptative**

### 🚀 Performance

- **Lazy loading** des modules
- **OnPush change detection**
- **Optimisation des images**
- **Bundle splitting**

---

## 10. Déploiement

### Firebase Hosting

```bash
ng build --prod
firebase deploy
```

### Variables d'Environnement

- Configuration Firebase
- Clés EmailJS
- URLs de production

---

## 11. Suggestions d'Amélioration

### 🔮 Fonctionnalités Futures

1. **Système de paiement** (Stripe/PayPal)
2. **Notifications push** (Firebase Cloud Messaging)
3. **Système de fidélité** avec points
4. **Avis et commentaires** clients
5. **Intégration calendrier** (Google Calendar)
6. **Chat en temps réel** (support client)
7. **Analytics avancées** (Google Analytics)
8. **Mode sombre** (Dark theme)

### 🛡️ Sécurité Avancée

1. **App Check** Firebase
2. **Rate limiting** pour les API
3. **Validation côté serveur** (Cloud Functions)
4. **Audit de sécurité** automatisé

### 📈 Performance

1. **Service Worker** (PWA)
2. **Server-Side Rendering** (Angular Universal)
3. **CDN** pour les images
4. **Compression** des assets

---

## 12. Tests & Qualité

### Tests Unitaires

```bash
npm test
```

### Tests E2E

```bash
npm run e2e
```

### Linting & Formatting

```bash
npm run lint
npm run format
```

---

## 13. Support & Documentation

- 📖 **Documentation complète** dans `/docs`
- 🔧 **Guide de configuration** Firebase
- 🐛 **Rapport de bugs** via Issues GitHub
- 💬 **Support communautaire**

---

## 14. Licence & Auteur

**Développé avec ❤️ pour l'excellence culinaire**

**Technologies :** Angular 21, Firebase, Material Design
**Année :** 2026
