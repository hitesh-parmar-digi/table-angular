import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {} from 'tabulator-tables';
import { TabularTableComponent } from './components/tabulator-table';
import { AgGridTableComponent } from './components/aggrid-table';

@Component({
  selector: 'app-root',
  imports: [
    AgGridTableComponent,
    // TabularTableComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('tabular');
}
