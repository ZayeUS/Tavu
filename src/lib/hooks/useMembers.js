import useSWR from 'swr';
import { auth } from '@/lib/firebase';
import { swrConfigs } from '@/lib/swr-config';

const fetcher = async (url) => {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be logged in to view members.');
  }
  const token = await user.getIdToken();
  
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to fetch members.');
  }

  return response.json();
};

export function useMembers() {
  const { data, error, mutate } = useSWR('/api/workspace/members', fetcher, swrConfigs.static);

  return {
    members: data || [],
    isLoading: !error && !data,
    isError: error,
    mutate,
  };
}
