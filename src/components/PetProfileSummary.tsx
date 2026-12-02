import React, { forwardRef } from 'react';
import { Pencil } from 'lucide-react';
import {
  formatAge,
  formatWeight,
  SPECIES_LABELS,
  type PetProfile,
} from '../utils/petProfile';

interface PetProfileSummaryProps {
  photoButton: React.ReactNode;
  profile: PetProfile;
  onEdit: () => void;
}

export const PetProfileSummary = forwardRef<
  HTMLButtonElement,
  PetProfileSummaryProps
>(({ photoButton, profile, onEdit }, editButtonRef) => {
  const details = [
    { label: 'Age', value: formatAge(profile) },
    { label: 'Weight', value: formatWeight(profile.weight) },
    { label: 'Diet Notes', value: profile.dietNotes },
    {
      label: 'Known Sensitivities',
      value: profile.sensitivities.join(', '),
    },
  ];

  return (
    <>
      <div className="pet-profile-header">
        {photoButton}
        <div className="flex-grow-1 text-break">
          <h2 className="dashboard-title mb-1">{profile.name}</h2>
          <span className="badge rounded-pill bg-secondary-subtle text-secondary-emphasis">
            {SPECIES_LABELS[profile.species]}
          </span>
        </div>
        <button
          ref={editButtonRef}
          type="button"
          className="btn btn-sm btn-light btn-icon rounded-circle align-self-start"
          aria-label="Edit Pet Profile"
          onClick={onEdit}>
          <Pencil size={16} aria-hidden="true" />
        </button>
      </div>
      <dl className="pet-profile-summary">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value || (
                <>
                  <span className="text-body-secondary" aria-hidden="true">
                    –
                  </span>
                  <span className="visually-hidden">Not provided</span>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
});

PetProfileSummary.displayName = 'PetProfileSummary';
