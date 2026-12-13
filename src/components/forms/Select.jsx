import { useId, useMemo, useRef, useState } from 'react';
import { Col } from 'react-bootstrap';
import { ErrorMessage, useField } from 'formik';
import { useTranslation } from 'react-i18next';

// Splits `text` around the first case-insensitive match of `query`, so the match can be marked.
export function Highlight({ text, query }) {
  const index = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (index < 0) {
    return text;
  }
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}

// A value of a `creatable` select that is not in the list: the name the user typed.
export const NEW_PREFIX = 'new:';

const matchesQuery = (option, needle) =>
  !needle || [option.label, option.hint].some((text) => text?.toLowerCase().includes(needle));

// Texts of a select that picks from a list of options, and of one that suggests objects.
export const OPTION_TEXTS = {
  placeholder: 'select-search',
  toggle: 'select-toggle',
  count: 'select-count',
  clear: 'select-clear',
  noMatch: 'select-no-match',
  empty: 'select-empty',
};
export const OBJECT_TEXTS = {
  placeholder: 'combobox-placeholder',
  toggle: 'combobox-toggle',
  count: 'combobox-count',
  clear: 'combobox-clear',
  noMatch: 'combobox-no-match',
  empty: 'combobox-empty',
  loading: 'combobox-loading',
  error: 'combobox-error',
};

