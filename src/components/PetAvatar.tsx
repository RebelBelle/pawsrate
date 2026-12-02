import React from 'react';

interface PetAvatarProps {
  name: string;
  photo: string;
}

export const PetAvatar: React.FC<PetAvatarProps> = ({ name, photo }) => (
  <span className="pet-avatar" aria-hidden="true">
    {photo ? <img src={photo} alt="" /> : name.trim().slice(0, 2).toUpperCase()}
  </span>
);
