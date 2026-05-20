import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar.component';
import { NavbarComponent } from './navbar/navbar.component';
import { RealtimeSimulationService } from '../core/services/realtime-simulation.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, NavbarComponent],
  template: `
    <div class="main-layout">
      <app-sidebar></app-sidebar>
      <div class="content-area">
        <app-navbar></app-navbar>
        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .main-layout {
      display: flex;
      min-height: 100vh;
      background: #f3f4f6;
    }

    .content-area {
      flex: 1;
      margin-left: 260px;
      display: flex;
      flex-direction: column;
      transition: margin-left 0.3s ease;
    }

    .main-content {
      flex: 1;
      padding: 32px;
      overflow-y: auto;
    }
  `]
})
export class MainLayoutComponent implements OnInit {
  constructor(private realtimeService: RealtimeSimulationService) {}

  ngOnInit(): void {
    // Start real-time simulation when layout loads
    this.realtimeService.startSimulation();
  }
}
