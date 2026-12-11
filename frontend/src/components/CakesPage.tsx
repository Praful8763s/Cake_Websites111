import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CAKE_CATEGORIES, CAKES } from '../data/cakes';
import { Cake, CakeCategory, DietaryTag } from '../types';
import { formatMoney } from '../utils/storage';
import { ClockIcon, SearchIcon, StarIcon } from './Icons';
import { Cake3DTiltCard } from './SkiperMotionUI';

interface CakesPageProps {
  onSelectCake: (cake: Cake) => void;
  onQuickAdd: (cake: Cake) => void;
}

const DIETARY_FILTERS: DietaryTag[] = ['Eggless Available', 'Vegan', 'Nut-Free', 'Gluten-Free'];

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const CakesPage: React.FC<CakesPageProps> = ({ onSelectCake, onQuickAdd }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CakeCategory>('All');
  const [dietary, setDietary] = useState<DietaryTag | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortKey>('featured');

  const filteredCakes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = CAKES.filter((cake) => {
      if (category !== 'All' && cake.category !== category) return false;
      if (dietary !== 'All' && !cake.dietary.includes(dietary)) return false;
      if (q) {
        const hay = `${cake.name} ${cake.subtitle} ${cake.description} ${cake.flavorNotes.join(' ')} ${cake.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.basePrice - b.basePrice);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.basePrice - a.basePrice);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    return sorted;
  }, [search, category, dietary, sortBy]);

  return (
    <section className="section-block container">
      <div className="section-header-row">
        <div>
          <span className="eyebrow">Atelier Menu · {CAKES.length} Varieties Available</span>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            Variety of Handcrafted Cakes
          </h1>
          <p className="section-desc">
            Hover any cake for interactive 3D photo depth. Filter by style, dietary preference, or
            flavor, then customize weight tiers, eggless sponge, and piped messages.
          </p>
        </div>
        <span className="badge badge-neutral mono">
          Showing {filteredCakes.length} of {CAKES.length} cakes
        </span>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="catalog-toolbar">
        <div className="toolbar-top">
          <div className="search-box">
            <SearchIcon size={16} />
            <input
              type="search"
              className="input-field"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chocolate, pistachio, mango, cheesecake, vegan..."
              aria-label="Search cake varieties"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label htmlFor="cake-sort" className="field-label" style={{ whiteSpace: 'nowrap' }}>
              Sort by
            </label>
            <select
              id="cake-sort"
              className="select-field"
              style={{ width: 'auto', minWidth: 185 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
            >
              <option value="featured">Featured Creations</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="filter-pills" role="tablist" aria-label="Cake categories">
          {CAKE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`filter-pill ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dietary Filter Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <span className="field-label" style={{ marginRight: 4 }}>
            Dietary:
          </span>
          <button
            type="button"
            className={`diet-chip ${dietary === 'All' ? 'is-active' : ''}`}
            onClick={() => setDietary('All')}
          >
            All Options
          </button>
          {DIETARY_FILTERS.map((tag) => (
            <button
              key={tag}
              type="button"
              className={`diet-chip ${dietary === tag ? 'is-active' : ''}`}
              onClick={() => setDietary(dietary === tag ? 'All' : tag)}
            >
              {tag}
            </button>
          ))}
          {(category !== 'All' || dietary !== 'All' || search.trim() !== '') && (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              style={{ marginLeft: 'auto' }}
              onClick={() => {
                setCategory('All');
                setDietary('All');
                setSearch('');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Grid with Framer Motion Layout + 3D Tilt Photo Cards */}
      {filteredCakes.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', paddingBlock: 56 }}>
          <h2 className="serif" style={{ fontSize: 24 }}>
            No cakes match those filters
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
            Try clearing your search or selecting a different dietary filter.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 18 }}
            onClick={() => {
              setCategory('All');
              setDietary('All');
              setSearch('');
            }}
          >
            Show All Varieties
          </button>
        </div>
      ) : (
        <motion.div layout className="cakes-grid">
          {filteredCakes.map((cake) => (
            <Cake3DTiltCard key={cake.id}>
              <div className="cake-card-media" onClick={() => onSelectCake(cake)}>
                <img src={cake.image} alt={cake.name} loading="lazy" />
                <div className="cake-card-badges">
                  {cake.badge ? <span className="cake-pill-dark">{cake.badge}</span> : <span />}
                  <span className="cake-rating-pill">
                    <StarIcon size={12} /> {cake.rating} ({cake.reviewCount})
                  </span>
                </div>
              </div>

              <div className="cake-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="cake-card-category">{cake.category}</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      color: 'var(--text-muted)',
                    }}
                  >
                    <ClockIcon size={13} /> {cake.prepTime}
                  </span>
                </div>

                <h2 className="cake-card-title" onClick={() => onSelectCake(cake)}>
                  {cake.name}
                </h2>
                <p className="cake-card-desc">{cake.description}</p>

                <div className="cake-dietary-row">
                  {cake.dietary.map((tag) => (
                    <span key={tag} className="badge badge-neutral">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="cake-card-footer">
                  <div className="cake-price-block">
                    <span className="cake-price-label">0.5 kg starts at</span>
                    <span className="cake-price">{formatMoney(cake.basePrice)}</span>
                  </div>
                  <div className="cake-card-actions">
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => onQuickAdd(cake)}
                    >
                      Quick Add
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectCake(cake)}
                    >
                      Customize
                    </button>
                  </div>
                </div>
              </div>
            </Cake3DTiltCard>
          ))}
        </motion.div>
      )}
    </section>
  );
};
