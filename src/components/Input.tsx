import type { ChangeEvent } from 'react';
import type { HTMLInputTypeAttribute } from 'react';
export interface InputProps {
    label: string;
    name: string;
    value: string | number;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: HTMLInputTypeAttribute;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    min?: number | string;
    max?: number | string;
    step?: number | string;
}
export default function Input({ label, name, value, onChange, placeholder = '', type = 'text', error, required, disabled, min, max, step }: InputProps) {
    return <div className="mb-3"><label htmlFor={name} className="form-label">{label}{required && <span className="text-danger"> *</span>}</label><input id={name} name={name} value={value} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} className={`form-control ${error ? 'is-invalid' : ''}`} placeholder={placeholder} type={type} required={required} disabled={disabled} min={min} max={max} step={step}/>{error && <div className="invalid-feedback">{error}</div>}</div>;
}
