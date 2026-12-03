declare global {
  namespace App {
    interface Locals {
      user: {
        id: string;
        email: string;
        displayName: string;
        role: 'CUSTOMER' | 'ADMIN';
      } | null;
    }
  }
}

export {};
