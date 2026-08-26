import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatPhoneNumber(value: string): string {
  if (!value) return '';
  // Remove tudo que não for dígito
  const cleaned = ('' + value).replace(/\D/g, '');
  
  if (cleaned.length <= 10) {
    // (11) 9999-9999
    const match = cleaned.match(/^(\d{2})(\d{4})(\d{0,4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}${match[3] ? '-' + match[3] : ''}`;
    }
  } else {
    // (11) 99999-9999
    const match = cleaned.match(/^(\d{2})(\d{5})(\d{0,4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}${match[3] ? '-' + match[3] : ''}`;
    }
  }
  return value;
}

export function cleanPhoneDigits(value: string): string {
  if (!value) return '';
  return value.replace(/\D/g, '');
}

/**
 * Garante que o número tenha o código do Brasil (55) e apenas dígitos para links wa.me
 */
export function formatWhatsAppNumber(value: string): string {
  if (!value) return '5531991985648';
  let digits = ('' + value).replace(/\D/g, '');
  if (!digits) return '5531991985648';

  // Se tem 10 ou 11 dígitos (ex: 31991985648 ou 11999998888), adiciona 55 na frente
  if (digits.length === 10 || digits.length === 11) {
    digits = '55' + digits;
  }
  
  return digits;
}

export function formatDatePtBR(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}