// Searchable replacement for a <select> (ARIA 1.2 combobox with a listbox popup), for lists too
// long to scroll through, in a Formik form. `options` are `{ value, label, hint?, icon?,
// iconStyle?, badge? }` with string values (badge: `{ key, values }` for t()).
//   default     the field holds one of the option values
//   multiple    the field holds an array of values, shown as removable chips
//   creatable   with `multiple`: a typed name that is not in the list can be added too, as a value
//               `new:<name>` (see NEW_PREFIX); the field holds list values and such names
//   allowCustom the field holds free text, the options only suggest values (any typed value
//               stays allowed, so an object that is not listed can still be used);
//               `status` is 'loading' | 'loaded' | 'error', `texts` the wording (OBJECT_TEXTS)
function Select({
  id,
  name,
  options,
  multiple = false,
  creatable = false,
  allowCustom = false,
  status = 'loaded',
  texts = OPTION_TEXTS,
  placeholder,
  describedBy,
  invalid,
}) {
  const { t } = useTranslation();
  const [field, , helpers] = useField(name);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [active, setActive] = useState(-1);
  const inputRef = useRef(null);
  const listId = `${useId()}-list`;

  const selected = useMemo(
    () => (multiple ? (field.value ?? []) : field.value ? [field.value] : []),
    [field.value, multiple],
  );
  const value = field.value ?? '';
  // Free text: an exact pick shows the whole list again, so the choice can be changed without
  // clearing. Otherwise the search text is kept apart from the value.
  const query = allowCustom ? (options.some((option) => option.value === value) ? '' : value) : typed;
  const needle = query.trim().toLowerCase();
  const matching = useMemo(() => options.filter((option) => matchesQuery(option, needle)), [options, needle]);
  // "Create <typed>" closes the list, unless the name is in it already (any case)
  const typedName = typed.trim();
  const canCreate =
    creatable && typedName && !options.some((option) => option.label.toLowerCase() === typedName.toLowerCase());
  const visible = canCreate
    ? [
        ...matching,
        { value: `${NEW_PREFIX}${typedName}`, label: t('select-create', { name: typedName }), isCreate: true },
      ]
    : matching;
  const labelOf = (v) =>
    v.startsWith(NEW_PREFIX) && creatable
      ? t('select-new-chip', { name: v.slice(NEW_PREFIX.length) })
      : (options.find((option) => option.value === v)?.label ?? v);
  const optionId = (index) => `${listId}-${index}`;

  const show = () => {
    setOpen(true);
    setActive(allowCustom ? visible.findIndex((option) => option.value === value) : -1);
  };
  const close = () => {
    setOpen(false);
    setActive(-1);
    setTyped('');
  };
  const setSelected = (values) => helpers.setValue(multiple ? values : (values[0] ?? ''));

  const choose = (option) => {
    if (option.isCreate) {
      // The name is added: the list closes, so it does not cover the buttons below it
      setTyped('');
      setSelected([...selected, option.value]);
      close();
      return;
    }
    if (!multiple) {
      setSelected([option.value]);
      close();
      return;
    }
    setSelected(
      selected.includes(option.value) ? selected.filter((v) => v !== option.value) : [...selected, option.value],
    );
  };
  const selectAllShown = () => setSelected([...new Set([...selected, ...matching.map((option) => option.value)])]);

  const move = (step) => {
    if (!open) {
      show();
      return;
    }
    if (visible.length) {
      setActive((index) => (index + step + visible.length) % visible.length);
    }
  };

  const onKeyDown = (event) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        move(-1);
        break;
      case 'Home':
      case 'End':
        if (allowCustom && open && visible.length) {
          event.preventDefault();
          setActive(event.key === 'Home' ? 0 : visible.length - 1);
        }
        break;
      case 'Enter':
        if (open && active >= 0 && visible[active]) {
          event.preventDefault();
          choose(visible[active]);
        }
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          if (!allowCustom) {
            event.stopPropagation(); // keeps the surrounding modal open
          }
          close();
        } else if (allowCustom && value) {
          helpers.setValue('');
        }
        break;
      case 'Backspace':
        if (multiple && !typed && selected.length) {
          setSelected(selected.slice(0, -1));
        }
        break;
      default:
        break;
    }
  };

  const onChange = (event) => {
    if (allowCustom) {
      helpers.setValue(event.target.value);
      setActive(-1);
    } else {
      setTyped(event.target.value);
      setActive(event.target.value.trim() ? 0 : -1);
    }
    setOpen(true);
  };

  // Closed, a single select shows its choice in the input; open, the input is the search.
  let inputValue = typed;
  if (allowCustom) {
    inputValue = value;
  } else if (!multiple && !open) {
    inputValue = selected[0] ? labelOf(selected[0]) : '';
  }

  let state = null;
  if (status === 'loading') {
    state = t(texts.loading);
  } else if (status === 'error') {
    state = t(texts.error);
  } else if (!visible.length) {
    state = options.length ? t(texts.noMatch, { query: query.trim() }) : t(texts.empty);
  }

  const count = t(texts.count, { count: matching.length, total: options.length });
  const combobox = (
    <div className={`combobox${open ? ' is-open' : ''}`}>
      <i className="fa-solid fa-magnifying-glass combobox-icon" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        id={id}
        name={name}
        className={`form-control combobox-input${invalid ? ' is-invalid' : ''}`}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        autoComplete="off"
        spellCheck="false"
        placeholder={placeholder ?? t(texts.placeholder)}
        value={inputValue}
        onChange={onChange}
        onFocus={show}
        onClick={() => (allowCustom || !open) && show()}
        onBlur={(event) => {
          close();
          field.onBlur(event);
        }}
        onKeyDown={onKeyDown}
      />
      {allowCustom && value && (
        <button
          type="button"
          className="combobox-button combobox-clear"
          aria-label={t(texts.clear)}
          title={t(texts.clear)}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            helpers.setValue('');
            inputRef.current?.focus();
          }}
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        className="combobox-button combobox-toggle"
        aria-label={t(texts.toggle)}
        tabIndex={-1}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (open) {
            close();
          } else {
            inputRef.current?.focus();
            show();
          }
        }}
      >
        <i className="fa-solid fa-chevron-down" aria-hidden="true" />
      </button>

      <div className="combobox-popup" hidden={!open}>
        {multiple || !allowCustom ? (
          <div className="combobox-count search-select-head">
            <span aria-hidden="true">{count}</span>
            {multiple && (
              <span className="search-select-actions">
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={selectAllShown}
                  disabled={!matching.length}
                >
                  {t('select-all-shown')}
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => setSelected([])}
                  disabled={!selected.length}
                >
                  {t(texts.clear)}
                </button>
              </span>
            )}
          </div>
        ) : (
          status === 'loaded' &&
          options.length > 0 && (
            <div className="combobox-count" aria-hidden="true">
              {count}
            </div>
          )
        )}
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable={multiple || undefined}
          aria-label={t(texts.toggle)}
          className="combobox-list"
        >
          {visible.map((option, index) => {
            const isSelected = selected.includes(option.value);
            return (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                className={`combobox-option${index === active ? ' is-active' : ''}`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(option)}
              >
                {multiple ? (
                  <i
                    className={`${isSelected ? 'fa-solid fa-square-check' : 'fa-regular fa-square'} search-select-box`}
                    aria-hidden="true"
                  />
                ) : (
                  option.icon && (
                    <i
                      className={`${option.iconStyle ?? 'fa-solid'} ${option.icon} combobox-option-icon`}
                      aria-hidden="true"
                    />
                  )
                )}
                <span className="combobox-option-text">
                  <span className="combobox-option-value">
                    <Highlight text={option.label} query={query.trim()} />
                  </span>
                  {option.hint && (
                    <span className="combobox-option-label">
                      <Highlight text={option.hint} query={query.trim()} />
                    </span>
                  )}
                </span>
                {option.badge && <span className="combobox-badge">{t(option.badge.key, option.badge.values)}</span>}
                {!multiple && isSelected && <i className="fa-solid fa-check combobox-check" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
        {state && (
          <div className={`combobox-state${status === 'error' ? ' is-error' : ''}`} role="status">
            {state}
          </div>
        )}
      </div>
    </div>
  );

  if (allowCustom) {
    return combobox;
  }
  return (
    <div className="search-select">
      {multiple && selected.length > 0 && (
        <ul className="select-chips" aria-label={t('select-selected', { count: selected.length })}>
          {selected.map((v) => (
            <li key={v} className="select-chip">
              <span>{labelOf(v)}</span>
              <button
                type="button"
                aria-label={`${t('select-remove')}: ${labelOf(v)}`}
                title={t('select-remove')}
                onClick={() => setSelected(selected.filter((x) => x !== v))}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {combobox}
    </div>
  );
}

// Select with a label and the field's error, laid out like FormField.
export function SelectField({ name, label, hint, ...selectProps }) {
  const [, meta] = useField(name);
  const hasError = Boolean(meta.touched && meta.error);
  return (
    <Col xs={12} className="form-group">
      <label htmlFor={name}>{label}</label>
      <Select
        id={name}
        name={name}
        describedBy={hint ? `${name}-hint ${name}-error` : `${name}-error`}
        invalid={hasError}
        {...selectProps}
      />
      {hint && (
        <div id={`${name}-hint`} className="form-text">
          {hint}
        </div>
      )}
      <div id={`${name}-error`} className="error-text" role={hasError ? 'alert' : undefined}>
        <ErrorMessage name={name} />
      </div>
    </Col>
  );
}

export default Select;
