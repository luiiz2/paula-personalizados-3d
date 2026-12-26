import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IntroPreloader } from './IntroPreloader';

describe('IntroPreloader', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.style.overflow = '';
  });

  it('renders nothing when inactive', () => {
    const { container } = render(
      <IntroPreloader active={false} onLandingStart={vi.fn()} onComplete={vi.fn()} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders the full-screen loading overlay with sculptural tagline when active', () => {
    render(<IntroPreloader active onLandingStart={vi.fn()} onComplete={vi.fn()} />);

    expect(
      screen.getByRole('status', { name: /carregando paula personalizados 3d/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/sua história em 3d/i)).toBeInTheDocument();
  });

  it('completes immediately when prefers-reduced-motion is enabled', () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: true }),
    });

    const onLandingStart = vi.fn();
    const onComplete = vi.fn();

    act(() => {
      render(
        <IntroPreloader active onLandingStart={onLandingStart} onComplete={onComplete} />,
      );
    });

    expect(onLandingStart).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: originalMatchMedia,
    });
  });
});
