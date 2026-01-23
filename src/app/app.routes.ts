import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';
import { MainLayoutComponent } from './core/layout/main-layout/main-layout.component';
import { DashboardLayoutComponent } from './core/layout/dashboard-layout/dashboard-layout.component';

export const routes: Routes = [
  // Layout public (Header + Footer)
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'menu/:category',
        loadComponent: () =>
          import('./features/client/menu/menu.component').then((m) => m.MenuComponent),
      },
      // Auth routes inside Main Layout
      {
        path: 'auth',
        canActivate: [guestGuard],
        children: [
          {
            path: 'login',
            loadComponent: () =>
              import('./features/auth/login/login.component').then((m) => m.LoginComponent),
          },
          {
            path: 'register',
            loadComponent: () =>
              import('./features/auth/register/register.component').then(
                (m) => m.RegisterComponent,
              ),
          },
          {
            path: '',
            redirectTo: 'login',
            pathMatch: 'full',
          },
        ],
      },
    ],
  },

  // Layout Dashboard (Sidebar) - Client
  {
    path: 'client',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/client/client-dashboard/client-dashboard.component').then(
            (m) => m.ClientDashboardComponent,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/client/client-profile/client-profile.component').then(
            (m) => m.ClientProfileComponent,
          ),
      },
      {
        path: 'restaurant/:id',
        loadComponent: () =>
          import('./features/client/restaurant-details/restaurant-details.component').then(
            (m) => m.RestaurantDetailsComponent,
          ),
      },
      {
        path: 'booking',
        loadComponent: () =>
          import('./features/client/restaurant-selection/restaurant-selection.component').then(
            (m) => m.RestaurantSelectionComponent,
          ),
      },
      {
        path: 'booking/:id',
        loadComponent: () =>
          import('./features/client/reservation-booking/reservation-booking.component').then(
            (m) => m.ReservationBookingComponent,
          ),
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('./features/client/my-reservations/my-reservations.component').then(
            (m) => m.MyReservationsComponent,
          ),
      },
    ],
  },

  // Layout Dashboard (Sidebar) - Admin
  {
    path: 'admin',
    component: DashboardLayoutComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/admin-dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/admin-dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'planning',
        loadComponent: () =>
          import('./features/admin/admin-calendar/admin-calendar.component').then(
            (m) => m.AdminCalendarComponent,
          ),
      },
      {
        path: 'restaurants',
        loadComponent: () =>
          import('./features/admin/manage-restaurants/manage-restaurants.component').then(
            (m) => m.ManageRestaurantsComponent,
          ),
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('./features/admin/admin-reservations/admin-reservations.component').then(
            (m) => m.AdminReservationsComponent,
          ),
      },
      {
        path: 'dishes',
        loadComponent: () =>
          import('./features/admin/manage-dishes/manage-dishes.component').then(
            (m) => m.ManageDishesComponent,
          ),
      },
    ],
  },

  // Route 404
  {
    path: '**',
    redirectTo: '',
  },
];
