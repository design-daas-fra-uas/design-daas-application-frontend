import { Button, Form } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

// Search box, "x of y" and the tab's main button.
export function Toolbar({ query, onQuery, placeholder, shown, total, action }) {
  const { t } = useTranslation();
  return (
    <div className="section-toolbar">
      <Form.Control
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        className="search-input mb-0"
      />
      <span className="text-muted small">{t('permissions-count', { shown, total })}</span>
      {action}
    </div>
  );
}

export function IconButton({ icon, label, onClick }) {
  return (
    <button type="button" className="icon-button" aria-label={label} title={label} onClick={onClick}>
      <i className={`fa-solid ${icon}`} aria-hidden="true" />
    </button>
  );
}

export function CreateButton({ label, onClick }) {
  return (
    <Button onClick={onClick}>
      <i className="fa-solid fa-plus me-2" aria-hidden="true" />
      {label}
    </Button>
  );
}
