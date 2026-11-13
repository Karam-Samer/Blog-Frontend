import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-pagination',
  styleUrl: './pagination.component.scss',
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  currentPage = input.required<number>();
  totalPages = input.required<number>();
  pageChange = output<number>();
  pages: number[] = [];
  visiblePages: number[] = [];

  ngOnChanges() {
    this.updatePages();
  }

  updatePages() {
    this.pages = [];
    this.visiblePages = [];

    for (let i = 1; i <= this.totalPages(); i++) {
      if (
        i === 1 ||
        i === this.totalPages() ||
        (i >= this.currentPage() - 1 && i <= this.currentPage() + 1)
      ) {
        this.visiblePages.push(i);
      }
    }
    for (let i = 0; i < this.visiblePages.length; i++) {
      this.pages.push(this.visiblePages[i]);
      if (i < this.visiblePages.length - 1 && this.visiblePages[i + 1] - this.visiblePages[i] > 1) {
        this.pages.push(-1);
      }
    }
    return this.pages;
  }

  newPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }
}
