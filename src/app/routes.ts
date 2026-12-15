import { createBrowserRouter } from 'react-router';
import { Root } from './Root';
import { Home } from '../pages/Home';
import { Courses } from '../pages/Courses';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'courses', Component: Courses },
      { path: 'courses/:id', lazy: () => import('../pages/CourseDetail').then((m) => ({ Component: m.CourseDetail })) },
      { path: 'admissions', lazy: () => import('../pages/Admissions').then((m) => ({ Component: m.Admissions })) },
      { path: '*', lazy: () => import('../pages/NotFound').then((m) => ({ Component: m.NotFound })) },
    ],
  },
]);
