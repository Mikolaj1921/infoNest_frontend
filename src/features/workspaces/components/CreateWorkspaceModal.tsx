// ua: Модальне вікно для створення нового Workspace

'use client';

import { useEffect, useRef, useState } from 'react';
// icons
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faXmark,
  faFolderPlus,
  faChevronDown,
  faCheck,
} from '@fortawesome/free-solid-svg-icons';
// hooks
import { useWorkspaceForm } from '../hooks/useWorkspaceForm';
import { useCreateWorkspace } from '../hooks/useCreateWorkspace';
// UI components
import { AuthInput } from '@/components/ui/AuthInput';
import { AuthButton } from '@/components/ui/AuthButton';
// types & validators
import { WorkspaceVisibility } from '@/types/workspace';
import { CreateWorkspaceInput } from '@/validators/workspace.schema';

// ua: interface для пропсів модалки
interface CreateWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// ua: компонент модального вікна для створення нового воркспейсу
export const CreateWorkspaceModal = ({
  isOpen,
  onClose,
}: CreateWorkspaceModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useWorkspaceForm();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const visibilityRef = useRef<HTMLDivElement>(null);
  const [isVisibilityOpen, setIsVisibilityOpen] = useState(false);

  const visibility = watch('visibility');

  // ua: хук для створення воркспейсу
  const { mutate, isPending } = useCreateWorkspace({
    onSuccessCb: () => {
      reset();
      onClose();
    },
  });

  // ua: обробник закриття діалогу та скидання dropdown
  const handleDialogClose = () => {
    setIsVisibilityOpen(false);
    onClose();
  };

  // ua: керування відкриттям модалки та блокуванням скролу
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // ua: закриття dropdown при кліку поза ним або натисканні Escape
  useEffect(() => {
    if (!isVisibilityOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        visibilityRef.current &&
        !visibilityRef.current.contains(event.target as Node)
      ) {
        setIsVisibilityOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsVisibilityOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVisibilityOpen]);

  // ua: відправлення форми створення Workspace
  const onSubmit = (data: CreateWorkspaceInput) => {
    mutate(data);
  };

  const visibilityOptions = [
    {
      value: WorkspaceVisibility.PRIVATE,
      label: 'Private (Only you can access)',
    },
    {
      value: WorkspaceVisibility.PUBLIC,
      label: 'Public (Anyone with link can view)',
    },
  ];

  const selectedVisibility =
    visibilityOptions.find((option) => option.value === visibility) ??
    visibilityOptions[0];

  return (
    <dialog
      ref={dialogRef}
      onClose={handleDialogClose}
      className="fixed inset-0 z-50 m-auto w-full max-w-md rounded-2xl border border-[#252833] bg-[#090b10] p-6 text-white shadow-2xl outline-none backdrop:bg-black/60 backdrop:backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="flex flex-col space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
              <FontAwesomeIcon icon={faFolderPlus} className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-bold tracking-tight">
              Create Workspace
            </h2>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={isPending}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-[#151923] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <AuthInput
            label="Workspace Name"
            type="text"
            placeholder="e.g., Marketing Team, Personal Notes"
            disabled={isPending}
            error={errors.name?.message}
            {...register('name')}
          />

          <div className="w-full space-y-1.5 text-left">
            <label className="text-xs font-medium text-gray-400">
              Visibility Status
            </label>

            <div ref={visibilityRef} className="relative">
              <button
                type="button"
                onClick={() => setIsVisibilityOpen((current) => !current)}
                disabled={isPending}
                aria-haspopup="listbox"
                aria-expanded={isVisibilityOpen}
                className="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#252833] bg-[#11141c] px-3 py-2 text-left text-xs font-semibold text-white transition-colors hover:bg-[#151923] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="truncate">{selectedVisibility.label}</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`h-3 w-3 shrink-0 text-gray-400 transition-transform ${
                    isVisibilityOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isVisibilityOpen && (
                <div
                  role="listbox"
                  aria-label="Workspace visibility"
                  className="mt-2 rounded-xl border border-[#252833] bg-[#11141c] p-1.5 shadow-xl animate-in fade-in slide-in-from-top-1 duration-200"
                >
                  {visibilityOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={visibility === option.value}
                      onClick={() => {
                        setValue('visibility', option.value, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                        setIsVisibilityOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2.5 text-left text-xs transition-colors ${
                        visibility === option.value
                          ? 'bg-primary/10 font-medium text-primary'
                          : 'text-gray-400 hover:bg-[#1b202b] hover:text-white'
                      }`}
                    >
                      <span>{option.label}</span>
                      {visibility === option.value && (
                        <FontAwesomeIcon
                          icon={faCheck}
                          className="h-3 w-3 shrink-0"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {errors.visibility && (
              <p className="animate-in text-xs text-destructive fade-in duration-200">
                {errors.visibility.message}
              </p>
            )}
          </div>

          <div className="pt-2">
            <AuthButton type="submit" isLoading={isPending}>
              Create &rarr;
            </AuthButton>
          </div>
        </form>
      </div>
    </dialog>
  );
};
