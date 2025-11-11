import { Component, signal, AfterViewInit, ViewChild, ElementRef, effect } from '@angular/core';
import { JsonData } from '../utilities/json';
import { ColumnDefinition, Tabulator } from 'tabulator-tables';

@Component({
  selector: 'app-tabulator-table',
  template: ` <div #tabulatorHost></div> `,
  styles: ``,
  imports: [],
})
export class TabularTableComponent implements AfterViewInit {
  // The data source signal
  tableData = signal<any[]>(new JsonData().load_json_file());

  // Reference to the host element
  @ViewChild('tabulatorHost') tableHost!: ElementRef;

  // Property to hold the Tabulator instance
  private table: Tabulator | undefined;

  constructor() {
    // Create an effect that triggers when tableData() changes
    effect(() => {
      const data = this.tableData();
      // Check if the table has been initialized before updating data
      if (this.table) {
        this.table.setData(data);
      }
    });
  }

  ngAfterViewInit() {
    // Initialize the table *after* the view is ready
    this.table = new Tabulator(this.tableHost.nativeElement, {
      data: this.tableData(),
      // REMOVED: data: this.tableData(), // <-- Let the effect handle this
      autoColumns: true,
      autoColumnsDefinitions: (definitions?: ColumnDefinition[]) => {
        // Your logic here is great!
        const defs = (definitions || []).map((d) => ({ ...d }));

        // Freeze the first column
        if (defs.length > 0) {
          defs[0].frozen = true;
        }

        // Use the first row of data to guess sensible sorters
        const firstRow = this.tableData()[0];

        // This is a good safety check in case data is empty
        if (!firstRow) {
          return defs;
        }

        defs.forEach((def) => {
          if (def.sorter) return;

          const field = def.field as string | undefined;
          const sample = field ? firstRow[field] : undefined;

          if (sample == null) {
            def.sorter = 'string';
            return;
          }
          if (typeof sample === 'number') {
            def.sorter = 'number';
            return;
          }
          if (typeof sample === 'boolean') {
            def.sorter = 'boolean';
            return;
          }
          if (typeof sample === 'string') {
            const parsed = Date.parse(sample);
            def.sorter = !isNaN(parsed) ? 'date' : 'string';
            return;
          }
          def.sorter = 'string';
        });

        return defs;
      },
      nestedFieldSeparator: false,

      // ADDED: The @ts-ignore and the correct property
      // @ts-ignore
      resizableColumns: true, // This enables resizing

      resizableColumnGuide: true,
      layout: 'fitDataStretch',
      movableColumns: true,
    });
  }
}
