// One accessible validation treatment for native form constraints and API field errors.
// Keep the typed values in place so a failed submission can be corrected immediately.
function labelOf(control: HTMLElement): string {
  const label = control.closest('label');
  return label?.childNodes[0]?.textContent?.trim() || control.getAttribute('aria-label') || control.getAttribute('name') || 'این فیلد';
}

function validationMessage(control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  const name = labelOf(control);
  if (control.validity.valueMissing) return `${name} را وارد کنید.`;
  if (control.validity.typeMismatch) return `مقدار ${name} معتبر نیست.`;
  if (control.validity.patternMismatch) return `قالب ${name} درست نیست.`;
  if (control.validity.rangeUnderflow) return `${name} باید حداقل ${control.getAttribute('min')} باشد.`;
  if (control.validity.rangeOverflow) return `${name} باید حداکثر ${control.getAttribute('max')} باشد.`;
  if (control.validity.stepMismatch) return `مقدار ${name} با گام مجاز سازگار نیست.`;
  if (control.validity.tooShort) return `${name} کوتاه‌تر از حد مجاز است.`;
  if (control.validity.tooLong) return `${name} طولانی‌تر از حد مجاز است.`;
  return `مقدار ${name} را بررسی و اصلاح کنید.`;
}

export function clearFieldError(control: HTMLElement): void {
  control.removeAttribute('aria-invalid');
  control.classList.remove('majora-invalid-field');
  const marker = control.nextElementSibling;
  if (marker?.classList.contains('majora-inline-error')) marker.remove();
}

export function markFieldError(control: HTMLElement, message: string): void {
  clearFieldError(control);
  control.setAttribute('aria-invalid', 'true');
  control.classList.add('majora-invalid-field');
  if (control.nextElementSibling?.classList.contains('field-error')) return;
  const hint = document.createElement('small');
  hint.className = 'majora-inline-error';
  hint.setAttribute('role', 'alert');
  hint.textContent = message;
  control.insertAdjacentElement('afterend', hint);
}

export function attachFormFeedback(showDialog: (message: string) => void): () => void {
  let queued = false;
  let firstInvalid: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null = null;
  const invalid = (event: Event) => {
    const control = event.target;
    if (!(control instanceof HTMLInputElement || control instanceof HTMLSelectElement || control instanceof HTMLTextAreaElement)) return;
    event.preventDefault();
    const message = validationMessage(control);
    markFieldError(control, message);
    firstInvalid ??= control;
    if (queued) return;
    queued = true;
    window.setTimeout(() => {
      queued = false;
      const target = firstInvalid;
      firstInvalid = null;
      if (!target) return;
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      showDialog(validationMessage(target));
    }, 0);
  };
  const changed = (event: Event) => {
    if (event.target instanceof HTMLElement && event.target.classList.contains('majora-invalid-field')) clearFieldError(event.target);
  };
  document.addEventListener('invalid', invalid, true);
  document.addEventListener('input', changed, true);
  document.addEventListener('change', changed, true);
  return () => {
    document.removeEventListener('invalid', invalid, true);
    document.removeEventListener('input', changed, true);
    document.removeEventListener('change', changed, true);
  };
}

export function markApiFieldErrors(fields: Record<string, string[]>): void {
  for (const [key, messages] of Object.entries(fields)) {
    const control = [...document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input,select,textarea')]
      .find(item => item.name === key || item.id === key);
    if (control && messages.length) markFieldError(control, messages[0]);
  }
}

export function reportValidationError(message: string, fieldName?: string): void {
  if (fieldName) markApiFieldErrors({ [fieldName]: [message] });
  window.dispatchEvent(new CustomEvent('majora:action-error', { detail: message }));
}
