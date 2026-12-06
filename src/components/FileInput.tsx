import type { ChangeEvent } from 'react';
export interface FileInputProps {
    label: string;
    accept?: string;
    onChange: (file: File | null) => void;
    error?: string;
    disabled?: boolean;
}
export default function FileInput({ label, accept = 'application/pdf', onChange, error, disabled }: FileInputProps) { return <div className="mb-3"><label className="form-label" htmlFor="arquivo-upload">{label}</label><input id="arquivo-upload" type="file" accept={accept} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.files?.[0] || null)} disabled={disabled} className={`form-control ${error ? 'is-invalid' : ''}`}/>{error && <div className="invalid-feedback">{error}</div>}</div>; }
