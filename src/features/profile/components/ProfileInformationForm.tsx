'use client';

// ua: форма редагування персональних даних користувача

import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope } from '@fortawesome/free-solid-svg-icons';

import { User } from '@/types/user';
import { useUpdateProfile } from '@/features/profile/hooks/useUpdateProfile';

interface ProfileInformationFormProps {
  user: User;
}

export const ProfileInformationForm = ({
  user,
}: ProfileInformationFormProps) => {
  const [name, setName] = useState(user.name);
  const updateProfile = useUpdateProfile();

  const hasChanges = name.trim() !== user.name;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!hasChanges || !name.trim()) return;

    updateProfile.mutate({ name: name.trim() });
  };

  return (
    <section className="rounded-xl border border-[#252833] bg-[#090b10] p-5 text-white md:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Profile Information</h2>
        <p className="mt-1 text-sm text-gray-400">
          Update your personal information.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="profile-name"
            className="mb-2 block text-sm font-medium text-gray-300"
          >
            Full Name
          </label>

          <div className="relative">
            <FontAwesomeIcon
              icon={faUser}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={3}
              maxLength={30}
              required
              className="w-full rounded-md border border-[#252833] bg-[#11141c] py-2.5 pl-10 pr-3 text-sm text-white outline-none transition focus:border-[#5865f2]"
              placeholder="Enter your name"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-2 block text-sm font-medium text-gray-300"
          >
            Email Address
          </label>

          <div className="relative">
            <FontAwesomeIcon
              icon={faEnvelope}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              id="profile-email"
              type="email"
              value={user.email}
              readOnly
              disabled
              className="w-full cursor-not-allowed rounded-md border border-[#252833] bg-[#11141c] py-2.5 pl-10 pr-3 text-sm text-gray-400 outline-none"
            />
          </div>

          <p className="mt-2 text-xs text-gray-500">
            Email address cannot be changed.
          </p>
        </div>

        <div className="flex justify-end border-t border-[#252833] pt-5">
          <button
            type="submit"
            disabled={!hasChanges || !name.trim() || updateProfile.isPending}
            className="rounded-md border border-[#454b5a] bg-[#171b25] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#222735] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </section>
  );
};
