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
    // Récupérer l'utilisateur depuis le localStorage au démarrage
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        this._currentUser.set(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('currentUser');
      }
    }
    this.initializeAuth();
  }

  private initializeAuth(): void {
    onAuthStateChanged(this.auth, async (firebaseUser: FirebaseUser | null) => {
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
          localStorage.setItem('currentUser', JSON.stringify(user));
        }
      } else {
        this._currentUser.set(null);
        localStorage.removeItem('currentUser');
      }
    });
  }

  async login(credentials: LoginRequest): Promise<void> {
    this._isLoading.set(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        this.auth,
        credentials.email,
        credentials.password,
      );

      let userProfile = await this.getUserProfile(userCredential.user.uid);
      if (!userProfile) {
        // Si le profil n'existe pas (ex: utilisateur créé manuellement ou via OAuth direct),
        // on le crée à partir des infos de base de l'authentification
        const userData = userCredential.user;
        userProfile = {
          firstName: userData.displayName?.split(' ')[0] || 'Utilisateur',
          lastName: userData.displayName?.split(' ').slice(1).join(' ') || '',
          role: 'client',
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await setDoc(doc(this.firestore, 'users', userData.uid), {
          ...userProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      this.redirectAfterLogin(userProfile.role);
    } catch (error: any) {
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
      throw this.handleAuthError(error);
    } finally {
      this._isLoading.set(false);
    }
  }

  async updateProfile(data: Partial<UserProfile>): Promise<void> {
    this._isLoading.set(true);
    try {
      const currentUser = this._currentUser();
      if (!currentUser) throw new Error('No user logged in');

      const userRef = doc(this.firestore, 'users', currentUser.id);
      const updateData = {
        ...data,
        updatedAt: serverTimestamp(),
      };

      await setDoc(userRef, updateData, { merge: true });

      // Update local state
      const updatedUser: User = {
        ...currentUser,
        firstName: data.firstName || currentUser.firstName,
        lastName: data.lastName || currentUser.lastName,
        updatedAt: new Date(), // Local optimistic update
      };

      this._currentUser.set(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    } catch (error) {
      throw error;
    } finally {
      this._isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
      localStorage.removeItem('currentUser');
      this._currentUser.set(null);
      this.router.navigate(['/auth/login']);
    } catch (error) {
      localStorage.removeItem('currentUser');
      this._currentUser.set(null);
      this.router.navigate(['/auth/login']);
    }
  }

  private redirectAfterLogin(role: string): void {
    const returnUrl = new URLSearchParams(window.location.search).get('returnUrl');

    if (returnUrl) {
      this.router.navigateByUrl(returnUrl);
    } else {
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

  isAuthenticated(): boolean {
    const user = this._currentUser();
    return user !== null;
  }

  isAdmin(): boolean {
    const user = this._currentUser();
    return user?.role === 'admin';
  }
}
