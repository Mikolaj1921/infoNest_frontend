// ua: утиліта для отримання повідомлення помилки з різних типів помилок

import axios from 'axios';

export const getApiErrorMessage = (error: unknown): string => {
  // ua: check - чи це помилка від Axios
  if (axios.isAxiosError(error)) {
    const responseMessage = error.response?.data?.message;

    // ua: перевіряємо, чи backend повернув текстове повідомлення
    if (
      typeof responseMessage === 'string' &&
      responseMessage.trim().length > 0
    ) {
      return responseMessage;
    }

    return error.message || 'Something went wrong with the API request';
  }

  // ua: звичайна помилка самого js коду
  if (error instanceof Error) {
    return error.message;
  }

  return 'Unknown error in the application';
};
