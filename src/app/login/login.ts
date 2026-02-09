import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { AuthService } from "../services/auth.service";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']

})
export class LoginComponent {
    email: string = "";
    password: string = "";
    submitted = false;
    loginError: string = "";
    isRegistering = false;

    constructor(
      private router: Router,
      private authService: AuthService
    ) {}
     

    get emailValid (): boolean {
        const v = (this.email || '').trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    }
    get passwordValid(){
        return (this.password.length >= 5);
    }
    get isValid() {
    return  this.emailValid && this.passwordValid;
  }
  
  login() {
    this.submitted = true;
    this.loginError = "";

    if (!this.isValid) return;

    this.authService.login(this.email.trim(), this.password).subscribe({
      next: (response: any) => {
        this.authService.storeToken(response.token);
        localStorage.setItem('email', response.email);
        localStorage.setItem('userId', String(response.id));
        console.log('Login successful - stored userId:', response.id);
        this.router.navigate(['/jeux']);
      },
      error: (error: any) => {
        this.loginError = error.error?.error || "Invalid email or password";
        console.error('Login error:', error);
      }
    });
  }

  register() {
    this.submitted = true;
    this.loginError = "";

    if (!this.isValid) return;

    this.authService.register(this.email.trim(), this.password).subscribe({
      next: (response: any) => {
        this.loginError = "";
        // Auto-login after registration
        this.login();
      },
      error: (error: any) => {
        this.loginError = error.error?.error || "Registration failed";
        console.error('Register error:', error);
      }
    });
  }

  toggleRegister() {
    this.isRegistering = !this.isRegistering;
    this.loginError = "";
    this.submitted = false;
  }
}
