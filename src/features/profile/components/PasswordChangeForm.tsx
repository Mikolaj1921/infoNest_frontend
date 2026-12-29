'use client';

// ua: форма зміни пароля користувача

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash, faLock } from '@fortawesome/free-solid-svg-icons';

import { useUpdatePassword } from '@/features/profile/hooks/useUpdatePassword';
import { passwordChangeSchema } from '@/validators/profile.validation';

interface PasswordField {
  label: string;
  name: 'currentPassword' | 'newPassword' | 'confirmPassword';
}

const passwordFields: PasswordField[] = [
  { label: 'Current Password', name: 'currentPassword' },
  { label: 'New Password', name: 'newPassword' },
  { label: 'Confirm New Password', name: 'confirmPassword' },
];

export const PasswordChangeForm = () => {
  const router = useRouter();
  const updatePassword = useUpdatePassword();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [visibleFields, setVisibleFields] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const [validationError, setValidationError] = useState('');

  const values = {
    currentPassword,
    newPassword,
    confirmPassword,
  };

  const setters = {
    currentPassword: setCurrentPassword,
    newPassword: setNewPassword,
    confirmPassword: setConfirmPassword,
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError('');

    const validationResult = passwordChangeSchema.safeParse(values);

    if (!validationResult.success) {
      setValidationError(validationResult.error.issues[0].message);
      return;
    }

    try {
      await updatePassword.mutateAsync({
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      router.replace('/login');
    } catch {
      // ua: помилка обробляється хуком мутації
    }
  };

  return (
    <section className="rounded-xl border border-[#252833] bg-[#090b10] p-5 text-white md:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Password & Security</h2>
        <p className="mt-1 text-sm text-gray-400">
          Change your password to keep your account secure.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {passwordFields.map((field) => (
          <div key={field.name}>
            <label
              htmlFor={field.name}
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              {field.label}
            </label>

            <div className="relative">
              <FontAwesomeIcon
                icon={faLock}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id={field.name}
                type={visibleFields[field.name] ? 'text' : 'password'}
                value={values[field.name]}
                onChange={(event) => {
                  setters[field.name](event.target.value);
                  setValidationError('');
                }}
                required
                minLength={field.name === 'newPassword' ? 8 : undefined}
                className="w-full rounded-md border border-[#252833] bg-[#11141c] py-2.5 pl-10 pr-11 text-sm text-white outline-none transition focus:border-[#5865f2]"
                placeholder={`Enter ${field.label.toLowerCase()}`}
              />

              <button
                type="button"
                onClick={() =>
                  setVisibleFields((previous) => ({
                    ...previous,
                    [field.name]: !previous[field.name],
                  }))
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-white"
                aria-label={
                  visibleFields[field.name] ? 'Hide password' : 'Show password'
                }
              >
                <FontAwesomeIcon
                  icon={visibleFields[field.name] ? faEyeSlash : faEye}
                />
              </button>
            </div>
          </div>
        ))}

        {validationError && (
          <p className="text-sm text-red-400">{validationError}</p>
        )}

        <div className="rounded-md border border-[#45402b] bg-[#211d12] p-3">
          <p className="text-sm text-amber-200">
            Changing your password will sign you out on this device and
            invalidate refresh sessions on your other devices. You will need to
            log in again.
          </p>
        </div>

        <div className="flex justify-end border-t border-[#252833] pt-5">
          <button
            type="submit"
            disabled={
              updatePassword.isPending ||
              !currentPassword ||
              !newPassword ||
              !confirmPassword
            }
            className="rounded-md border border-[#454b5a] bg-[#171b25] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#222735] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updatePassword.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </section>
  );
};
