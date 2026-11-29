import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Erişilebilir, yumuşak açılan tek akordiyon satırı.
 * aria-expanded / aria-controls / region ilişkisi korunur;
 * yükseklik CSS grid-transition ile animasyonlanır.
 */
export default function AccordionItem({
  id,
  Icon,
  title,
  subtitle,
  open = false,
  onToggle,
  children,
  className = '',
}) {
  const uid = useId();
  const triggerId = `${uid}-trigger`;
  const panelId = `${uid}-panel`;

  return (
    <div className={`accordion-item ${open ? 'is-open' : ''} ${className}`}>
      <button
        id={triggerId}
        type="button"
        className="accordion-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        {Icon ? (
          <span className="accordion-icon" aria-hidden="true">
            <Icon className="h-5 w-5" />
          </span>
        ) : null}

        <span className="accordion-heading">
          <span className="accordion-title">{title}</span>
          {subtitle ? <span className="accordion-subtitle">{subtitle}</span> : null}
        </span>

        <ChevronDown className="accordion-chevron" aria-hidden="true" />
      </button>

      <div
        id={panelId}
        className="accordion-panel"
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!open}
      >
        <div className="accordion-panel-inner">{children}</div>
      </div>
    </div>
  );
}
