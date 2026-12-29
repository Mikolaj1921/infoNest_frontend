'use client';

// ua: сторінка профілю та налаштувань користувача

import { useAuthUser, useIsAuthLoading } from '@/store/useAuthStore';
import { ProfileInformationForm } from '@/features/profile/components/ProfileInformationForm';
import { PasswordChangeForm } from '@/features/profile/components/PasswordChangeForm';

const getInitials = (name: string) => {
  const words = name.trim().split(/\s+/);

  if (words.length > 1) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
};

const ProfilePage = () => {
  const user = useAuthUser();
  const isAuthLoading = useIsAuthLoading();

  if (isAuthLoading) {
    return (
      <main className="mx-auto flex w-full max-w-7xl items-center justify-center p-4 md:p-6">
        <p className="text-sm text-gray-400">Loading profile...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto flex w-full max-w-7xl items-center justify-center p-4 md:p-6">
        <p className="text-sm text-gray-400">
          Unable to load profile information.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Manage your personal information and account security.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-5">
          <ProfileInformationForm user={user} />
          <PasswordChangeForm />
        </div>

        <aside className="h-fit rounded-xl border border-[#252833] bg-[#090b10] p-5 text-white md:p-6">
          <h2 className="text-lg font-semibold">Account Overview</h2>

          <div className="mt-6 flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#454b5a] bg-[#171b25] text-2xl font-semibold text-white">
              {getInitials(user.name)}
            </div>

            <h3 className="mt-4 font-medium">{user.name}</h3>
            <p className="mt-1 break-all text-sm text-gray-400">{user.email}</p>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default ProfilePage;
