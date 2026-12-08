import {inject} from '@angular/core';
import {CanActivateFn, Router} from '@angular/router';
import {AuthService} from './auth';

/** Pages réservées aux utilisateurs connectés. */
export const connecteGuard: CanActivateFn = (_route, state) => {
    if (inject(AuthService).connecte()) {
        return true;
    }
    const queryParams = state.url !== '/' ? {retour: state.url} : {};
    return inject(Router).createUrlTree(['/login'], {queryParams});
};

/** Pages d'administration : comptes admin uniquement. */
export const adminGuard: CanActivateFn = () =>
    inject(AuthService).admin() ? true : inject(Router).createUrlTree(['/']);

/** Page de connexion : inutile si l'on est déjà connecté. */
export const nonConnecteGuard: CanActivateFn = () =>
    inject(AuthService).connecte() ? inject(Router).createUrlTree(['/']) : true;
