import { Router } from '@vaadin/router';
import './pages/home';
import './pages/about';
import './layout/header';
import './styles/global.css';
import { userStore } from './state/user-store';

const router = new Router(document.getElementById('app-root'));

router.setRoutes([
  { path: '/', component: 'home-page' },
  { path: '/about', component: 'about-page' },
]);

// Initialize a fixed user (can be moved to env/config later)
userStore.init(1).catch((e) => console.error('Failed to load user', e));
