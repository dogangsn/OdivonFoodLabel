import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

const toastMixin = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true,
  customClass: {
    popup: 'odv-swal-popup',
  },
});

@Injectable({ providedIn: 'root' })
export class ToastService {
  success(title: string): void {
    void toastMixin.fire({ icon: 'success', title });
  }

  error(title: string): void {
    void toastMixin.fire({ icon: 'error', title, timer: 4500 });
  }

  info(title: string): void {
    void toastMixin.fire({ icon: 'info', title });
  }
}
