import type { ComponentProps } from 'react';
import { Button as BaseButton } from '@base-ui/react/button';

type ButtonProps = ComponentProps<typeof BaseButton>;

export function Button({ className = '', ...props }: ButtonProps) {
  return <BaseButton className={className} {...props} />;
}
