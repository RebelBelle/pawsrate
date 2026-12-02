import React, { useEffect, useRef } from 'react';
import { Camera } from 'lucide-react';
import { PetAvatar } from './PetAvatar';
import { PetPhotoInput } from './PetPhotoInput';

interface PetPhotoButtonProps {
  name: string;
  photo: string;
  onError: (message: string) => void;
  onPhotoChange: (photo: string) => void;
}

export const PetPhotoButton: React.FC<PetPhotoButtonProps> = ({
  name,
  photo,
  onError,
  onPhotoChange,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const shouldRestoreFocus = useRef(false);
  const openPicker = () => inputRef.current?.click();
  const menuProps = photo
    ? { 'data-bs-toggle': 'dropdown', 'aria-expanded': false }
    : { onClick: openPicker };

  const handlePhotoChange = (updatedPhoto: string) => {
    shouldRestoreFocus.current = true;
    onPhotoChange(updatedPhoto);
  };

  useEffect(() => {
    if (!shouldRestoreFocus.current) return;

    shouldRestoreFocus.current = false;
    buttonRef.current?.focus();
  }, [photo]);

  return (
    <div className="dropdown">
      {/* The key gives Bootstrap a fresh button when the menu is added or removed. */}
      <button
        key={photo ? 'menu' : 'upload'}
        ref={buttonRef}
        type="button"
        className="pet-photo-button"
        aria-label={photo ? `Photo Options for ${name}` : 'Upload Pet Photo'}
        {...menuProps}>
        <PetAvatar name={name} photo={photo} />
        <span className="pet-photo-badge">
          <Camera size={16} aria-hidden="true" />
        </span>
      </button>
      {photo && (
        <ul className="dropdown-menu">
          <li>
            <button
              type="button"
              className="dropdown-item"
              onClick={openPicker}>
              Change Photo
            </button>
          </li>
          <li>
            <button
              type="button"
              className="dropdown-item text-danger"
              onClick={() => handlePhotoChange('')}>
              Remove Photo
            </button>
          </li>
        </ul>
      )}
      <PetPhotoInput
        ref={inputRef}
        onError={onError}
        onPhoto={handlePhotoChange}
      />
    </div>
  );
};
