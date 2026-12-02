import React, { useEffect, useRef, useState } from 'react';
import type { Celebration } from '../utils/celebration';
import type { PetProfile } from '../utils/petProfile';
import { PetPhotoButton } from './PetPhotoButton';
import { PetProfileForm } from './PetProfileForm';
import { PetProfileSummary } from './PetProfileSummary';

interface PetProfileEditorProps {
  children: React.ReactNode;
  error: string;
  profile: PetProfile;
  reaction: Celebration | null;
  onError: (message: string) => void;
  onSave: (profile: PetProfile) => void;
}

export const PetProfileEditor: React.FC<PetProfileEditorProps> = ({
  children,
  error,
  profile,
  reaction,
  onError,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const shouldRestoreFocus = useRef(false);

  useEffect(() => {
    if (isEditing || !shouldRestoreFocus.current) return;

    shouldRestoreFocus.current = false;
    editButtonRef.current?.focus();
  }, [isEditing]);

  const stopEditing = () => {
    shouldRestoreFocus.current = true;
    setIsEditing(false);
  };

  const photoButton = (
    <PetPhotoButton
      name={profile.name}
      photo={profile.photo}
      reaction={reaction}
      onError={onError}
      onPhotoChange={(photo) => {
        if (photo !== profile.photo) onSave({ ...profile, photo });
      }}
    />
  );
  const errorMessage = error && (
    <p className="small text-danger mt-3 mb-0" role="alert">
      {error}
    </p>
  );

  return (
    <>
      {/* The hidden summary keeps its space so the open form doesn't move the page. */}
      <div className={isEditing ? 'invisible' : undefined}>
        <PetProfileSummary
          ref={editButtonRef}
          photoButton={photoButton}
          profile={profile}
          onEdit={() => setIsEditing(true)}
        />
        {!isEditing && errorMessage}
        {children}
      </div>
      {isEditing && (
        <div className="card pet-profile-overlay">
          <div className="card-body">
            <PetProfileForm
              photoButton={photoButton}
              profile={profile}
              onCancel={stopEditing}
              onSave={(updatedProfile) => {
                onSave(updatedProfile);
                stopEditing();
              }}
            />
            {errorMessage}
          </div>
        </div>
      )}
    </>
  );
};
