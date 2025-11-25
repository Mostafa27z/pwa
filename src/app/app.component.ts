import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { SwUpdate } from '@angular/service-worker';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  posts: any[] = [];
  deferredPrompt: any = null; // PWA install prompt
  showInstallButton: boolean = true; // Control button visibility

  constructor(private http: HttpClient, private swUpdate: SwUpdate) {
    // Listen for SW updates
    if (swUpdate.isEnabled) {
      swUpdate.versionUpdates.subscribe(event => {
        if (event.type === 'VERSION_READY') {
          if (confirm('New version available. Load new version?')) {
            window.location.reload();
          }
        }
      });
    }

    // Listen for PWA install prompt
    this.setupInstallPrompt();
  }

  ngOnInit(): void {
    this.loadData();
  }

  private setupInstallPrompt(): void {
    window.addEventListener('beforeinstallprompt', (e: Event) => {
      // Prevent the default mini-infobar from appearing
      e.preventDefault();
      // Store the event for later use
      this.deferredPrompt = e;
      // Show the install button
      this.showInstallButton = true;
      console.log('Install prompt ready');
    });

    // Listen for successful installation
    window.addEventListener('appinstalled', () => {
      console.log('PWA installed successfully');
      this.deferredPrompt = null;
      this.showInstallButton = false;
    });
  }

  loadData(): void {
    this.http.get<any[]>('https://jsonplaceholder.typicode.com/posts')
      .subscribe({
        next: res => this.posts = res,
        error: err => console.error('API error:', err)
      });
  }

  installApp(): void {
    if (!this.deferredPrompt) {
      console.log('Install prompt not available');
      return;
    }

    // Show the install prompt
    this.deferredPrompt.prompt();

    // Wait for the user's response
    this.deferredPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      } else {
        console.log('User dismissed the install prompt');
      }
      // Clear the prompt and hide the button
      this.deferredPrompt = null;
      this.showInstallButton = false;
    }).catch((error: any) => {
      console.error('Error during install prompt:', error);
    });
  }
}