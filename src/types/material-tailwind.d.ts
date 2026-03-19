/* eslint-disable @typescript-eslint/no-explicit-any */
import '@material-tailwind/react';

declare module '@material-tailwind/react' {
  import { ComponentProps } from 'react';

  // Make Material Tailwind props optional to avoid TypeScript errors
  export interface TypographyProps extends Partial<ComponentProps<'p'>> {
    variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'lead' | 'paragraph' | 'small';
    color?: string;
    className?: string;
    children?: React.ReactNode;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
  }

  export interface ButtonProps extends Partial<ComponentProps<'button'>> {
    variant?: 'filled' | 'outlined' | 'gradient' | 'text';
    size?: 'sm' | 'md' | 'lg';
    color?: string;
    className?: string;
    children?: React.ReactNode;
    fullWidth?: boolean;
    ripple?: boolean;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
    loading?: boolean;
  }

  export interface CardProps extends Partial<ComponentProps<'div'>> {
    variant?: 'filled' | 'gradient';
    color?: string;
    shadow?: boolean;
    className?: string;
    children?: React.ReactNode;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
  }

  export interface CardBodyProps extends Partial<ComponentProps<'div'>> {
    className?: string;
    children?: React.ReactNode;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
  }

  export interface ChipProps extends Partial<ComponentProps<'div'>> {
    variant?: 'filled' | 'gradient' | 'outlined';
    size?: 'sm' | 'md' | 'lg';
    color?: string;
    value?: React.ReactNode;
    icon?: React.ReactNode;
    className?: string;
    open?: boolean;
    onClose?: () => void;
    animate?: any;
  }

  export interface SelectProps extends Partial<ComponentProps<'select'>> {
    variant?: 'outlined' | 'standard' | 'static';
    size?: 'md' | 'lg';
    color?: string;
    label?: string;
    error?: boolean;
    success?: boolean;
    arrow?: React.ReactNode;
    value?: string;
    onChange?: (value: string) => void;
    selected?: () => React.ReactNode;
    className?: string;
    children?: React.ReactNode;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
    disabled?: boolean;
    menuProps?: any;
    labelProps?: any;
    containerProps?: any;
    shrink?: boolean;
    animate?: any;
  }

  export interface OptionProps extends Partial<ComponentProps<'option'>> {
    value?: string;
    className?: string;
    disabled?: boolean;
    children?: React.ReactNode;
  }

  export interface AvatarProps extends Partial<ComponentProps<'img'>> {
    variant?: 'rounded' | 'circular';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
    className?: string;
    src?: string;
    alt?: string;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
  }

  export const Typography: React.FC<TypographyProps>;
  export const Button: React.FC<ButtonProps>;
  export const Card: React.FC<CardProps>;
  export const CardBody: React.FC<CardBodyProps>;
  export const Chip: React.FC<ChipProps>;
  export const Select: React.FC<SelectProps>;
  export const Option: React.FC<OptionProps>;
  export const Avatar: React.FC<AvatarProps>;

  export interface IconButtonProps extends Partial<ComponentProps<'button'>> {
    variant?: 'filled' | 'outlined' | 'gradient' | 'text';
    size?: 'sm' | 'md' | 'lg';
    color?: string;
    className?: string;
    children?: React.ReactNode;
    ripple?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
  }

  export const IconButton: React.FC<IconButtonProps>;

  export interface InputProps extends Partial<ComponentProps<'input'>> {
    variant?: 'outlined' | 'standard' | 'static';
    size?: 'md' | 'lg';
    color?: string;
    label?: string;
    error?: boolean;
    success?: boolean;
    icon?: React.ReactNode;
    className?: string;
    shrink?: boolean;
    containerProps?: any;
    labelProps?: any;
    crossOrigin?: string;
    placeholder?: string;
    onPointerEnterCapture?: any;
    onPointerLeaveCapture?: any;
    onResize?: any;
    onResizeCapture?: any;
  }

  export const Input: React.FC<InputProps>;
}
