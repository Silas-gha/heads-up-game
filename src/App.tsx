import { useMemo, useState } from 'react';
import { BUILTIN_DECKS } from './data/decks';
import type { Deck, GameSettings, RoundWordEntry } from './types/game';
import {
  loadCustomDecks,
  loadRecentDeckIds,
  loadSettings,
  pushRecentDeckId,
  saveCustomDecks,
  saveSettings,
} from './utils/storage';
import { playSound } from './utils/sound';
import { HomeView } from './components/HomeView';
import { DeckPreviewModal } from './components/DeckPreviewModal';
import { CustomDeckModal } from './components/CustomDeckModal';
import { GamePlayView } from './components/GamePlayView';
import { ResultsView } from './components/ResultsView';
import { MenuModal, type MenuTab } from './components/MenuModals';

export function App() {
  const [customDecks, setCustomDecks] = useState<Deck[]>(() => loadCustomDecks());
  const [recentIds, setRecentIds] = useState<string[]>(() => loadRecentDeckIds());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [previewDeck, setPreviewDeck] = useState<Deck | null>(null);
  const [editingCustomDeck, setEditingCustomDeck] = useState<Deck | null | undefined>(undefined);
  const [menuTab, setMenuTab] = useState<MenuTab | null>(null);

  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [roundResult, setRoundResult] = useState<RoundWordEntry[] | null>(null);
  const [roundRunKey, setRoundRunKey] = useState(0);

  const allDecks = useMemo(() => [...customDecks, ...BUILTIN_DECKS], [customDecks]);

  const recentDecks = useMemo(
    () => recentIds.map((id) => allDecks.find((d) => d.id === id)).filter((d): d is Deck => Boolean(d)),
    [allDecks, recentIds]
  );

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleStartDeck = (deck: Deck) => {
    playSound('click', settings.soundEnabled);
    setRecentIds(pushRecentDeckId(deck.id));
    setPreviewDeck(null);
    setRoundResult(null);
    setActiveDeck(deck);
    setRoundRunKey((k) => k + 1);
  };

  const handleSurpriseMe = () => {
    const playable = allDecks.filter((d) => d.words.length > 0);
    const chosen = playable[Math.floor(Math.random() * playable.length)];
    if (chosen) {
      playSound('click', settings.soundEnabled);
      setPreviewDeck(chosen);
    }
  };

  const handleSaveCustomDeck = (deck: Deck) => {
    const exists = customDecks.some((d) => d.id === deck.id);
    const next = exists ? customDecks.map((d) => (d.id === deck.id ? deck : d)) : [deck, ...customDecks];
    setCustomDecks(next);
    saveCustomDecks(next);
    setEditingCustomDeck(undefined);
    setPreviewDeck(deck);
  };

  const handleDeleteCustomDeck = (deckId: string) => {
    const next = customDecks.filter((d) => d.id !== deckId);
    setCustomDecks(next);
    saveCustomDecks(next);
    setPreviewDeck(null);
  };

  if (activeDeck && roundResult !== null) {
    return (
      <ResultsView
        deck={activeDeck}
        history={roundResult}
        onPlayAgain={() => handleStartDeck(activeDeck)}
        onGoHome={() => {
          setActiveDeck(null);
          setRoundResult(null);
        }}
      />
    );
  }

  if (activeDeck) {
    return (
      <GamePlayView
        key={`${activeDeck.id}-${roundRunKey}`}
        deck={activeDeck}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onExit={() => setActiveDeck(null)}
        onComplete={(history) => setRoundResult(history)}
      />
    );
  }

  return (
    <>
      <HomeView
        allDecks={allDecks}
        customDecks={customDecks}
        recentDecks={recentDecks}
        settings={settings}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        layoutMode={settings.layoutMode}
        onToggleLayout={() =>
          handleUpdateSettings({
            ...settings,
            layoutMode: settings.layoutMode === 'sections' ? 'grid' : 'sections',
          })
        }
        onOpenDeck={(d) => {
          playSound('click', settings.soundEnabled);
          setPreviewDeck(d);
        }}
        onSurpriseMe={handleSurpriseMe}
        onOpenCustomCreator={() => setEditingCustomDeck(null)}
        onOpenMenu={() => setMenuTab('menu')}
        onOpenTimerSettings={() => setMenuTab('settings')}
      />

      {previewDeck && (
        <DeckPreviewModal
          deck={previewDeck}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setPreviewDeck(null)}
          onPlay={handleStartDeck}
          onEditCustom={(d) => {
            setPreviewDeck(null);
            setEditingCustomDeck(d);
          }}
          onDeleteCustom={handleDeleteCustomDeck}
        />
      )}

      {editingCustomDeck !== undefined && (
        <CustomDeckModal
          initialDeck={editingCustomDeck}
          onSave={handleSaveCustomDeck}
          onClose={() => setEditingCustomDeck(undefined)}
        />
      )}

      {menuTab !== null && (
        <MenuModal
          initialTab={menuTab}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setMenuTab(null)}
        />
      )}
    </>
  );
}

export default App;
