import { render } from '@testing-library/react';
import App from '../../../src/features/dashboard/App';

export function renderDashboard() {
  return render(<App />);
}
