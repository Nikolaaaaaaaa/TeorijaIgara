import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// Ulazna tačka frontenda: React crta komponentu App u element "root" iz index.html.
// ZAŠTO bez React.StrictMode: on u razvoju namerno pokreće svaki useEffect dva puta,
// pa bi se zahtev za potez AI-ja slao dvaput. To bi zbunilo pri objašnjavanju,
// a gotov sajt ionako ne bi promenio.
createRoot(document.getElementById('root')).render(<App />);
