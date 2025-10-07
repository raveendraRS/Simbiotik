// side-nav-bar.component.ts
import { Component, Input, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { routes } from '../../../app.routes';

@Component({
  selector: 'app-side-nav-bar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './side-nav-bar.html',
  styleUrls: ['./side-nav-bar.css']
})
export class SideNavBar {
  @Input() isMobile: boolean = false;
  @Input() closeSidebar: () => void = () => {};

  menu = routes
    .filter(r => r.data?.['isModule'])
    .map(route => ({
      ...route,
      iconKey: this.getIconKey(route.data?.['moduleName'])
    }));

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth >= 768 && this.isMobile) {
      this.closeSidebar();
    }
  }

handleItemClick() {
  console.log('handleItemClick called, isMobile=', this.isMobile);
  if (this.isMobile) {
    this.closeSidebar();
  }
}


  private getIconKey(name?: string): string {
    if (!name) return 'default';
    const lower = name.toLowerCase();
    if (lower.includes('weather')) return 'weather';
    if (lower.includes('todo')) return 'todo';
    if (lower.includes('map')) return 'map';
    return 'default';
  }
}
