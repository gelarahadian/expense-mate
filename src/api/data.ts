import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_URL = 'https://server-expense-mate.vercel.app/api';

export type User = {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
}

export type Transaction = {
  _id: string;
  description: string;
  nominal: number;
  category: 'Income' | 'Expense';
  date: string;
};

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
  body?: any;
}

const fetchAPI = async <T= any> (endpoint: string, options: FetchOptions = {}): Promise<T> => {
  const token = await AsyncStorage.getItem('token');

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const mergedOptions: RequestInit = {
    method: 'GET',
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
    body:
      options.body && typeof options.body === 'object'
        ? JSON.stringify(options.body)
        : options.body,
  };

  console.log(mergedOptions)

  const response = await fetch(`${API_URL}${endpoint}`, mergedOptions)

  return response as T
}

export const fetchTransactions = async () => {
    const response = await fetchAPI('/transactions');
    return await response.json();
}

export const fetchSummary = async () => {
    const response = await fetchAPI('/summary');
    return await response.json()
}

export const addTransaction = async ({description, nominal, category}: {description: string; nominal: string; category: string}) => {
    const response = await fetchAPI(`/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description,
        nominal: parseFloat(nominal),
        category,
      }),
    });

    return response 
}

export const updateTransaction = async (
  editingId: string,
  { editDeskripsi, editNominal, editKategori }: { editDeskripsi: string; editNominal: string; editKategori: string }
) => {
    const response = await fetchAPI(`/transactions/${editingId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description: editDeskripsi,
        nominal: parseFloat(editNominal),
        category: editKategori,
      }),
    });

    return response
}

export const deleteTransaction = async (id: string) => {
    return await fetchAPI(`/transactions/${id}`, {
      method: 'DELETE',
    });

}