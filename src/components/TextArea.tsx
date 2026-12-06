import type { ChangeEvent } from 'react';
export interface TextAreaProps {
    label: string;
    name: string;
    value: string;
    onChange: (v: string) => void;
    rows?: number;
    error?: string;
    required?: boolean;
    placeholder?: string;
}
export default function TextArea({ label, name, value, onChange, rows = 3, error, required, placeholder }: TextAreaProps) { return <div className="mb-3"><label className="form-label" htmlFor={name}>{label}{required && <span className="text-danger"> *</span>}</label><textarea id={name} name={name} value={value} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)} rows={rows} placeholder={placeholder} required={required} className={`form-control ${error ? 'is-invalid' : ''}`}/>{error && <div className="invalid-feedback">{error}</div>}</div>; }
