import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  serverTimestamp,
  getDocs,
  deleteDoc,
  addDoc,
} from 'firebase/firestore';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  deleteUser,
  signOut,
} from 'firebase/auth';

// Configuration Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyAmNcOgWpBcoCZhOLiDI0YV9sWAfUJnGyI',
  authDomain: 'restaurant-reservation-c8558.firebaseapp.com',
  projectId: 'restaurant-reservation-c8558',
  storageBucket: 'restaurant-reservation-c8558.firebasestorage.app',
  messagingSenderId: '323691091755',
  appId: '1:323691091755:web:7eb1127f5232d7d880d76e',
  measurementId: 'G-9RJ5GW1C0N',
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Données de test
const restaurantData = {
  name: 'Gwa Douman',
  address: 'Hamdallaye ACI 2000, Bamako',
  phone: '+223 76 66 66 66',
  email: 'contact@gwadouman.com',
  description:
    'Le meilleur de la gastronomie malienne dans un cadre moderne et convivial à Bamako.',
  capacity: 40,
  numberOfTables: 10,
  isActive: true,
  openingHours: {
    monday: { open: '12:00', close: '22:00', closed: false },
    tuesday: { open: '12:00', close: '22:00', closed: false },
    wednesday: { open: '12:00', close: '22:00', closed: false },
    thursday: { open: '12:00', close: '22:00', closed: false },
    friday: { open: '12:00', close: '23:00', closed: false },
    saturday: { open: '12:00', close: '23:00', closed: false },
    sunday: { open: '12:00', close: '21:00', closed: false },
  },
  timeSlots: {
    duration: 120,
    interval: 30,
    maxReservationsPerSlot: 3,
  },
  imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
};

const dishesData = [
  // Plats Maliens
  {
    name: 'Mafé',
    description:
      "Ragoût de viande à la pâte d'arachide, servi avec du riz blanc, des carottes et des pommes de terre.",
    price: 3500,
    category: 'Plats Maliens',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },
  {
    name: 'Yassa Poulet',
    description: 'Poulet mariné au citron et aux oignons caramélisés, accompagné de riz blanc.',
    price: 4000,
    category: 'Plats Maliens',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },
  {
    name: 'Tiguadégué',
    description:
      'Sauce arachide onctueuse avec de la viande de boeuf fondante et des légumes de saison.',
    price: 3500,
    category: 'Plats Maliens',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },
  {
    name: 'Fakoye',
    description: 'Sauce noire traditionnelle du nord du Mali, servie avec du riz.',
    price: 4500,
    category: 'Plats Maliens',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },

  // Grillades
  {
    name: 'Capitaine Braisé',
    description: 'Filet de capitaine frais grillé au feu de bois, servi avec alloco et attiéké.',
    price: 6000,
    category: 'Grillades',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: true,
  },
  {
    name: 'Brochettes de Boeuf',
    description: 'Brochettes tendres marinées aux épices du chef, servies avec frites ou salade.',
    price: 3000,
    category: 'Grillades',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },
  {
    name: 'Poulet Braisé',
    description: '1/2 poulet grillé à la perfection, accompagné de sa sauce verte maison.',
    price: 4500,
    category: 'Grillades',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: true,
  },

  // Fast Food
  {
    name: 'Burger Gwa',
    description:
      'Double steak haché, fromage cheddar, oignons caramélisés, sauce maison, servi avec frites.',
    price: 4500,
    category: 'Fast Food',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },
  {
    name: 'Chawarma Poulet',
    description: "Pain libanais, poulet mariné, crudités, sauce à l'ail, servi avec frites.",
    price: 2500,
    category: 'Fast Food',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },
  {
    name: 'Club Sandwich',
    description: 'Pain de mie toasté, poulet, oeuf, tomate, salade, mayonnaise, servi avec frites.',
    price: 3500,
    category: 'Fast Food',
    imageUrl:
      'https://images.unsplash.com/photo-1593333333333-333333333333?auto=format&fit=crop&q=80', // Placeholder
    isVegetarian: false,
    isSpicy: false,
  },
];

const adminUserAuth = {
  email: 'admin@gwadouman.com',
  password: 'password123',
};

const adminUserProfile = {
  firstName: 'Admin',
  lastName: 'Restaurant',
  role: 'admin',
};

