'use client';

import React, { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// Form Field Wrapper
interface FormFieldProps {
  children: React.ReactNode;
  error?: string;
  success?: string;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({ 
  children, 
  error, 
  success, 
  className 
}) => {
  return (
    <div className={cn('space-y-xs-em', className)}>
      {children}
      {error && (
        <div className="error-message" role="alert" aria-live="polite">
          {error}
        </div>
      )}
      {success && (
        <div className="success-message" role="status" aria-live="polite">
          {success}
        </div>
      )}
    </div>
  );
};

// Label Component
interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  children: React.ReactNode;
}

export const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(
  ({ children, required, className, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn('form-label', { required }, className)}
        {...props}
      >
        {children}
        {required && (
          <span className="text-error-600 ml-1" aria-label="required">
            *
          </span>
        )}
      </label>
    );
  }
);

FormLabel.displayName = 'FormLabel';

// Input Component
interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  success?: boolean;
  helperText?: string;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ className, error, success, helperText, id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    const helperTextId = helperText ? `${inputId}-helper` : undefined;
    
    return (
      <>
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'form-input',
            'focus-enhanced',
            {
              'error-state': error,
              'success-state': success,
            },
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={helperTextId}
          {...props}
        />
        {helperText && (
          <div 
            id={helperTextId}
            className={cn(
              'text-sm-rem mt-xs-em',
              {
                'text-error-600': error,
                'text-success-600': success,
                'text-gray-600': !error && !success,
              }
            )}
          >
            {helperText}
          </div>
        )}
      </>
    );
  }
);

FormInput.displayName = 'FormInput';

// Textarea Component
interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  success?: boolean;
  helperText?: string;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ className, error, success, helperText, id, ...props }, ref) => {
    const textareaId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
    const helperTextId = helperText ? `${textareaId}-helper` : undefined;
    
    return (
      <>
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'form-input',
            'focus-enhanced',
            'resize-vertical',
            'min-h-[100px]',
            {
              'error-state': error,
              'success-state': success,
            },
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={helperTextId}
          {...props}
        />
        {helperText && (
          <div 
            id={helperTextId}
            className={cn(
              'text-sm-rem mt-xs-em',
              {
                'text-error-600': error,
                'text-success-600': success,
                'text-gray-600': !error && !success,
              }
            )}
          >
            {helperText}
          </div>
        )}
      </>
    );
  }
);

FormTextarea.displayName = 'FormTextarea';

// Select Component
interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  success?: boolean;
  helperText?: string;
  placeholder?: string;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ className, error, success, helperText, placeholder, children, id, ...props }, ref) => {
    const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;
    const helperTextId = helperText ? `${selectId}-helper` : undefined;
    
    return (
      <>
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'form-input',
            'focus-enhanced',
            'cursor-pointer',
            {
              'error-state': error,
              'success-state': success,
            },
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={helperTextId}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children}
        </select>
        {helperText && (
          <div 
            id={helperTextId}
            className={cn(
              'text-sm-rem mt-xs-em',
              {
                'text-error-600': error,
                'text-success-600': success,
                'text-gray-600': !error && !success,
              }
            )}
          >
            {helperText}
          </div>
        )}
      </>
    );
  }
);

FormSelect.displayName = 'FormSelect';

// Checkbox Component
interface FormCheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: boolean;
  helperText?: string;
}

export const FormCheckbox = forwardRef<HTMLInputElement, FormCheckboxProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;
    const helperTextId = helperText ? `${checkboxId}-helper` : undefined;
    
    return (
      <div className="flex items-start gap-sm-em">
        <input
          ref={ref}
          type="checkbox"
          id={checkboxId}
          className={cn(
            'mt-1',
            'w-4 h-4',
            'text-primary-600',
            'border-2 border-gray-300',
            'rounded',
            'focus-enhanced',
            'focus:ring-2',
            'focus:ring-primary-500',
            'focus:ring-offset-2',
            {
              'border-error-600': error,
            },
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={helperTextId}
          {...props}
        />
        <div className="flex-1">
          <label
            htmlFor={checkboxId}
            className={cn(
              'text-sm-rem font-medium cursor-pointer',
              {
                'text-error-600': error,
                'text-gray-700': !error,
              }
            )}
          >
            {label}
          </label>
          {helperText && (
            <div 
              id={helperTextId}
              className={cn(
                'text-xs-rem mt-xs-em',
                {
                  'text-error-600': error,
                  'text-gray-600': !error,
                }
              )}
            >
              {helperText}
            </div>
          )}
        </div>
      </div>
    );
  }
);

FormCheckbox.displayName = 'FormCheckbox';

// Radio Group Component
interface RadioOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface FormRadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  error?: boolean;
  helperText?: string;
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

export const FormRadioGroup: React.FC<FormRadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  error,
  helperText,
  className,
  orientation = 'vertical'
}) => {
  const groupId = `radio-group-${Math.random().toString(36).substr(2, 9)}`;
  const helperTextId = helperText ? `${groupId}-helper` : undefined;

  return (
    <div className={className}>
      <div
        role="radiogroup"
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={helperTextId}
        className={cn(
          'space-y-sm-em',
          {
            'flex flex-wrap gap-md-em': orientation === 'horizontal',
          }
        )}
      >
        {options.map((option) => {
          const radioId = `${name}-${option.value}`;
          return (
            <div key={option.value} className="flex items-center gap-sm-em">
              <input
                type="radio"
                id={radioId}
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={(e) => onChange?.(e.target.value)}
                disabled={option.disabled}
                className={cn(
                  'w-4 h-4',
                  'text-primary-600',
                  'border-2 border-gray-300',
                  'focus-enhanced',
                  'focus:ring-2',
                  'focus:ring-primary-500',
                  'focus:ring-offset-2',
                  {
                    'border-error-600': error,
                  }
                )}
              />
              <label
                htmlFor={radioId}
                className={cn(
                  'text-sm-rem font-medium cursor-pointer',
                  {
                    'text-error-600': error,
                    'text-gray-700': !error,
                    'text-gray-400 cursor-not-allowed': option.disabled,
                  }
                )}
              >
                {option.label}
              </label>
            </div>
          );
        })}
      </div>
      {helperText && (
        <div 
          id={helperTextId}
          className={cn(
            'text-sm-rem mt-xs-em',
            {
              'text-error-600': error,
              'text-gray-600': !error,
            }
          )}
        >
          {helperText}
        </div>
      )}
    </div>
  );
};

// Form Group Component
interface FormGroupProps {
  children: React.ReactNode;
  legend?: string;
  description?: string;
  className?: string;
}

export const FormGroup: React.FC<FormGroupProps> = ({
  children,
  legend,
  description,
  className
}) => {
  return (
    <fieldset className={cn('space-y-md-em', className)}>
      {legend && (
        <legend className="text-lg-rem font-semibold text-gray-900 mb-sm-em">
          {legend}
        </legend>
      )}
      {description && (
        <p className="text-sm-rem text-gray-600 mb-md-em">
          {description}
        </p>
      )}
      {children}
    </fieldset>
  );
};

// Form Component
interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
}

export const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ children, className, onSubmit, ...props }, ref) => {
    return (
      <form
        ref={ref}
        className={cn('space-y-lg-em', className)}
        onSubmit={onSubmit}
        noValidate
        {...props}
      >
        {children}
      </form>
    );
  }
);

Form.displayName = 'Form';