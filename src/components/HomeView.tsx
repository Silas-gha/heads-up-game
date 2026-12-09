import { Clock, Grid, Layers, Menu, Plus, Search, Shuffle, Play } from 'lucide-react';
import { DECK_CATEGORIES, type Deck, type GameSettings } from '../types/game';
import { formatSeconds } from '../hooks/useGameRound';

interface HomeViewProps {
  allDecks: Deck[];
  customDecks: Deck[];
  recentDecks: Deck[];
  settings: GameSettings;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  layoutMode: 'sections' | 'grid';
  onToggleLayout: () => void;
  onOpenDeck: (deck: Deck) => void;
  onSurpriseMe: () => void;
  onOpenCustomCreator: () => void;
  onOpenMenu: () => void;
  onOpenTimerSettings: () => void;
}

function DeckCard({ deck, onClick }: { deck: Deck; onClick: () => void }) {
  return (
    <button
      type="button"
      className="deck-card"
      style={{ background: `linear-gradient(135deg, ${deck.gradient[0]}, ${deck.gradient[1]})` }}
      onClick={onClick}
    >
      <div className="deck-card-top">
        <span className="deck-emoji" aria-hidden="true">
          {deck.emoji}
        </span>
        {deck.badge && <span className="deck-badge">{deck.badge}</span>}
      </div>
      <div>
        <h3>{deck.title}</h3>
        <small>{deck.words.length} cards</small>
      </div>
    </button>
  );
}

export function HomeView({
  allDecks,
  customDecks,
  recentDecks,
  settings,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  layoutMode,
  onToggleLayout,
  onOpenDeck,
  onSurpriseMe,
  onOpenCustomCreator,
  onOpenMenu,
  onOpenTimerSettings,
}: HomeViewProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilter = (deck: Deck) => {
    const matchesCat = selectedCategory === 'All' || deck.category === selectedCategory;
    const matchesSearch =
      !normalizedQuery ||
      deck.title.toLowerCase().includes(normalizedQuery) ||
      deck.subtitle.toLowerCase().includes(normalizedQuery) ||
      deck.category.toLowerCase().includes(normalizedQuery);
    return matchesCat && matchesSearch;
  };

  const filteredDecks = allDecks.filter(matchesFilter);
  const lastPlayed = recentDecks[0];

  const featuredDecks = filteredDecks.filter((d) => !d.isCustom && (d.badge === 'POPULAR' || d.badge === 'FREE'));
  const themedMoreDecks = filteredDecks.filter((d) => !d.isCustom && d.badge !== 'POPULAR' && d.badge !== 'FREE');

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-title">
          <div className="brand-logo" aria-hidden="true">
            🎭
          </div>
          <div>
            <h1>Heads Up!</h1>
            <p>Family &amp; Party Game • Local Edition</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" className="icon-btn" onClick={onOpenTimerSettings} aria-label="Round timer">
            <Clock size={16} />
            <span>{settings.timerMode === 'untimed' ? 'Untimed' : formatSeconds(settings.roundDuration)}</span>
          </button>
          <button type="button" className="icon-btn" onClick={onOpenMenu} aria-label="Menu">
            <Menu size={18} />
            <span>Menu</span>
          </button>
        </div>
      </header>

      <section className="quick-actions" aria-label="Quick Play">
        <button type="button" className="quick-card" onClick={onSurpriseMe}>
          <div>
            <strong>Surprise me</strong>
            <span>Play a random deck</span>
          </div>
          <Shuffle size={22} />
        </button>

        {lastPlayed ? (
          <button type="button" className="quick-card secondary" onClick={() => onOpenDeck(lastPlayed)}>
            <div>
              <strong>Play again: {lastPlayed.title}</strong>
              <span>Pick up where you left off</span>
            </div>
            <Play size={22} />
          </button>
        ) : (
          <button type="button" className="quick-card secondary" onClick={onOpenCustomCreator}>
            <div>
              <strong>Custom Deck</strong>
              <span>Create your own set of cards</span>
            </div>
            <Plus size={22} />
          </button>
        )}
      </section>

      <div className="search-row">
        <label className="search-box">
          <Search size={16} color="#b6b1d6" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search over 27+ decks (Brands, Soccer, Anime, Countries...)"
            aria-label="Search decks"
          />
        </label>
        <button type="button" className="icon-btn" onClick={onToggleLayout}>
          {layoutMode === 'sections' ? <Grid size={16} /> : <Layers size={16} />}
          <span>{layoutMode === 'sections' ? 'Show all decks in a grid' : 'Show decks by theme'}</span>
        </button>
      </div>

      <nav className="tags-strip" aria-label="Category filters">
        {['All', ...DECK_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`tag-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      {layoutMode === 'grid' || selectedCategory !== 'All' || normalizedQuery ? (
        <section>
          <div className="section-header">
            <div>
              <h2>{selectedCategory === 'All' ? 'All Decks' : selectedCategory}</h2>
              <p>{filteredDecks.length} deck{filteredDecks.length === 1 ? '' : 's'} available</p>
            </div>
            <button type="button" className="icon-btn" onClick={onOpenCustomCreator}>
              <Plus size={16} />
              <span>Custom Deck</span>
            </button>
          </div>
          {filteredDecks.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No decks match your filter.</p>
          ) : (
            <div className="deck-grid">
              {filteredDecks.map((deck) => (
                <DeckCard key={deck.id} deck={deck} onClick={() => onOpenDeck(deck)} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {recentDecks.length > 0 && (
            <section>
              <div className="section-header">
                <div>
                  <h2>Recently Played</h2>
                  <p>Pick up where you left off with the decks your group played last.</p>
                </div>
              </div>
              <div className="deck-grid">
                {recentDecks.slice(0, 4).map((deck) => (
                  <DeckCard key={`recent-${deck.id}`} deck={deck} onClick={() => onOpenDeck(deck)} />
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="section-header">
              <div>
                <h2>My Decks</h2>
                <p>Create your own set of cards. Feel free to add whatever you want.</p>
              </div>
              <button type="button" className="icon-btn" onClick={onOpenCustomCreator}>
                <Plus size={16} />
                <span>New Deck</span>
              </button>
            </div>
            {customDecks.length === 0 ? (
              <button type="button" className="quick-card secondary" style={{ width: '100%' }} onClick={onOpenCustomCreator}>
                <div>
                  <strong>Create your first Custom Deck</strong>
                  <span>Add custom words for class, friends, or inside jokes</span>
                </div>
                <Plus size={20} />
              </button>
            ) : (
              <div className="deck-grid">
                {customDecks.map((deck) => (
                  <DeckCard key={deck.id} deck={deck} onClick={() => onOpenDeck(deck)} />
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="section-header">
              <div>
                <h2>Popular &amp; Free Decks</h2>
                <p>Yours to play anytime, no unlock needed. A great place to start.</p>
              </div>
            </div>
            <div className="deck-grid">
              {featuredDecks.map((deck) => (
                <DeckCard key={deck.id} deck={deck} onClick={() => onOpenDeck(deck)} />
              ))}
            </div>
          </section>

          <section>
            <div className="section-header">
              <div>
                <h2>More Decks</h2>
                <p>Brands, Soccer, Anime, Countries, Nostalgia, Mythology &amp; more</p>
              </div>
            </div>
            <div className="deck-grid">
              {themedMoreDecks.map((deck) => (
                <DeckCard key={deck.id} deck={deck} onClick={() => onOpenDeck(deck)} />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
