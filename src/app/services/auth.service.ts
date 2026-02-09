import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CookieService } from './cookie.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  private apiUrl = 'http://localhost:8080/api/auth';
  
  constructor(
    private http: HttpClient,
    private cookieService: CookieService
  ) {}
  
  register(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, { email, password });
  }
  
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }
  
  storeToken(token: string): void {
    this.cookieService.setCookie('auth_token', token, 1); // 1 day expiry
  }
  
  getToken(): string | null {
    return this.cookieService.getCookie('auth_token');
  }
  
  removeToken(): void {
    this.cookieService.removeCookie('auth_token');
  }
  
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
  
  logout(): void {
    this.removeToken();
  }

  saveCellColor(userId: number, row: number, col: number, color: string): Observable<any> {
    const payload = { userId, row, col, color };
    console.log('Calling saveCellColor API with:', payload);
    return this.http.put(`${this.apiUrl}/color`, payload);
  }

  getCellColors(userId: number): Observable<any[]> {
    console.log(`Calling getCellColors API for userId: ${userId}`);
    return this.http.get<any[]>(`${this.apiUrl}/colors/${userId}`);
  }
  
}
