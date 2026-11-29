import { createBrowserRouter } from 'react-router';
import { Root } from './Root';
import { Home } from '../pages/Home';
import { Courses } from '../pages/Courses';
import { CourseDetail } from '../pages/CourseDetail';
import { NotFound } from '../pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'courses', Component: Courses },
      { path: 'courses/:id', Component: CourseDetail },
      { path: '*', Component: NotFound },
    ],
  },
]);