const clientUserAuth = {
  email: 'client@test.com',
  password: 'password123',
};

const clientUserProfile = {
  firstName: 'Client',
  lastName: 'Test',
  role: 'client',
};

async function clearCollection(collectionName: string) {
  console.log(`🧹 Nettoyage de la collection ${collectionName}...`);
  const snapshot = await getDocs(collection(db, collectionName));
  const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref));
  await Promise.all(deletePromises);
  console.log(`   - ${snapshot.size} documents supprimés.`);
}

async function getOrCreateUser(userData: { email: string; password: string }): Promise<string> {
  console.log(`👤 Gestion de l'utilisateur ${userData.email}...`);

  // Essayer de se connecter
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      userData.email,
      userData.password,
    );
    console.log(`   - Utilisateur existant connecté. Suppression...`);
    await deleteUser(userCredential.user);
    console.log(`   - Utilisateur supprimé.`);
  } catch (error: any) {
    if (error.code !== 'auth/user-not-found' && error.code !== 'auth/invalid-credential') {
      console.log(`   - Note: Erreur lors de la tentative de connexion/suppression: ${error.code}`);
    }
    // Si l'utilisateur n'existe pas, on continue
  }

  // Créer l'utilisateur
  console.log(`   - Création du compte utilisateur...`);
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    userData.email,
    userData.password,
  );
  console.log(`   - Utilisateur créé avec l'UID: ${userCredential.user.uid}`);
  return userCredential.user.uid;
}

async function initializeFirestore() {
  try {
    console.log('🚀 Initialisation complète de Firestore...');

    // 1. Nettoyer les collections existantes
    await clearCollection('restaurants');
    await clearCollection('users');
    await clearCollection('dishes');
    await clearCollection('reservations');

    console.log('-----------------------------------');

    // 2. Créer le restaurant
    console.log('restaurant...');
    const restaurantRef = await addDoc(collection(db, 'restaurants'), restaurantData);
    console.log(`✅ Restaurant créé avec succès (ID: ${restaurantRef.id})`);

    // 3. Gérer les utilisateurs (Auth + Firestore)

    // Admin
    const adminUid = await getOrCreateUser(adminUserAuth);
    const adminRef = doc(db, 'users', adminUid);
    await setDoc(adminRef, {
      ...adminUserProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log('✅ Profil Admin créé dans Firestore');

    // Client
    const clientUid = await getOrCreateUser(clientUserAuth);
    const clientRef = doc(db, 'users', clientUid);
    await setDoc(clientRef, {
      ...clientUserProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log('✅ Profil Client créé dans Firestore');

    // 4. Créer les plats
    console.log('-----------------------------------');
    console.log('🍳 Création des plats...');
    for (let i = 0; i < dishesData.length; i++) {
      const dish = dishesData[i];
      await addDoc(collection(db, 'dishes'), {
        ...dish,
        imageUrl: `https://source.unsplash.com/800x600/?${encodeURIComponent(dish.name)},food`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      console.log(`   - Plat créé: ${dish.name}`);
    }
    console.log('✅ Tous les plats ont été créés');

    // 5. Créer une réservation de test
    console.log('-----------------------------------');
    const reservationData = {
      userId: clientUid,
      restaurantId: restaurantRef.id, // Utiliser l'ID généré du restaurant
      date: new Date('2026-02-15T19:30:00'),
      time: '19:30',
      guests: 4,
      status: 'confirmed',
      customerName: 'Client Test',
      customerEmail: 'client@test.com',
      customerPhone: '06 12 34 56 78',
      specialRequests: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await addDoc(collection(db, 'reservations'), reservationData);
    console.log('✅ Réservation de test créée');

    console.log('🎉 Initialisation terminée avec succès !');
    console.log(`🔑 Admin: ${adminUserAuth.email} / ${adminUserAuth.password}`);
    console.log(`👤 Client: ${clientUserAuth.email} / ${clientUserAuth.password}`);

    // Fermer la session proprement (utile si exécution en boucle, mais le script s'arrête ici)
    await signOut(auth);
  } catch (error) {
    console.error("❌ Erreur lors de l'initialisation:", error);
  }
}

// Exécuter l'initialisation
initializeFirestore();
