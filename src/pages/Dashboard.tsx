import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bone,
  LayoutGrid,
  List,
  MoreHorizontal,
  RotateCcw,
} from 'lucide-react';
import {
  DrawerRateFood,
  type FormData as FoodFormData,
} from '../components/DrawerRateFood';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { FormField } from '../components/FormField';
import { Toast, type ToastMessage } from '../components/Toast';
import { Tooltip } from '../components/Tooltip';
import { useMediaQuery } from '../utils/useMediaQuery';
import { loadPetProfile, savePetProfile } from '../utils/petProfileStorage';
import { loadFoodLog, saveFoodLog } from '../utils/foodLogStorage';
import { PetProfileEditor } from '../components/PetProfileEditor';
import { SegmentedControl } from '../components/SegmentedControl';
import {
  celebrateFood,
  celebrateProfile,
  type Celebration,
} from '../utils/celebration';
import { formatDate, toDateString } from '../utils/date';
import { formatRating, getRatingBadgeClass } from '../utils/foodRating';
import {
  formatFoodName,
  formatFoodType,
  formatProductName,
  getBrand,
  getPetFood,
} from '../utils/petFoodCatalog';
import type { PetProfile } from '../utils/petProfile';

const CELEBRATION_MS = 4000;

type FoodLogFilter = 'all' | 'loved' | 'neutral' | 'not_fan' | 'still_testing';

type FoodLogView = 'cards' | 'list';

const FOOD_LOG_VIEWS: { value: FoodLogView; label: React.ReactNode }[] = [
  {
    value: 'cards',
    label: (
      <>
        <LayoutGrid size={16} aria-hidden="true" />
        Cards
      </>
    ),
  },
  {
    value: 'list',
    label: (
      <>
        <List size={16} aria-hidden="true" />
        List
      </>
    ),
  },
];

const FOOD_LOG_FILTERS: { value: FoodLogFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'loved', label: 'Loved' },
  { value: 'neutral', label: 'Meh' },
  { value: 'not_fan', label: 'Not a Fan' },
  { value: 'still_testing', label: 'Still Testing' },
];

// Ids never change or leave the food data, so an unknown one is unexpected.
const getFoodName = (foodId: string) => {
  const food = getPetFood(foodId);
  return food ? formatFoodName(food) : 'Unknown food';
};

const dateDaysAgo = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return toDateString(date);
};

const SKIN_COAT_TURKEY =
  'go-solutions-skin-coat-care-turkey-with-grains-dog-dry-kibble';

const createSampleFoodEntries = (): FoodFormData[] => [
  {
    foodId: SKIN_COAT_TURKEY,
    rating: 'loved',
    dateTried: dateDaysAgo(34),
    notes: 'Cleaned the bowl and waited by it for more.',
  },
  {
    foodId: 'hills-science-diet-adult-7-chicken-and-barley-entree-dog-wet-food',
    rating: 'neutral',
    dateTried: '',
    notes: 'Ate about half, then lost interest.',
  },
  {
    foodId: 'stella-and-chewys-beef-liver-treats-dog-treat',
    rating: 'loved',
    dateTried: dateDaysAgo(10),
    notes: 'Sits politely the moment the bag opens.',
  },
  {
    foodId: SKIN_COAT_TURKEY,
    rating: 'not_fan',
    dateTried: dateDaysAgo(6),
    notes: 'Picked around it this week.',
  },
  {
    foodId: 'k9-natural-lamb-feast-dog-raw',
    rating: null,
    dateTried: dateDaysAgo(0),
    notes: 'Trying it as a topper over a few meals.',
  },
];

