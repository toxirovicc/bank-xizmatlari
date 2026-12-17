// Allow importing CSS files as side-effect modules in TypeScript
declare module '*.css' {
  const styles: { [className: string]: string };
  export default styles;
}
