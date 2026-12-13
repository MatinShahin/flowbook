declare module 'virtual:lesson-index' {
  const index: import('./types').LessonMeta[];
  export default index;
}
declare module 'virtual:scene-text' {
  const text: Record<string, string[]>;
  export default text;
}
