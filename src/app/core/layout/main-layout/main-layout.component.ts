import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../../../shared/components/header/header.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import * as AOS from 'aos';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  template: `
    <div class="app-container">
      <app-header></app-header>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
      <app-footer></app-footer>
    </div>
  `,
  styles: [
    `
      .app-container {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }

      .main-content {
        flex: 1;
        margin-top: 64px; /* Fixed header height */
      }

      @media (max-width: 768px) {
        .main-content {
          margin-top: 56px; /* Mobile header height */
        }
      }
    `,
  ],
})
export class MainLayoutComponent implements OnInit {
  ngOnInit() {
    AOS.init({
      duration: 800,
      once: true,
      mirror: false,
    });
  }
}
