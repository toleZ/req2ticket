import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { changePassword, getMe, updateMe } from '@/lib/api/account'
import { updateSessionUser } from '@/lib/auth'
import { keys } from './keys'

/* Who I am: { id, name, email, platformRole }. */
export function useMe() {
  return useQuery({ queryKey: keys.me, queryFn: getMe })
}

/* Changing my name also updates the stored session, which is where the sidebar reads it. */
export function useUpdateMe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateMe,
    onSuccess: (me) => {
      queryClient.setQueryData(keys.me, me)
      updateSessionUser(me)
    },
  })
}

export function useChangePassword() {
  return useMutation({ mutationFn: changePassword })
}
