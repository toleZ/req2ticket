import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { createRole, deleteRole, getRoles, updateRole } from '@/lib/api/roles'
import { invalidateAfterRoleChange } from './invalidate'
import { keys } from './keys'

/* The roles of the project and what each one may do, most permissions first. */
export function useRoles(projectId) {
  return useQuery({
    queryKey: keys.roles(projectId),
    queryFn: () => getRoles(projectId),
    enabled: Boolean(projectId),
  })
}

export function useCreateRole(projectId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values) => createRole(projectId, values),
    onSuccess: () => invalidateAfterRoleChange(queryClient, projectId),
  })
}

export function useUpdateRole(projectId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ roleId, values }) => updateRole(projectId, roleId, values),
    onSuccess: () => invalidateAfterRoleChange(queryClient, projectId),
  })
}

export function useDeleteRole(projectId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ roleId, replacementId }) => deleteRole(projectId, roleId, replacementId),
    onSuccess: () => invalidateAfterRoleChange(queryClient, projectId),
  })
}
