import React, { useState } from 'react';
import {
  Bone,
  FilterX,
  LayoutGrid,
  List,
  MoreHorizontal,
  Pencil,
} from 'lucide-react';
import {
  DrawerRateFood,
  type FormData as FoodFormData,
} from '../components/DrawerRateFood';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { PetPhotoButton } from '../components/PetPhotoButton';
import { Tooltip } from '../components/Tooltip';
import { loadPetProfile, savePetProfile } from '../utils/petProfileStorage';
import {
  PetProfileModal,
  type PetProfile,
} from '../components/PetProfileModal';

const RATING_LABELS: Record<string, string> = {
  loved: 'Loved It',
  not_fan: 'Not a Fan',
  neutral: 'Meh / Neutral',
};

type FoodLogFilter = 'all' | 'loved' | 'neutral' | 'not_fan' | 'still_testing';

type FoodLogView = 'cards' | 'list';

const FOOD_LOG_VIEWS: {
  value: FoodLogView;
  label: string;
  Icon: typeof LayoutGrid;
}[] = [
  { value: 'cards', label: 'Cards', Icon: LayoutGrid },
  { value: 'list', label: 'List', Icon: List },
];

const FOOD_LOG_FILTERS: { value: FoodLogFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'loved', label: 'Loved' },
  { value: 'neutral', label: 'Meh' },
  { value: 'not_fan', label: 'Not a Fan' },
  { value: 'still_testing', label: 'Still Testing' },
];

const FOOD_TYPE_LABELS: Record<string, string> = {
  dry_kibble: 'Dry Kibble',
  wet_food: 'Wet Food',
  raw: 'Raw',
  treat: 'Treat',
};

const RATING_BADGE_CLASSES: Record<string, string> = {
  loved: 'bg-success-subtle text-success-emphasis',
  not_fan: 'bg-danger-subtle text-danger-emphasis',
  neutral: 'bg-secondary-subtle text-secondary-emphasis',
};

const formatFoodDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const dateDaysAgo = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

const createSampleFoodEntries = (): FoodFormData[] => [
  {
    foodName: 'Chicken & Rice Kibble',
    rating: 'loved',
    foodType: 'dry_kibble',
    dateTried: dateDaysAgo(3),
    tags: [],
    notes: 'Finished the portion and seemed eager for the next meal.',
  },
  {
    foodName: 'Pumpkin Soft Chews',
    rating: 'not_fan',
    foodType: 'treat',
    dateTried: dateDaysAgo(5),
    tags: [],
    notes: 'Took a few bites, then left the rest.',
  },
  {
    foodName: 'Salmon Wet Food',
    rating: null,
    foodType: 'wet_food',
    dateTried: dateDaysAgo(0),
    tags: [],
    notes: 'Trying it over a few meals; no rating recorded yet.',
  },
];

