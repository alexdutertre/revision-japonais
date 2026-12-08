import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {inject} from '@angular/core';
import {catchError, throwError} from 'rxjs';
import {environment} from '../../environments/environment';
import {AuthService} from './auth';

/** Ajoute le jeton de l'utilisateur connecté aux appels de l'API. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    if (!req.url.startsWith(environment.apiUrl)) {
        return next(req);
    }
    const auth = inject(AuthService);
    const jeton = auth.jeton;
    if (jeton && !req.headers.has('Authorization')) {
        req = req.clone({setHeaders: {Authorization: `Bearer ${jeton}`}});
    }
    return next(req).pipe(
        catchError((err: unknown) => {
            if (err instanceof HttpErrorResponse && err.status === 401
                && jeton && !req.url.includes('/auth/')) {
                auth.sessionExpiree();
            }
            return throwError(() => err);
        })
    );
};
