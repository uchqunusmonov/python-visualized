import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles/shell.css';
import './styles/rail.css';
import './styles/misc.css';
import './styles/responsive.css';
import App from './App.jsx';

createRoot(document.getElementById('app')).render(<App />);
