import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Promocoes from './pages/Promocoes';
import Contato from './pages/Contato';
import './App.css';

function ResultPage() {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('status');
  const navigate = useNavigate();

  if (status === 'success') {
    return (
      <div className="result-page">
        <div className="result-icon success">✓</div>
        <h1>Pagamento Confirmado!</h1>
        <p>Seu pedido foi realizado com sucesso.</p>
        <p>Em breve você receberá um email de confirmação.</p>
        <button className="btn" onClick={() => navigate('/')}>
          Fazer Novo Pedido
        </button>
      </div>
    );
  }

  if (status === 'failure') {
    return (
      <div className="result-page">
        <div className="result-icon failure">✕</div>
        <h1>Pagamento Não Confirmado</h1>
        <p>Infelizmente o pagamento não foi processado.</p>
        <button className="btn" onClick={() => navigate('/')}>
          Tentar Novamente
        </button>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="result-page">
        <div className="result-icon pending">⏳</div>
        <h1>Pagamento Pendente</h1>
        <p>Seu pagamento está sendo processado.</p>
        <p>Você receberá a confirmação em instantes.</p>
        <button className="btn" onClick={() => navigate('/')}>
          Voltar ao Início
        </button>
      </div>
    );
  }

  return null;
}

function AppLayout() {
  const location = useLocation();
  const isResultPage = location.search.includes('status=');

  if (isResultPage) {
    return <ResultPage />;
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/promocoes" element={<Promocoes />} />
        <Route path="/contato" element={<Contato />} />
      </Routes>
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <AppLayout />
      </div>
    </BrowserRouter>
  );
}

export default App;
