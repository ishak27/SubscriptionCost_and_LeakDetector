
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import {
  Moon,
  Sun,
  Settings2,
  Globe2
} from 'lucide-react';

const supportedCurrencies = ['INR', 'USD', 'EUR', 'GBP'];

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();

  const [message, setMessage] = useState('');

  const handleThemeChange = () => {
    toggleTheme();
    setMessage('Appearance preference updated.');
  };

  const handleCurrencyChange = (event) => {
    const value = event.target.value;

    if (!supportedCurrencies.includes(value)) {
      return;
    }

    setCurrency(value);
    setMessage('Display currency preference updated.');
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            PERSONALIZE YOUR WORKSPACE
          </span>

          <h1>Settings</h1>

          <p>
            Adjust the appearance and display preferences
            of your Cove workspace.
          </p>
        </div>
      </div>

      {message && (
        <div className="alert alert-success" role="status">
          {message}
        </div>
      )}

      <section className="panel settings-panel">
        <div className="settings-row">
          <span className="settings-icon">
            <Settings2 />
          </span>

          <div>
            <b>Appearance</b>
            <p>Choose a light or dark interface.</p>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleThemeChange}
            aria-label={`Switch to ${
              theme === 'light' ? 'dark' : 'light'
            } mode`}
          >
            {theme === 'light' ? (
              <Moon size={16} />
            ) : (
              <Sun size={16} />
            )}

            Switch to {theme === 'light' ? 'dark' : 'light'} mode
          </button>
        </div>

        <div className="settings-row">
          <span className="settings-icon">
            <Globe2 />
          </span>

          <div>
            <b>Display currency</b>

            <p>
              Choose how amounts are displayed across Cove.
              Conversion uses the project's configured indicative rates.
            </p>
          </div>

          <select
            className="currency-select"
            value={supportedCurrencies.includes(currency) ? currency : 'INR'}
            onChange={handleCurrencyChange}
            aria-label="Display currency"
          >
            <option value="INR">INR — ₹</option>
            <option value="USD">USD — $</option>
            <option value="EUR">EUR — €</option>
            <option value="GBP">GBP — £</option>
          </select>
        </div>

        <div className="settings-note">
          Cove does not connect to bank accounts, store payment
          credentials or process payments. Transaction monitoring
          uses records you choose to import.
        </div>
      </section>
    </>
  );
}
