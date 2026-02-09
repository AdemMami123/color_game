import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { JeuxComponent } from './jeux/jeux';
import { AuthGuard } from './services/auth.guard';

export const routes: Routes = [
    {path:'',redirectTo:"login",pathMatch:"full"},
    {path:'login',component:LoginComponent},
    {path:'jeux',component:JeuxComponent, canActivate: [AuthGuard]}

];
