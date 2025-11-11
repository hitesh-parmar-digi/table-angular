import { Component, OnInit, signal } from '@angular/core';
import { JsonData } from '../utilities/json';
import {
  AllCommunityModule,
  ColDef,
  Column,
  GridApi,
  GridReadyEvent,
  ModuleRegistry,
  themeQuartz,
} from 'ag-grid-community';
import { AgGridAngular } from 'ag-grid-angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ag-grid-table',
  imports: [AgGridAngular, CommonModule],
  standalone: true,
  templateUrl: './ag-grid-table.component.html',
})
export class AgGridTableComponent implements OnInit {
  public theme = themeQuartz;

  // Define signals for data and column definitions
  tableData = signal<any[]>([]);
  columnDefs = signal<ColDef[]>([]);

  // Signals for our new toolbar
  showColumnToggle = signal(false);
  allColumns = signal<{ id: string; headerName: string; isVisible: boolean }[]>([]);

  // Properties to store the AG Grid APIs
  private gridApi!: GridApi;

  constructor() {
    ModuleRegistry.registerModules([AllCommunityModule]);
  }

  ngOnInit() {
    const data = new JsonData().load_json_file();

    // 2. Generate column definitions from the data
    const defs = this.createColumnDefs(data);

    // 3. Set the signals
    this.tableData.set(data);
    this.columnDefs.set(defs);
  }

  // Save ONLY the GridApi
  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
    this.updateColumnList(); // Populate our column list
  }

  // Method for the Export button
  exportToCsv() {
    this.gridApi.exportDataAsCsv();
  }

  // Method for the Show/Hide Columns button
  toggleColumnList() {
    this.showColumnToggle.update((value) => !value);
    if (this.showColumnToggle()) {
      this.updateColumnList();
    }
  }

  // Method for when a checkbox is clicked
  onColumnVisibilityChange(colId: string, event: Event) {
    const isVisible = (event.target as HTMLInputElement).checked;

    // Use gridApi to set visibility
    this.gridApi.setColumnsVisible([colId], isVisible);

    this.updateColumnList();
  }

  /**
   * Helper to get the current state of all columns from the grid
   */
  private updateColumnList() {
    if (!this.gridApi) return;

    // Use gridApi to get columns
    const allGridCols: Column[] = this.gridApi.getAllGridColumns();

    if (!allGridCols) return; // Add a check in case API isn't ready

    const columnState = allGridCols.map((col) => {
      const def = col.getColDef();
      return {
        id: col.getColId(),
        headerName: def.headerName || def.field || '',
        isVisible: col.isVisible(),
      };
    });

    this.allColumns.set(columnState);
  }

  /**
   * Creates column definitions by inspecting the keys of the first data row.
   */
  private createColumnDefs(data: any[]): ColDef[] {
    if (!data || data.length === 0) {
      return [];
    }

    // Get the keys from the first object in the array
    const keys = Object.keys(data[0]);

    // Map each key to an AG-Grid ColDef object
    const definitions: ColDef[] = keys.map((key): ColDef => {
      return {
        field: key,
        headerName: this.formatHeader(key), // Optional: makes headers look nice
        // Add other common properties here
        sortable: true,
        filter: true,
        resizable: true,
      };
    });

    console.log(definitions);

    return definitions;
  }

  /**
   * Optional helper to make 'ne.device_name' look like 'Ne Device Name'
   */
  private formatHeader(key: string): string {
    const result = key.replace(/_/g, ' ').replace(/\./g, ' '); // Replace _ and .
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
