import { useState } from 'react';
import { createPayment } from '../services/payment';

const SIZES = [
  { id: 'medium', label: 'Médio', price: 37, slices: '~8 fatias' },
  { id: 'large', label: 'Grande', price: 50, slices: '~12 fatias' },
];

const FLAVORS = ['Mussarela', 'Calabresa'];

function PizzaOrder() {
  const [selectedSize, setSelectedSize] = useState('medium');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const price = SIZES.find((s) => s.id === selectedSize)?.price || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!selectedFlavor) {
      setError('Selecione um sabor');
      setLoading(false);
      return;
    }

    try {
      const data = await createPayment({
        size: selectedSize,
        flavor: selectedFlavor,
        customerName,
        customerEmail,
      });

      if (data.initPoint) {
        window.location.href = data.initPoint;
      } else {
        throw new Error('Link de pagamento não recebido');
      }
    } catch (err) {
      setError(err.message || 'Erro de conexão com o servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="order-page">
      <div className="hero">
        <div className="hero-icon"></div>
        <h1></h1>
      </div>

      <form className="order-form" onSubmit={handleSubmit}>
        {/* Tamanho */}
        <div className="form-section">
          <h2>1. Escolha o Tamanho</h2>
          <div className="size-options">
            {SIZES.map((size) => (
              <button
                key={size.id}
                type="button"
                className={`size-card ${selectedSize === size.id ? 'active' : ''}`}
                onClick={() => setSelectedSize(size.id)}
              >
                <span className="size-label">{size.label}</span>
                <span className="size-price">R$ {size.price}</span>
                <span className="size-slices">{size.slices}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sabor */}
        <div className="form-section">
          <h2>2. Escolha o Sabor</h2>
          <div className="flavor-options">
            {FLAVORS.map((flavor) => (
              <button
                key={flavor}
                type="button"
                className={`flavor-card ${selectedFlavor === flavor ? 'active' : ''}`}
                onClick={() => setSelectedFlavor(flavor)}
              >
                <span className="flavor-icon">
                  {flavor === 'Mussarela' ? '🧀' : '🌭'}
                </span>
                <span className="flavor-name">{flavor}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dados do cliente */}
        <div className="form-section">
          <h2>3. Seus Dados</h2>
          <div className="input-group">
            <label htmlFor="name">Nome</label>
            <input
              id="name"
              type="text"
              placeholder="Seu nome"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="seu@email.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Resumo e pagamento */}
        <div className="form-section summary">
          <div className="summary-line">
            <span>Pizza Sol da Justiça</span>
            <span>
              {selectedSize === 'medium' ? 'Médio' : 'Grande'} • {selectedFlavor || '—'}
            </span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span className="total-price">R$ {price.toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button
          type="submit"
          className="btn btn-pay"
          disabled={loading || !customerName || !customerEmail}
        >
          {loading ? 'Processando...' : '💳 Pagar e Pedir'}
        </button>

        <p className="form-footer">
          Pagamento 100% seguro via Mercado Pago • PIX ou Cartão
        </p>
      </form>
    </div>
  );
}

export default PizzaOrder;
