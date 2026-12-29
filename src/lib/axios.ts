// ua: Налаштування Axios та автоматичне оновлення токенів авторизації (фікс для 401 помилок при закінченні сесії)

import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios';
// auth store - для можливості виклику clearAuth при 401 - bez react хуків
import { useAuthStore } from '@/store/useAuthStore';

// ua: Типізуємо чергу: resolve приймає результат повторного запиту api()
interface FailedRequest {
  resolve: () => void;
  reject: (err: AxiosError) => void;
}

type RetryableRequest = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

const api = axios.create({
  // ua: додаємо захист на випадок, якщо змінна чомусь пуста
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api', //fix
  withCredentials: true, // musthave for cookies to be sent in cross-origin requests
});

// ua: флаг щоб не було безкінечного циклу рефреш запитів
let isRefreshing = false;
let failedRequestsQueue: FailedRequest[] = [];

// ua: коли процес рефрешу завершено, ми запускаємо або скасовуємо всі заморожені запити
const processQueue = (error: AxiosError | null) => {
  failedRequestsQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  failedRequestsQueue = [];
};

// ua: перевірка маршрутів, для яких не потрібно запускати refresh
const isAuthEndpoint = (url?: string) => {
  if (!url) return false;

  return (
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/refresh')
  );
};

// add a request interceptor to include the token in headers
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequest | undefined;

    // ua: отримуємо clearAuth з стору - Без реакт хуків
    const { clearAuth } = useAuthStore.getState().actions;

    if (!originalRequest) return Promise.reject(error);

    // ua: захист від петлі рефрешу
    if (error.response?.status === 401 && isAuthEndpoint(originalRequest.url)) {
      if (originalRequest.url?.includes('/auth/refresh')) {
        isRefreshing = false;
        failedRequestsQueue = [];
        clearAuth();
      }

      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      // ua: повторний 401 означає, що оновлення сесії не допомогло
      if (originalRequest._retry) {
        clearAuth();
        return Promise.reject(error);
      }

      // ua: позначаємо запит перед очікуванням або запуском refresh
      originalRequest._retry = true;

      // ua: якщо вже йде процес рефрешу, заморожуємо запит і чекаємо
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedRequestsQueue.push({
            resolve: () => resolve(api(originalRequest)),
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        isRefreshing = false;
        processQueue(null);

        return api(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;

        const axiosRefreshError = refreshError as AxiosError;
        processQueue(axiosRefreshError);
        clearAuth();

        return Promise.reject(refreshError);
      }
    }

    // ua: якщо 404 прийшов від запиту, який не підлягає рефрешу, передаємо помилку далі
    if (
      error.response?.status === 404 &&
      (originalRequest.url?.includes('/structure') ||
        originalRequest.url?.includes('/files'))
    ) {
      return Promise.reject(error);
    }

    // ua: очікувані конфлікти бізнес-логіки (409) не записуємо в консоль
    // ua: помилка продовжує передаватися далі для обробки через Toast
    if (error.response?.status === 409) {
      return Promise.reject(error);
    }

    // this will catch all errors from API calls and log them
    const data = error.response?.data as { message?: string } | undefined;
    const message = data?.message || 'Something went wrong';
    console.error('API Error:', message);

    return Promise.reject(error);
  },
);

export default api;
