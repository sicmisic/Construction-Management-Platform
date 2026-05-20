import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  role: 'admin' | 'project_manager' | 'engineer' = 'engineer';
  error = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.error = '';
    this.loading = true;

    setTimeout(() => {
      const success = this.authService.register(this.email, this.password, this.name, this.role);

      if (success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error = 'Email already exists';
        this.loading = false;
      }
    }, 500);
  }
}
