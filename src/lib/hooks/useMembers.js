import useSWR from 'swr';
import { auth } from '@/lib/firebase';
import { swrConfigs } from '@/lib/swr-config';
import useUserStore from '@/lib/stores/useUserStore';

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
  const activeWorkspaceId = useUserStore(state => state.activeWorkspaceId);

  // The key for SWR will now include the workspace ID, so it refetches when the user switches workspaces.
  const { data, error, mutate } = useSWR(
    activeWorkspaceId ? `/api/workspace/members?organizationId=${activeWorkspaceId}` : null,
    fetcher,
    swrConfigs.static
  );

  return {
    members: data || [],
    isLoading: !error && !data && !!activeWorkspaceId,
    isError: error,
    mutate,
  };
}