export const DashboardPage: React.FC = () => {
  const [initialPetProfile] = useState(loadPetProfile);
  const [petProfile, setPetProfile] = useState(initialPetProfile.profile);
  const [petProfileError, setPetProfileError] = useState(
    initialPetProfile.error,
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerSession, setDrawerSession] = useState(0);
  const [editingFoodIndex, setEditingFoodIndex] = useState<number | null>(null);
  const [pendingFoodDeletion, setPendingFoodDeletion] = useState<{
    index: number;
    foodName: string;
  } | null>(null);
  const [loggedFoods, setLoggedFoods] = useState<FoodFormData[]>([]);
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
    const searchableText = `${food.foodName} ${food.notes}`.toLowerCase();
    const matchesSearch = searchableText.includes(normalizedFoodSearchQuery);

    return matchesFilter && matchesSearch;
  });
  const isListView = foodLogView === 'list';
  const petProfileDetails = [
    { label: 'Age', value: petProfile.age },
    { label: 'Weight', value: petProfile.weight },
    { label: 'Diet Notes', value: petProfile.dietNotes },
    {
      label: 'Known Sensitivities',
      value: petProfile.knownSensitivities,
    },
  ];

  const handleSavePetProfile = (updatedPetProfile: PetProfile) => {
    setPetProfile(updatedPetProfile);
    setPetProfileError(
      savePetProfile(updatedPetProfile)
        ? ''
        : "Your changes couldn't be saved in this browser",
    );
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
  };

  const handleSaveFood = (food: FoodFormData) => {
    setLoggedFoods((current) =>
      editingFoodIndex === null
        ? [...current, food]
        : current.map((currentFood, index) =>
            index === editingFoodIndex ? food : currentFood,
          ),
    );
    setActiveFoodFilters(['all']);
    setEditingFoodIndex(null);
    setIsDrawerOpen(false);
  };

  const handleOpenNewFood = () => {
    setEditingFoodIndex(null);
    setDrawerSession((currentSession) => currentSession + 1);
    setIsDrawerOpen(true);
  };

  const handleEditFood = (index: number) => {
    setEditingFoodIndex(index);
    setDrawerSession((currentSession) => currentSession + 1);
    setIsDrawerOpen(true);
  };

  const handleConfirmFoodDeletion = () => {
    if (!pendingFoodDeletion) return;

    setLoggedFoods((current) =>
      current.filter((_, index) => index !== pendingFoodDeletion.index),
    );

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

  return (
    <div className="dashboard">
      <div className="row g-3 g-lg-4 mb-4 mb-lg-5">
        <div className="col-12 col-lg-7">
          <header className="dashboard-hero">
            <Bone className="dashboard-hero-icon" aria-hidden="true" />
            <h1 className="dashboard-hero-title">
              What's on {petName}'s menu?
            </h1>
            <p className="dashboard-hero-text">
              Log each new food and how {petName} took to it.
            </p>
            <Button className="btn-light" onClick={handleOpenNewFood}>
              Rate a New Food
            </Button>
          </header>
        </div>

        <div className="col-12 col-lg-5 order-lg-first">
          <section className="card h-100" aria-labelledby="pet-profile-title">
            <div className="card-body">
              <div className="pet-profile-header">
                <PetPhotoButton
                  name={petName}
                  photo={petProfile.photo}
                  onError={setPetProfileError}
                  onPhotoChange={(photo) =>
                    handleSavePetProfile({ ...petProfile, photo })
                  }
                />
                <div className="flex-grow-1">
                  <h2 id="pet-profile-title" className="dashboard-title mb-1">
                    {petName}
                  </h2>
                  <span className="badge rounded-pill bg-secondary-subtle text-secondary-emphasis">
                    Dog
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="btn-light btn-icon rounded-circle"
                  aria-label="Edit Pet Profile"
                  data-bs-toggle="modal"
                  data-bs-target="#pet-profile-modal">
                  <Pencil size={16} aria-hidden="true" />
                </Button>
              </div>
              {petProfileError && (
                <p className="small text-danger mt-3 mb-0" role="alert">
                  {petProfileError}
                </p>
              )}
              <dl className="pet-profile-details">
                {petProfileDetails.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {value.trim() || (
                        <>
                          <span aria-hidden="true">–</span>
                          <span className="visually-hidden">Not provided</span>
                        </>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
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
            </div>
          </section>
        </div>
      </div>

      <section aria-labelledby="food-log-title">
        <div className="food-log-toolbar">
          <div className="food-log-heading">
            <h2 id="food-log-title" className="dashboard-title">
              Everything {petName} Has Tried
            </h2>
            {loggedFoods.length > 0 && (
              <div
                className="segmented-control"
                role="group"
                aria-label="Food Log View">
                {FOOD_LOG_VIEWS.map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={foodLogView === value}
                    onClick={() => setFoodLogView(value)}>
                    <Icon size={16} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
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
                <Tooltip className="ms-auto" title="Clear Search and Filters">
                  <Button
                    size="sm"
                    className="btn-light"
                    aria-label="Clear Search and Filters"
                    disabled={!hasActiveFoodLogFilters}
                    onClick={handleClearFoodLogFilters}>
                    <FilterX size={16} aria-hidden="true" />
                  </Button>
                </Tooltip>
              </div>
            </div>
          )}
        </div>
        {import.meta.env.DEV && isSampleDataLoaded && (
          <p className="small text-body-secondary" role="status">
            Development sample entries are temporary and clear when you refresh.
          </p>
        )}
        {loggedFoods.length === 0 ? (
          <div className="food-log-empty">
            <h3 className="h6 mb-2">Nothing on the list yet</h3>
            <p className="mb-3 text-body-secondary">
              When {petName} tries something new, use Rate a New Food to log it.
              You can add a rating after seeing how it goes.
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
              const ratingLabel = food.rating
                ? (RATING_LABELS[food.rating] ?? 'Not rated')
                : 'Still testing';
              const ratingBadgeClass = food.rating
                ? (RATING_BADGE_CLASSES[food.rating] ??
                  'bg-secondary-subtle text-secondary-emphasis')
                : 'bg-secondary-subtle text-secondary-emphasis';
              const ratingBadge = (
                <span className={`badge ${ratingBadgeClass}`}>
                  {ratingLabel}
                </span>
              );
              const entryDate = (
                <time
                  className="food-entry-date"
                  dateTime={food.dateTried || undefined}>
                  {food.dateTried
                    ? formatFoodDate(food.dateTried)
                    : 'Date not set'}
                </time>
              );
              const entryTitle = (
                <h3 className="food-entry-title">
                  {food.foodName || 'Unnamed food'}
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
                            aria-label={`Actions for ${food.foodName || 'food'}`}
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
                                    foodName: food.foodName,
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
                        {food.foodType
                          ? (FOOD_TYPE_LABELS[food.foodType] ?? food.foodType)
                          : 'Type not set'}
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
        initialFood={initialFood}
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
      <PetProfileModal profile={petProfile} onSave={handleSavePetProfile} />
    </div>
  );
};
