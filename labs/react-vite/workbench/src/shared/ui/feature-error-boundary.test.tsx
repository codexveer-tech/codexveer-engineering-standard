import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FeatureErrorBoundary } from './feature-error-boundary';

function BrokenWidget() {
  throw new Error('expected test failure');
}

describe('FeatureErrorBoundary', () => {
  it('shows fallback after a render failure and calls the diagnostic hook', () => {
    const onError = vi.fn();
    render(
      <FeatureErrorBoundary onError={onError} fallback={(error) => <p role="alert">{error.message}</p>}>
        <BrokenWidget />
      </FeatureErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('expected test failure');
    expect(onError).toHaveBeenCalledOnce();
  });
});
