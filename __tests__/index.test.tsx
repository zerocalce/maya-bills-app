import { render, screen } from '@testing-library/react';
import Home from '@/pages/index';

describe('Home', () => {
  it('renders the starter text', () => {
    render(<Home />);
    expect(screen.getByText(/To get started/i)).toBeInTheDocument();
  });
});
