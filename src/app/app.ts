import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterModule} from '@angular/router';
import { AuthService } from './core/servises/auth';
import { CommonModule } from '@angular/common';
import { SideNavBar } from './shared/Components/side-nav-bar/side-nav-bar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SideNavBar, RouterModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  sidebarOpen: boolean = false;
  isLoginPage: boolean = false;

  constructor(private authService: AuthService, private router: Router) {
    this.router.events.subscribe(() => {
      this.isLoginPage = this.router.url.endsWith('/login');
    });
  }

toggleSidebar() {
  this.sidebarOpen = !this.sidebarOpen;
}

closeSidebar = () => {
  this.sidebarOpen = false;
};


  logout() {
    this.authService.logout();
  }

  noop = () => {};
}
