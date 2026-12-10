import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import Dashboard from './pages/Dashboard';
import { AuthProvider } from './context/AuthContext';
import { AskProvider } from './context/AskContext';

describe('JobTrail Frontend Tests', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    window.sessionStorage.setItem('jobtrail_loaded', '1');
  });

  it('renders application without crashing', () => {
    const { container } = render(<App />);
    expect(container).toBeDefined();
  });

  it('renders brand or navigation elements', () => {
    render(<App />);
    const brandElements = screen.getAllByText(/JobTrail/i);
    expect(brandElements.length).toBeGreaterThan(0);
  });

  it('contains interactive buttons on initial load', () => {
    render(<App />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('renders landing page underneath when opening /signup directly', () => {
    window.history.pushState({}, '', '/signup');
    render(<App />);
    expect(screen.getByRole('heading', { name: /Track every job/i })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: /Create your account/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
  });

  it('renders /terms and /privacy sheets over landing page', () => {
    window.history.pushState({}, '', '/terms');
    const { unmount } = render(<App />);
    expect(screen.getByRole('dialog', { name: /Terms of Service/i })).toBeInTheDocument();
    unmount();

    window.history.pushState({}, '', '/privacy');
    render(<App />);
    expect(screen.getByRole('dialog', { name: /Privacy Policy/i })).toBeInTheDocument();
  });

  it('opens the Ask push-over drawer with expected placeholder', () => {
    render(<App />);
    const askButton = screen.getByRole('button', { name: /Open Ask panel/i });
    fireEvent.click(askButton);
    expect(
      screen.getByPlaceholderText(/Ask about your applications/i)
    ).toBeInTheDocument();
  });

  it('renders redesigned Dashboard empty state and opens New application modal', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <AskProvider>
            <Dashboard applications={[]} />
          </AskProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Application Pipeline/i })).toBeInTheDocument();
    expect(screen.getByText(/No applications found/i)).toBeInTheDocument();
    const addBtn = screen.getByRole('button', { name: /Add first application/i });
    fireEvent.click(addBtn);
    expect(screen.getByRole('dialog', { name: /New application/i })).toBeInTheDocument();
  });

  it('renders Dashboard applications and filters by stage', async () => {
    const sampleApps = [
      { _id: '1', companyName: 'Stripe', roleTitle: 'Senior Frontend Engineer', status: 'interview', salary: '$195k' },
      { _id: '2', companyName: 'Figma', roleTitle: 'Staff Product Designer', status: 'offer', salary: '$220k' },
    ];

    render(
      <MemoryRouter>
        <AuthProvider>
          <AskProvider>
            <Dashboard applications={sampleApps} />
          </AskProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Stripe/i)).toBeInTheDocument();
    expect(screen.getByText(/Figma/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /^Offer$/i }));
    expect(screen.getByText(/Figma/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText(/Stripe/i)).not.toBeInTheDocument();
    });
  });
});
