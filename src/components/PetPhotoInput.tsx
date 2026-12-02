import React, { forwardRef } from 'react';
import { PET_PHOTO_TYPES, preparePetPhoto } from '../utils/petPhoto';

interface PetPhotoInputProps {
  onError: (message: string) => void;
  onPhoto: (photo: string) => void;
}

export const PetPhotoInput = forwardRef<HTMLInputElement, PetPhotoInputProps>(
  ({ onError, onPhoto }, ref) => {
    const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const input = event.target;
      const file = input.files?.[0];
      if (!file) return;

      onError('');
      try {
        onPhoto(await preparePetPhoto(file));
      } catch (error) {
        onError((error as Error).message);
      } finally {
        input.value = '';
      }
    };

    return (
      <input
        ref={ref}
        type="file"
        className="d-none"
        accept={PET_PHOTO_TYPES.join(',')}
        aria-label="Pet Photo"
        onChange={handleChange}
      />
    );
  },
);

PetPhotoInput.displayName = 'PetPhotoInput';
