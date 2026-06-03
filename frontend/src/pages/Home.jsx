import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="page home-page">
      <main className="home-main">
        <div className="home-text">
          <h1>Nossa pizzaria,<br />feita com amor</h1>
          <p>
            Ingredientes selecionados, massas artesanais e o sabor que só um forno
            a lenha pode proporcionar. Cada pizza é preparada com dedicação para
            tornar seu momento ainda mais especial.
          </p>
          <Link to="/menu" className="btn btn-primary">Ver Cardápio</Link>
        </div>
        <div className="home-image">
          <img src="/pizza landpage.png" alt="Pizza Sol da Justiça" />
        </div>
      </main>
    </div>
  );
}

export default Home;
