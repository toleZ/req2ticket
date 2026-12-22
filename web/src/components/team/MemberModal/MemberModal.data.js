/* No role chosen: each project has its own, so there is no usual one to start from. */
export const NEW_MEMBER = {
  email: '',
  roleId: '',
}

/* Where the focus goes when submit finds an error, keyed like validateMemberForm's result. */
export const FIELD_IDS = {
  email: 'member-email',
}

/* The API's two answers that are about the email, in the words the field shows. */
export const EMAIL_ERRORS = {
  'No user registered with that email.': 'No hay ningún usuario registrado con ese email',
  'User is already a member.': 'Ya es miembro de este proyecto',
}
