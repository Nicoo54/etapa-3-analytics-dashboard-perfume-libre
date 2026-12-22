export {};

declare global {
  interface CustomJwtSessionClaims {
    metadata?: {
      rol?: string;
    };
  }
}
