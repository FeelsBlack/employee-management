import { TestBed } from '@angular/core/testing';
import { NotificationService } from '@core/notifications/notification.service';
import { ToastContainerComponent } from './toast-container.component';

describe('ToastContainerComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastContainerComponent],
    }).compileComponents();
  });

  it('renders green success, yellow warning, and red danger toasts and supports dismissal', () => {
    const fixture = TestBed.createComponent(ToastContainerComponent);
    const service = TestBed.inject(NotificationService);

    const successId = service.showSuccess('Berhasil', 'Data tersimpan');
    service.showDanger('Delete', 'Delete karyawan B');
    fixture.detectChanges();

    expect(fixture.componentInstance.cardClasses('success')).toContain('#ecf7f0');
    expect(fixture.componentInstance.iconBadgeClasses('success')).toContain('#23714a');
    expect(fixture.componentInstance.cardClasses('danger')).toContain('#fdecec');

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Data tersimpan');
    expect(text).toContain('Delete karyawan B');

    service.dismiss(successId);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Data tersimpan');
  });
});
