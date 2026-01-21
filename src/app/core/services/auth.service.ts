import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc, serverTimestamp } from '@angular/fire/firestore';
import { User, CreateUserRequest, LoginRequest, UserProfile } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  private _currentUser = signal<User | null>(null);
  private _isLoading = signal<boolean>(false);

  // Signals publics en lecture seule
  currentUser = this._currentUser.asReadonly();
  isLoading = this._isLoading.asReadonly();

  constructor() {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    console.log('Initializing auth...');

    // Vérifier s'il y a un utilisateur stocké localement (pour les tests)
    const storedUser = localStorage.getItem('currentUser');
    console.log('Stored user found:', storedUser);

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        this._currentUser.set(user);
        console.log('Utilisateur restauré depuis localStorage:', user);
        console.log('isAuthenticated after restore:', this.isAuthenticated());
        return;
      } catch (error) {
        console.error("Erreur lors de la restauration de l'utilisateur:", error);
        localStorage.removeItem('currentUser');
      }
    }

    console.log('No stored user found, setting up Firebase listener...');

    // Écouter les changements d'état Firebase
    onAuthStateChanged(this.auth, async (firebaseUser: FirebaseUser | null) => {
      console.log('Firebase auth state changed:', firebaseUser);

      if (firebaseUser) {
        const userProfile = await this.getUserProfile(firebaseUser.uid);
        if (userProfile) {
          const user: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email!,
            firstName: userProfile.firstName,
            lastName: userProfile.lastName,
            role: userProfile.role,
            createdAt: userProfile.createdAt,
            updatedAt: userProfile.updatedAt,
            emailVerified: firebaseUser.emailVerified,
          };
          this._currentUser.set(user);
          console.log('Utilisateur Firebase connecté:', user);
        }
      } else {
        // Ne pas effacer l'utilisateur local si Firebase n'est pas configuré
        if (!localStorage.getItem('currentUser')) {
          this._currentUser.set(null);
          console.log('No Firebase user and no local user, setting to null');
        }
      }
    });
  }

  async login(credentials: LoginRequest): Promise<void> {
    this._isLoading.set(true);
    try {
      // Vérifier d'abord les comptes de test
      if (credentials.email === 'client@test.com' && credentials.password === 'password123') {
        await this.simulateLogin('client', 'Client', 'Test');
        return;
      } else if (credentials.email === 'admin@test.com' && credentials.password === 'password123') {
        await this.simulateLogin('admin', 'Admin', 'Restaurant');
        return;
      }

      // Sinon, essayer Firebase
      const userCredential = await signInWithEmailAndPassword(
        this.auth,
        credentials.email,
        credentials.password,
      );

      const userProfile = await this.getUserProfile(userCredential.user.uid);
      if (!userProfile) {
        throw new Error('Profil utilisateur non trouvé');
      }

      // Redirection selon le rôle
      this.redirectAfterLogin(userProfile.role);
    } catch (error: any) {
      console.error('Login error:', error);
      throw this.handleAuthError(error);
    } finally {
      this._isLoading.set(false);
    }
  }

  async register(userData: CreateUserRequest): Promise<void> {
    this._isLoading.set(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        this.auth,
        userData.email,
        userData.password,
      );

      // Créer le profil utilisateur dans Firestore
      const userProfile: UserProfile = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role || 'client',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(this.firestore, 'users', userCredential.user.uid), {
        ...userProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      this.router.navigate(['/client']);
    } catch (error: any) {
      console.error('Register error:', error);
      throw this.handleAuthError(error);
    } finally {
      this._isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    try {
      // Supprimer les données locales
      localStorage.removeItem('currentUser');

      // TODO: Déconnexion Firebase quand configuré
      await signOut(this.auth);

      this._currentUser.set(null);
      this.router.navigate(['/auth/login']);
    } catch (error) {
      console.error('Logout error:', error);
      // Même en cas d'erreur Firebase, on nettoie le localStorage
      localStorage.removeItem('currentUser');
      this._currentUser.set(null);
      this.router.navigate(['/auth/login']);
    }
  }

  private async simulateLogin(
    role: 'client' | 'admin',
    firstName: string,
    lastName: string,
  ): Promise<void> {
    // Créer un utilisateur simulé
    const mockUser = {
      id: role === 'admin' ? 'admin-1' : 'client-1',
      email: role === 'admin' ? 'admin@test.com' : 'client@test.com',
      firstName,
      lastName,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      emailVerified: true,
    };

    console.log('Simulating login for user:', mockUser);

    // Stocker dans le localStorage pour simulation
    localStorage.setItem('currentUser', JSON.stringify(mockUser));

    // Mettre à jour le signal
    this._currentUser.set(mockUser);

    console.log('User set in signal:', this._currentUser());
    console.log('isAuthenticated after login:', this.isAuthenticated());

    // Attendre un peu pour s'assurer que tout est mis à jour
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Rediriger selon le rôle
    this.redirectAfterLogin(role);
  }

  private redirectAfterLogin(role: string): void {
    // Vérifier s'il y a une URL de retour
    const returnUrl = new URLSearchParams(window.location.search).get('returnUrl');

    if (returnUrl) {
      this.router.navigateByUrl(returnUrl);
    } else {
      // Redirection par défaut selon le rôle
      if (role === 'admin') {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/client']);
      }
    }
  }

  private async getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userDoc = await getDoc(doc(this.firestore, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          firstName: data['firstName'],
          lastName: data['lastName'],
          role: data['role'],
          createdAt: data['createdAt']?.toDate() || new Date(),
          updatedAt: data['updatedAt']?.toDate() || new Date(),
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  private handleAuthError(error: any): Error {
    switch (error.code) {
      case 'auth/user-not-found':
        return new Error('Aucun utilisateur trouvé avec cet email');
      case 'auth/wrong-password':
        return new Error('Mot de passe incorrect');
      case 'auth/email-already-in-use':
        return new Error('Cet email est déjà utilisé');
      case 'auth/weak-password':
        return new Error('Le mot de passe doit contenir au moins 6 caractères');
      case 'auth/invalid-email':
        return new Error("Format d'email invalide");
      default:
        return new Error("Une erreur est survenue lors de l'authentification");
    }
  }

  // Méthode pour forcer la vérification de l'état d'authentification
  checkAuthenticationStatus(): void {
    const storedUser = localStorage.getItem('currentUser');
    console.log('Stored user in localStorage:', storedUser);

    const currentUser = this._currentUser();
    console.log('Current user in signal:', currentUser);

    const isAuth = this.isAuthenticated();
    console.log('isAuthenticated result:', isAuth);
  }

  isAuthenticated(): boolean {
    const user = this._currentUser();
    return user !== null;
  }

  isAdmin(): boolean {
    const user = this._currentUser();
    return user?.role === 'admin';
  }
}
