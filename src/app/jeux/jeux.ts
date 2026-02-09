import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../services/auth.service";

@Component({
  selector: 'app-jeux',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './jeux.html',
  styleUrls: ['./jeux.css']
})
export class JeuxComponent implements OnInit {
  email: string = localStorage.getItem('email') || '';
  userId: number = Number(localStorage.getItem('userId')) || 0;
  rows: number = 3;
  cols: number = 4;
  grid: { color: string; value: string }[][] = [];
  showColorPicker = false;
  showLogout = false;
  selRow: number | null = null;
  selCol: number | null = null;
  tempColor: string = '#ffffff';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    console.log('JeuxComponent constructor - initial userId from localStorage:', this.userId);
    this.buildGrid();
  }

  ngOnInit() {
    // Re-read userId in case it was just set
    this.userId = Number(localStorage.getItem('userId')) || 0;
    console.log('JeuxComponent ngOnInit - userId:', this.userId);
    this.loadSavedColors();
  }

  buildGrid() {
    const r = Math.max(1, Math.floor(this.rows));
    const c = Math.max(1, Math.floor(this.cols));
    this.grid = Array.from({ length: r }, () =>
      Array.from({ length: c }, () => ({ color: '#ffffff', value: '' }))
    );
  }

  onSizeChange() {
    this.buildGrid();
  }

  openColorPicker(row: number, col: number, ev?: MouseEvent) {
    ev?.stopPropagation();
    this.selRow = row;
    this.selCol = col;
    this.tempColor = this.grid[row][col].color || '#ffffff';
    this.showColorPicker = true;
  }

  confirmColor() {
    if (this.selRow === null || this.selCol === null) return;
    this.grid[this.selRow][this.selCol].color = this.tempColor;
    
    // Save color to database
    console.log('User ID:', this.userId, 'Type:', typeof this.userId);
    if (this.userId && this.userId > 0) {
      console.log(`Saving color: row=${this.selRow}, col=${this.selCol}, color=${this.tempColor}, userId=${this.userId}`);
      this.authService.saveCellColor(this.userId, this.selRow, this.selCol, this.tempColor).subscribe({
        next: (response) => {
          console.log('Color saved successfully:', response);
        },
        error: (err) => {
          console.error('Failed to save color:', err);
        }
      });
    } else {
      console.warn('Cannot save color: userId is missing or invalid', this.userId);
    }
    
    this.closePicker();
  }

  cancelColor() {
    this.closePicker();
  }

  private closePicker() {
    this.selRow = null;
    this.selCol = null;
    this.showColorPicker = false;
  }

  showLogoutConfirm() {
    this.showLogout = true;
  }

  confirmLogout() {
    this.authService.logout();
    localStorage.removeItem('email');
    this.showLogout = false;
    this.router.navigate(['/login']);
  }

  cancelLogout() {
    this.showLogout = false;
  }

  private loadSavedColors() {
    console.log('loadSavedColors called - userId:', this.userId);
    if (!this.userId || this.userId <= 0) {
      console.warn('Cannot load colors: userId is missing or invalid', this.userId);
      return;
    }
    
    this.authService.getCellColors(this.userId).subscribe({
      next: (colors: any[]) => {
        console.log('Retrieved colors:', colors);
        colors.forEach((cellColor) => {
          const row = cellColor.rowIndex;
          const col = cellColor.colIndex;
          if (row != null && col != null && this.grid[row] && this.grid[row][col]) {
            this.grid[row][col].color = cellColor.color;
            console.log(`Loaded color at [${row}][${col}]: ${cellColor.color}`);
          }
        });
        console.log('Colors loaded successfully');
      },
      error: (err) => {
        console.error('Failed to load colors. Status:', err.status, 'Message:', err.message);
      }
    });
  }
}
