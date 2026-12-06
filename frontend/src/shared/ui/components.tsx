import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { icon } from "./icons";
export function Icon({ name }: { name: string }) {
  return (
    <span
      className="react-icon"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon(name) }}
    />
  );
}
type ButtonProps = ComponentPropsWithoutRef<"button">;

export function Button({
  kind = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps & { kind?: "primary" | "soft" | "white" | "danger" }) {
  return (
    <button
      type={type}
      className={`btn btn-${kind} ${className}`.trimEnd()}
      {...props}
    />
  );
}

export function IconButton({
  icon,
  type = "button",
  className = "",
  ...props
}: Omit<ButtonProps, "children"> & { icon: string; "aria-label": string }) {
  return (
    <button
      type={type}
      className={`icon-btn ${className}`.trimEnd()}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}

export function SectionCard({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="card section-card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Heading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div className="between">
        <h1>{title}</h1>
        {action}
      </div>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-illustration">
        <Icon name="leaf" />
      </div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Modal({
  title,
  subtitle,
  children,
  onClose,
  bottomSheet = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose: () => void;
  bottomSheet?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const items = Array.from(
            ref.current?.querySelectorAll<HTMLElement>(
              "button:not(:disabled),input:not(:disabled),textarea,select,a[href],summary",
            ) || [],
          ).filter((el) => el.offsetParent !== null),
          first = items[0],
          last = items.at(-1);
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, [onClose]);
  return (
    <div
      className={`sheets ${bottomSheet ? "sheets-bottom" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={ref}
        tabIndex={-1}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
      >
        <div className="sheet-handle" />
        <div className="sheet-head">
          <div>
            <h2 id="sheet-title">{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="close-btn" aria-label="Закрыть" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </section>
    </div>
  );
}
export function FormField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Field({
  label,
  type = "text",
  required = true,
  value,
  defaultValue = value === undefined ? "" : undefined,
  ...props
}: ComponentPropsWithoutRef<"input"> & { label: string }) {
  return (
    <FormField label={label}>
      <input
        type={type}
        required={required}
        value={value}
        defaultValue={defaultValue}
        {...props}
      />
    </FormField>
  );
}
