import { createBrowserRouter } from 'react-router';
import { Root } from './Root';
import { Home } from '../pages/Home';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'courses', lazy: () => import('../pages/Courses').then((m) => ({ Component: m.Courses })) },
      { path: 'courses/:id', lazy: () => import('../pages/CourseDetail').then((m) => ({ Component: m.CourseDetail })) },
      { path: 'admissions', lazy: () => import('../pages/Admissions').then((m) => ({ Component: m.Admissions })) },
      { path: '*', lazy: () => import('../pages/NotFound').then((m) => ({ Component: m.NotFound })) },
    ],
  },
]);
