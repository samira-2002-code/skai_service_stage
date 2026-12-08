
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faGear,
  faTruckFast,
  faCircleCheck,
  faHeadset,
  faMagnifyingGlass,
  faPlus,
  faStore,
  faHeart,
  faUser,
  faBars,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../hooks/useAuth";

import "./Header.css";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("all");
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSearch = (event) => {
    event.preventDefault();
    const cityValue = city === "all" ? "" : city;
    navigate(`/products?q=${encodeURIComponent(search)}&city=${encodeURIComponent(cityValue)}`);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      {/* Top information bar */}
      <div className="top-bar">
        <div className="header-container top-bar-content">
          <span>
            <FontAwesomeIcon icon={faTruckFast} />
            Livraison partout au Maroc
          </span>

          <span>
            <FontAwesomeIcon icon={faCircleCheck} />
            Annonces avec informations détaillées
          </span>

          <span>
            <FontAwesomeIcon icon={faHeadset} />
            Support WhatsApp 7j/7
          </span>
        </div>
      </div>

      {/* Main header */}
      <div className="header-container main-header">
        <Link to="/" className="brand-logo" aria-label="Piesty Auto - Accueil">
          <span className="brand-icon">
            <FontAwesomeIcon icon={faGear} />
          </span>

          <span className="brand-name">
            piesty<span>auto</span>
          </span>
        </Link>

        {/* Search form */}
        <form className="header-search" onSubmit={handleSearch}>
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="search-icon"
          />

          <input
            type="search"
            placeholder="Rechercher une pièce, une référence..."
            aria-label="Rechercher une pièce"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select value={city} onChange={(event) => setCity(event.target.value)} aria-label="Choisir une ville">
            <option value="all">Toutes les villes</option>
            <option value="Casablanca">Casablanca</option>
            <option value="Marrakech">Marrakech</option>
            <option value="Rabat">Rabat</option>
            <option value="Béni Mellal">Béni Mellal</option>
            <option value="Tanger">Tanger</option>
            <option value="Agadir">Agadir</option>
            <option value="Fès">Fès</option>
          </select>

          <button type="submit" className="search-button">
            Rechercher
          </button>
        </form>

        {/* Header actions */}
        <div className="header-actions">
          <Link to={user?.role === "seller" ? "/seller/listings" : "/register?role=professionnel"} className="publish-button">
            <FontAwesomeIcon icon={faPlus} />
            <span>Publier</span>
          </Link>

          <Link to={user?.role === "seller" ? "/seller/shop" : "/register"} className="shop-button">
            <FontAwesomeIcon icon={faStore} />
            <span>Créer boutique</span>
          </Link>

          <Link
            to="/favorites"
            className="header-icon-button"
            aria-label="Favoris"
            title="Favoris"
          >
            <FontAwesomeIcon icon={faHeart} />
          </Link>

          <Link
            to={user?.role === "seller" ? "/seller/dashboard" : user?.role === "admin" ? "/admin/dashboard" : user ? "/" : "/login"}
            className="header-icon-button"
            aria-label="Mon compte"
            title="Mon compte"
          >
            <FontAwesomeIcon icon={faUser} />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="category-navigation"
        >
          <FontAwesomeIcon icon={menuOpen ? faXmark : faBars} />
        </button>
      </div>

      {/* Categories navigation */}
      <nav id="category-navigation" aria-label="Navigation principale" className={`category-navigation ${menuOpen ? "menu-open" : ""}`}>
        <div className="header-container category-list">
          <Link to="/products" onClick={() => setMenuOpen(false)}>
            Toutes les pièces
          </Link>

          <Link to="/products" onClick={() => setMenuOpen(false)}>
            Pièces automobiles
          </Link>

          <Link to="/products" onClick={() => setMenuOpen(false)}>
            Pièces industrielles
          </Link>

          <Link to="/products" onClick={() => setMenuOpen(false)}>
            Pièces agricoles
          </Link>

          <Link to="/products" onClick={() => setMenuOpen(false)}>
            Accessoires
          </Link>

          <Link to="/products" onClick={() => setMenuOpen(false)}>
            Boutiques
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default Header;