export const DashboardPage: React.FC = () => {
  const [initialPetProfile] = useState(loadPetProfile);
  const [petProfile, setPetProfile] = useState(initialPetProfile.profile);
  const [petProfileError, setPetProfileError] = useState(
    initialPetProfile.error,
  );
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const toastId = useRef(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerSession, setDrawerSession] = useState(0);
  const [editingFoodIndex, setEditingFoodIndex] = useState<number | null>(null);
  const [pendingFoodDeletion, setPendingFoodDeletion] = useState<{
    index: number;
    foodName: string;
  } | null>(null);
  const [initialFoodLog] = useState(loadFoodLog);
  const [loggedFoods, setLoggedFoods] = useState(initialFoodLog.entries);
  const [foodLogError, setFoodLogError] = useState(initialFoodLog.error);
  const [foodSaveError, setFoodSaveError] = useState('');
  const [isSampleDataLoaded, setIsSampleDataLoaded] = useState(false);
  const [activeFoodFilters, setActiveFoodFilters] = useState<FoodLogFilter[]>([
    'all',
  ]);
  const [foodLogView, setFoodLogView] = useState<FoodLogView>('cards');
  const [foodSearchQuery, setFoodSearchQuery] = useState('');

  const petName = petProfile.name;
  const initialFood =
    editingFoodIndex === null ? undefined : loggedFoods[editingFoodIndex];
  const ratedFoods = loggedFoods.filter((food) => food.rating !== null);
  const lovedCount = ratedFoods.filter(
    (food) => food.rating === 'loved',
  ).length;
  const notFanCount = ratedFoods.filter(
    (food) => food.rating === 'not_fan',
  ).length;
  const formatRatedShare = (count: number) =>
    ratedFoods.length > 0
      ? `${Math.round((count / ratedFoods.length) * 100)}% of rated foods`
      : 'No ratings yet';
  const chronologicalFoods = loggedFoods
    .map((food, index) => ({ food, index }))
    .sort((a, b) => {
      const dateOrder = b.food.dateTried.localeCompare(a.food.dateTried);
      return dateOrder || b.index - a.index;
    });
  const normalizedFoodSearchQuery = foodSearchQuery.trim().toLowerCase();
  const hasActiveFoodLogFilters =
    normalizedFoodSearchQuery.length > 0 || !activeFoodFilters.includes('all');
  const filteredFoods = chronologicalFoods.filter(({ food }) => {
    const matchesFilter =
      activeFoodFilters.includes('all') ||
      activeFoodFilters.some((filter) =>
        filter === 'still_testing'
          ? food.rating === null
          : food.rating === filter,
      );
    const searchableText =
      `${getFoodName(food.foodId)} ${food.notes}`.toLowerCase();
    const matchesSearch = searchableText.includes(normalizedFoodSearchQuery);

    return matchesFilter && matchesSearch;
  });
  const isDesktop = useMediaQuery('(min-width: 992px)');
  const isListView = foodLogView === 'list';
  useEffect(() => {
    if (!celebration) return;

    const timer = setTimeout(() => setCelebration(null), CELEBRATION_MS);
    return () => clearTimeout(timer);
  }, [celebration]);

  const celebrate = (content: Omit<Celebration, 'id'> | null) =>
    setCelebration(
      (current) => content && { ...content, id: (current?.id ?? 0) + 1 },
    );

  const showToast = (message: string) => {
    toastId.current += 1;
    setToast({ id: toastId.current, message });
  };

  const handleDismissToast = useCallback(() => setToast(null), []);

  const handleSavePetProfile = (updatedPetProfile: PetProfile) => {
    const isSamePhoto = updatedPetProfile.photo === petProfile.photo;
    const isSaved = savePetProfile(updatedPetProfile);

    setPetProfile(updatedPetProfile);
    setPetProfileError(
      isSaved ? '' : "Your changes couldn't be saved in this browser",
    );
    if (!isSaved) {
      celebrate(null);
      setToast(null);
      return;
    }

    celebrate(celebrateProfile(petProfile, updatedPetProfile));
    if (isSamePhoto) showToast('Profile saved');
    else showToast(updatedPetProfile.photo ? 'Photo saved' : 'Photo removed');
  };

  const handleFoodFilterToggle = (filter: FoodLogFilter) => {
    if (filter === 'all') {
      setActiveFoodFilters(['all']);
      return;
    }

    setActiveFoodFilters((currentFilters) => {
      const nextFilters = currentFilters.includes(filter)
        ? currentFilters.filter((currentFilter) => currentFilter !== filter)
        : [
            ...currentFilters.filter(
              (currentFilter) => currentFilter !== 'all',
            ),
            filter,
          ];

      return nextFilters.length === 0 ||
        nextFilters.length === FOOD_LOG_FILTERS.length - 1
        ? ['all']
        : nextFilters;
    });
  };

  const handleClearFoodLogFilters = () => {
    setFoodSearchQuery('');
    setActiveFoodFilters(['all']);
    document.getElementById('food-log-search')?.focus();
  };

  const persistFoods = (foods: FoodFormData[]) =>
    isSampleDataLoaded || saveFoodLog(foods);

  const handleSaveFood = (food: FoodFormData) => {
    const savedIndex = editingFoodIndex ?? loggedFoods.length;
    const isNewRating = loggedFoods[savedIndex]?.rating !== food.rating;
    const updatedFoods =
      editingFoodIndex === null
        ? [...loggedFoods, food]
        : loggedFoods.map((currentFood, index) =>
            index === editingFoodIndex ? food : currentFood,
          );

    if (!persistFoods(updatedFoods)) {
      setFoodSaveError("This food couldn't be saved in this browser");
      return;
    }

    celebrate(celebrateFood(food.rating, isNewRating));
    showToast('Food saved');
    setLoggedFoods(updatedFoods);
    setFoodLogError('');
    setActiveFoodFilters(['all']);
    setEditingFoodIndex(null);
    setIsDrawerOpen(false);
  };

  const handleOpenNewFood = () => {
    setFoodSaveError('');
    setEditingFoodIndex(null);
    setDrawerSession((currentSession) => currentSession + 1);
    setIsDrawerOpen(true);
  };

  const handleEditFood = (index: number) => {
    setFoodSaveError('');
    setEditingFoodIndex(index);
    setDrawerSession((currentSession) => currentSession + 1);
    setIsDrawerOpen(true);
  };

  const handleConfirmFoodDeletion = () => {
    if (!pendingFoodDeletion) return;

    const updatedFoods = loggedFoods.filter(
      (_, index) => index !== pendingFoodDeletion.index,
    );
    if (!persistFoods(updatedFoods)) {
      setFoodLogError("This food couldn't be deleted in this browser");
      return;
    }

    setCelebration(null);
    showToast('Food deleted');
    setLoggedFoods(updatedFoods);
    setFoodLogError('');

    if (loggedFoods.length === 1) {
      setFoodSearchQuery('');
      setActiveFoodFilters(['all']);
      setIsSampleDataLoaded(false);
    }
  };

  const handleLoadSampleData = () => {
    setLoggedFoods(createSampleFoodEntries());
    setActiveFoodFilters(['all']);
    setIsSampleDataLoaded(true);
  };

  const heroColumn = (
    <div key="hero" className="col-12 col-lg-7">
      <header className="dashboard-hero">
        <Bone className="dashboard-hero-icon" aria-hidden="true" />
        <h1 className="dashboard-hero-title">What's on {petName}'s menu?</h1>
        <p className="dashboard-hero-text">
          Log each new food and how {petName} took to it.
        </p>
        <Button className="btn-light" onClick={handleOpenNewFood}>
          Rate a New Food
        </Button>
      </header>
    </div>
  );

  const profileColumn = (
    <div key="profile" className="col-12 col-lg-5">
      <section className="card h-100" aria-label="Pet Profile">
        <div className="card-body">
          <PetProfileEditor
            error={petProfileError}
            profile={petProfile}
            reaction={celebration?.target === 'pet' ? celebration : null}
            onError={setPetProfileError}
            onSave={handleSavePetProfile}>
            <h3 className="visually-hidden">At a Glance</h3>
            <dl className="dashboard-stats">
              <div>
                <dt>Foods Logged</dt>
                <dd className="dashboard-stat-value">{loggedFoods.length}</dd>
              </div>
              <div>
                <dt>Loved</dt>
                <dd className="dashboard-stat-value">{lovedCount}</dd>
                <dd title={formatRatedShare(lovedCount)}>
                  {formatRatedShare(lovedCount)}
                </dd>
              </div>
              <div>
                <dt>Not a Fan</dt>
                <dd className="dashboard-stat-value">{notFanCount}</dd>
                <dd title={formatRatedShare(notFanCount)}>
                  {formatRatedShare(notFanCount)}
                </dd>
              </div>
            </dl>
          </PetProfileEditor>
        </div>
      </section>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="row g-3 g-lg-4 mb-4 mb-lg-5">
        {/* Reading and Tab order match what's on screen at every width. */}
        {isDesktop ? [profileColumn, heroColumn] : [heroColumn, profileColumn]}
      </div>

      <section aria-labelledby="food-log-title">
        <div className="food-log-toolbar">
          <div className="food-log-heading">
            <h2 id="food-log-title" className="dashboard-title">
              {petName}'s Taste Tests
            </h2>
            {loggedFoods.length > 0 && (
              <SegmentedControl
                label="Food Log View"
                size="sm"
                options={FOOD_LOG_VIEWS}
                value={foodLogView}
                onChange={setFoodLogView}
              />
            )}
          </div>
          {loggedFoods.length > 0 && (
            <div className="row g-2 align-items-lg-center">
              <div className="col-12 col-lg">
                <FormField
                  id="food-log-search"
                  label="Search Food Log"
                  hideLabel
                  type="search"
                  placeholder="Food name, brand, or notes"
                  value={foodSearchQuery}
                  onChange={(event) => setFoodSearchQuery(event.target.value)}
                />
              </div>
              <div className="col-12 col-lg-auto d-flex align-items-start gap-2">
                <div
                  className="d-flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter food log by rating">
                  {FOOD_LOG_FILTERS.map((filter) => (
                    <Button
                      key={filter.value}
                      size="sm"
                      className={
                        activeFoodFilters.includes(filter.value)
                          ? 'btn-primary'
                          : 'btn-light'
                      }
                      aria-pressed={activeFoodFilters.includes(filter.value)}
                      onClick={() => handleFoodFilterToggle(filter.value)}>
                      {filter.label}
                    </Button>
                  ))}
                </div>
                {hasActiveFoodLogFilters && (
                  <Tooltip className="ms-auto" title="Reset">
                    <Button
                      size="sm"
                      className="btn-link"
                      aria-label="Reset Search and Filters"
                      onClick={handleClearFoodLogFilters}>
                      <RotateCcw size={16} aria-hidden="true" />
                    </Button>
                  </Tooltip>
                )}
              </div>
            </div>
          )}
        </div>
        {foodLogError && (
          <p className="small text-danger" role="alert">
            {foodLogError}
          </p>
        )}
        {import.meta.env.DEV && isSampleDataLoaded && (
          <p className="small text-body-secondary" role="status">
            Development sample entries are temporary and clear when you refresh.
          </p>
        )}
        {loggedFoods.length === 0 ? (
          <div className="food-log-empty">
            <h3 className="h5 mb-2">It's lonely here!</h3>
            <p className="mb-3 text-body-secondary">
              <Button className="btn-link p-0" onClick={handleOpenNewFood}>
                Rate a New Food
              </Button>{' '}
              to log and rate {petName}'s meals and treats.
            </p>
            {import.meta.env.DEV && (
              <Button className="btn-light" onClick={handleLoadSampleData}>
                Load Sample Data
              </Button>
            )}
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="food-log-empty">
            <p className="mb-3 text-body-secondary" role="status">
              No foods match your filters.
            </p>
            <Button className="btn-light" onClick={handleClearFoodLogFilters}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <ul
            className={isListView ? 'food-log-timeline' : 'food-log-grid'}
            aria-label="Food log entries">
            {filteredFoods.map(({ food, index }) => {
              const petFood = getPetFood(food.foodId);
              const foodName = getFoodName(food.foodId);
              const ratingBadge = (
                <span className={`badge ${getRatingBadgeClass(food.rating)}`}>
                  {formatRating(food.rating)}
                </span>
              );
              const entryDate = (
                <time
                  className="food-entry-date"
                  dateTime={food.dateTried || undefined}>
                  {food.dateTried ? formatDate(food.dateTried) : 'Date not set'}
                </time>
              );
              const entryTitle = (
                <h3 className="food-entry-title">
                  {petFood ? (
                    <>
                      <span className="food-entry-brand">
                        {getBrand(petFood).name}
                      </span>{' '}
                      {formatProductName(petFood)}
                    </>
                  ) : (
                    foodName
                  )}
                </h3>
              );

              return (
                <li key={index} data-rating={food.rating ?? 'still_testing'}>
                  {isListView && entryDate}
                  <article className="card">
                    <div className="card-body food-entry">
                      <div className="food-entry-header">
                        {isListView && entryTitle}
                        {ratingBadge}
                        {!isListView && entryDate}
                        <div className="dropdown ms-auto">
                          <Button
                            type="button"
                            className="btn-light btn-icon rounded-circle"
                            aria-label={`Actions for ${foodName}`}
                            data-bs-toggle="dropdown"
                            aria-expanded="false">
                            <MoreHorizontal size={18} aria-hidden="true" />
                          </Button>
                          <ul className="dropdown-menu dropdown-menu-end">
                            <li>
                              <button
                                type="button"
                                className="dropdown-item"
                                onClick={() => handleEditFood(index)}>
                                Edit
                              </button>
                            </li>
                            <li>
                              <button
                                type="button"
                                className="dropdown-item text-danger"
                                data-bs-toggle="modal"
                                data-bs-target="#delete-food-modal"
                                onClick={() =>
                                  setPendingFoodDeletion({
                                    index,
                                    foodName,
                                  })
                                }>
                                Delete
                              </button>
                            </li>
                          </ul>
                        </div>
                      </div>
                      {!isListView && entryTitle}
                      <p className="food-entry-meta">
                        {petFood ? formatFoodType(petFood) : 'Type not set'}
                      </p>
                      {food.notes.trim() ? (
                        <p className="mb-0 text-break">{food.notes}</p>
                      ) : null}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <DrawerRateFood
        key={drawerSession}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        petName={petName}
        petSpecies={petProfile.species}
        loggedFoods={loggedFoods}
        initialFood={initialFood}
        error={foodSaveError}
        onSave={handleSaveFood}
      />
      <div
        className="modal fade"
        id="delete-food-modal"
        tabIndex={-1}
        aria-labelledby="delete-food-modal-title"
        aria-describedby="delete-food-modal-description"
        aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="delete-food-modal-title">
                Are you sure?
              </h2>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <p className="mb-0" id="delete-food-modal-description">
                Once you delete{' '}
                <strong>{pendingFoodDeletion?.foodName || 'this food'}</strong>,{' '}
                you can't undo it.
              </p>
            </div>
            <div className="modal-footer">
              <Button
                type="button"
                className="btn-light"
                data-bs-dismiss="modal">
                Cancel
              </Button>
              <Button
                type="button"
                className="btn-danger"
                data-bs-dismiss="modal"
                disabled={!pendingFoodDeletion}
                onClick={handleConfirmFoodDeletion}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>
      {celebration?.target === 'confetti' && <Confetti key={celebration.id} />}
      <Toast toast={toast} onDismiss={handleDismissToast} />
    </div>
  );
};
