export function SkipLinks(): React.JSX.Element {
  return (
    <nav aria-label="Быстрый переход">
      <a href="#main-content" className="skip-link">
        К основному содержимому
      </a>
      <a href="#projects" className="skip-link">
        К проектам
      </a>
    </nav>
  );
}
