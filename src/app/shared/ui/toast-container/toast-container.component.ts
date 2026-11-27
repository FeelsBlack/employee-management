import { Component, inject } from '@angular/core';
import { LucideCheck, LucideInfo, LucidePencil, LucideTrash2, LucideX } from '@lucide/angular';
import { NoticeTone, NotificationService } from '@core/notifications/notification.service';

@Component({
  selector: 'app-toast-container',
  imports: [LucideCheck, LucideInfo, LucidePencil, LucideTrash2, LucideX],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.scss',
})
export class ToastContainerComponent {
  readonly notificationService = inject(NotificationService);

  cardClasses(tone: NoticeTone): string {
    switch (tone) {
      case 'success':
        return 'border-[#23714a]/35 bg-[#ecf7f0] text-[#14452b]';
      case 'warning':
        return 'border-[#d98a1c]/45 bg-[#fef6e6] text-[#1b2430]';
      case 'danger':
        return 'border-[#c62f2f]/35 bg-[#fdecec] text-[#7f1d1d]';
      default:
        return 'border-[#1f3f6b]/30 bg-[#eaf0f7] text-[#1b2430]';
    }
  }

  iconBadgeClasses(tone: NoticeTone): string {
    switch (tone) {
      case 'success':
        return 'bg-[#23714a] text-white';
      case 'warning':
        return 'bg-[#d98a1c] text-[#1b2430]';
      case 'danger':
        return 'bg-[#c62f2f] text-white';
      default:
        return 'bg-[#1f3f6b] text-white';
    }
  }
}
