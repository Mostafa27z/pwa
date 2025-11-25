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

  constructor(private http: HttpClient, private swUpdate: SwUpdate) {
    // Listen for SW updates
    if (swUpdate.isEnabled) {
      swUpdate.versionUpdates.subscribe(event => {
        if (event.type === 'VERSION_READY') {
          // Prompt user to reload
          if (confirm('New version available. Load new version?')) {
            window.location.reload();
          }
        }
      });
    }
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.http.get<any[]>('https://jsonplaceholder.typicode.com/posts')
      .subscribe({
        next: res => this.posts = res,
        error: err => console.error('API error:', err)
      });
  }
}
