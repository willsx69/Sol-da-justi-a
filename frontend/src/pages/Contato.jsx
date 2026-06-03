function Contato() {
  return (
    <div className="page">
      <div style={{
        maxWidth: 520,
        margin: '0 auto',
        padding: '60px 24px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📞</div>
        <h1 style={{ fontSize: 24, marginBottom: 12 }}>Entre em Contato</h1>
        <p style={{ color: '#888', marginBottom: 8 }}>(XX) XXXX-XXXX</p>
        <p style={{ color: '#888', marginBottom: 8 }}>contato@pizzasoldajustica.com.br</p>
        <p style={{ color: '#888' }}>Rua Exemplo, 123 - Bairro</p>
      </div>
    </div>
  );
}

export default Contato;
