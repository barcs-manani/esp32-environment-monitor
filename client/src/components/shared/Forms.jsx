"use client"

const fieldClass = "h-11 w-full rounded-lg border border-(--line) bg-(--surface) px-3 text-(--foreground)";

const Field = ({ name, label, children }) => (
    <div className="flex w-full flex-col gap-1.5 sm:w-52">
        <label htmlFor={name} className="text-sm font-medium text-(--muted)">
            {label}
        </label>
        {children}
    </div>
);

const SingleSelect = ({
    label = "",
    name = "",
    options = [],
    value = "",
    placeHolder = "",
    onChange
}) => (
    <Field name={name} label={label}>
        <select id={name} name={name} className={fieldClass} onChange={onChange} value={value ?? ""}>
            <option value="" disabled>{placeHolder}</option>
            {options.map((o) => (
                <option key={o.value} value={o.value}>{o.display}</option>
            ))}
        </select>
    </Field>
);

const DateTimeField = ({
    name = "",
    label = "",
    placeHolder = "",
    value = "",
    onChange
}) => (
    <Field name={name} label={label}>
        <input
            id={name}
            type="datetime-local"
            name={name}
            title={placeHolder}
            className={fieldClass}
            value={value ?? ""}
            onChange={(e) => onChange?.(e)}
        />
    </Field>
);

export { SingleSelect, DateTimeField }