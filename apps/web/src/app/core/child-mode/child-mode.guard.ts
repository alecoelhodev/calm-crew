import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ChildMode } from './child-mode';

/** Parent routes: while child mode is on, go to the child home instead. */
export const parentOnlyGuard: CanActivateFn = async () => {
  const childMode = inject(ChildMode);
  const router = inject(Router);
  return (await childMode.isActive()) ? router.createUrlTree(['/nino']) : true;
};

/** Child routes: only reachable after the parent turned child mode on. */
export const childOnlyGuard: CanActivateFn = async () => {
  const childMode = inject(ChildMode);
  const router = inject(Router);
  return (await childMode.isActive()) ? true : router.createUrlTree(['/ajustes']);
};
