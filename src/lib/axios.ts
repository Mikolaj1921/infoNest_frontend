import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios';
// auth store - для можливості виклику clearAuth при 401 - bez react хуків
import { useAuthStore } from '@/store/useAuthStore';

// ua: Типізуємо чергу: resolve приймає результат повторного запиту api()
interface FailedRequest {
  resolve: (value: unknown) => void;
  reject: (err: AxiosError) => void;
}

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
      prom.resolve(null);
    }
  });
  failedRequestsQueue = [];
};

// add a request interceptor to include the token in headers
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // ua: отримуємо clearAuth з стору - Без реакт хуків
    const { clearAuth } = useAuthStore.getState().actions;

    if (!originalRequest) return Promise.reject(error);

    // ua: захист від петлі рефрешу
    if (originalRequest.url?.includes('/auth/refresh')) {
      isRefreshing = false;
      failedRequestsQueue = [];
      clearAuth();
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      // ua: якщо це запит профілю, відразу розлогінюємо без рефрешу
      if (originalRequest.url === '/auth/me') {
        clearAuth();
        return Promise.reject(error);
      }

      // ua: Якщо 401 повернув запит логіну або реєстрації — це звичайна помилка валідації полів.
      // Ми просто відхиляємо проміс далі, повністю блокуючи запуск механізму оновлення токенів.
      if (
        originalRequest.url === '/auth/login' ||
        originalRequest.url === '/auth/register'
      ) {
        return Promise.reject(error);
      }

      // ua: якщо вже йде процес рефрешу, заморожуємо запит і чекаємо
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedRequestsQueue.push({
            // ФІКС: resolve повертає новий виклик api(), щоб компонент отримав дані, а ne undefined
            resolve: () => resolve(api(originalRequest)),
            reject: (err: AxiosError) => reject(err),
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true },
        );
        isRefreshing = false;
        processQueue(null); // Виконуємо чергу
        return api(originalRequest); // Виконуємо поточний запит
      } catch (refreshError) {
        isRefreshing = false;
        const axiosRefreshError = refreshError as AxiosError;
        processQueue(axiosRefreshError); // Відхиляємо всю чергу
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
