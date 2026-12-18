import { TestBed } from '@angular/core/testing';
import { PaginatorComponent } from './paginator.component';

describe('PaginatorComponent', () => {
  function setup(page: number, pageSize: number, total: number) {
    const fixture = TestBed.createComponent(PaginatorComponent);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageSize', pageSize);
    fixture.componentRef.setInput('total', total);
    fixture.detectChanges();
    return fixture;
  }

  it('shows the visible range', () => {
    const fixture = setup(2, 10, 37);
    expect(fixture.nativeElement.textContent).toContain('11–20 из 37');
    expect(fixture.componentInstance.totalPages()).toBe(4);
  });

  it('disables "back" on the first page', () => {
    const fixture = setup(1, 10, 37);
    const [back, next] = fixture.nativeElement.querySelectorAll('button');
    expect(back.disabled).toBe(true);
    expect(next.disabled).toBe(false);
  });

  it('emits the next page', () => {
    const fixture = setup(1, 10, 37);
    const emitted: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => emitted.push(p));

    fixture.nativeElement.querySelectorAll('button')[1].click();

    expect(emitted).toEqual([2]);
  });
});
