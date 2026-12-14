// ua: Zod-схеми для валідації даних учасників Workspace

import { z } from 'zod';

// ua: валідація email для додавання учасника
export const memberEmailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required.')
  .email('Please enter a valid email address.')
  .max(254, 'Email address is too long.');
