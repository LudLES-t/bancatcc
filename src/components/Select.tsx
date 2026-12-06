import type { ChangeEvent } from 'react';
export interface Option {
    value: string | number;
    label: string;
}
export interface SelectProps {
    label: string;
    name: string;
    value: string | number;
    onChange: (value: string) => void;
    options: Option[];
    placeholder?: string;
    required?: boolean;
    error?: string;
    disabled?: boolean;
}
export default function Select({ label, name, value, onChange, options, placeholder = 'Selecione...', required, error, disabled }: SelectProps) { return <div className="mb-3"><label htmlFor={name} className="form-label">{label}{required && <span className="text-danger"> *</span>}</label><select id={name} className={`form-select ${error ? 'is-invalid' : ''}`} value={value} onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)} required={required} disabled={disabled}><option value="">{placeholder}</option>{options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>{error && <div className="invalid-feedback">{error}</div>}</div>; }
