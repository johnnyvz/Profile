/**
 * Courses & training showcase — the single source of truth for the
 * "Courses & training" section.
 *
 * Each entry has a `status`:
 *   - 'completed' → shown with the mint "Completed" check badge
 *   - 'training'  → shown with the pink "Training" pulse badge
 *
 * Edit this list and run `npm run build` (js/main.js is regenerated).
 * The Completed / Training counters in the section legend update themselves.
 */

export type CourseStatus = 'completed' | 'training';

export interface Course {
  name: string;
  status: CourseStatus;
}

export const COURSES: readonly Course[] = [
  { name: 'Blazor', status: 'training' },
  { name: 'Advanced C#', status: 'completed' },
  { name: 'React', status: 'completed' },
  { name: 'AWS', status: 'training' },
  { name: 'LINQ', status: 'completed' },
  { name: 'WPF', status: 'completed' },
  { name: 'Microservices', status: 'completed' },
  { name: 'GitHub', status: 'training' },
  { name: 'Async programming', status: 'completed' },
  { name: 'XAML', status: 'completed' },
  { name: 'CQRS', status: 'completed' },
  { name: 'AI-assisted development', status: 'training' },
  { name: 'MVVM', status: 'completed' },
  { name: 'Angular', status: 'completed' },
  { name: 'Defensive coding', status: 'completed' },
  { name: '.NET Core', status: 'completed' },
  { name: 'UWP', status: 'completed' },
  { name: 'C# internals', status: 'completed' },
  { name: 'JavaScript', status: 'completed' },
  { name: 'Clean Architecture', status: 'completed' },
  { name: 'Delegates & lambdas', status: 'completed' },
  { name: 'CSS', status: 'completed' },
  { name: 'HTML', status: 'completed' },
];
