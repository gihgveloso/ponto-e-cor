import { createRoot } from 'react-dom/client';
import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/space-mono/400.css';
import './tema.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<App />);
