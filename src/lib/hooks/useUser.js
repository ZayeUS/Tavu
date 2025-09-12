import useSWR from 'swr';
import { auth } from '@/lib/firebase';

const fetcher = async (url) => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User not authenticated');
  }
  const token = await user.getIdToken();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch user data');
  }
  return response.json();
};

export function useUser() {
  const { data, error, mutate } = useSWR(auth.currentUser ? `/api/user-profile?uid=${auth.currentUser.uid}` : null, fetcher);

  return {
    user: data,
    isLoading: !error && !data,
    isError: error,
    mutate,
  };
}
