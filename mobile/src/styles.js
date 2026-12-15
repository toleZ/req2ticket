import { StyleSheet } from 'react-native';

/* The colors of the web's design system (web/src/styles/theme.css), light theme. */
export const COLORS = {
  blue: '#007aff',
  red: '#b20000',
  label: '#000000',
  labelSecondary: 'rgba(60, 60, 67, 0.76)',
  background: '#f2f2f7',
  card: '#ffffff',
  separator: 'rgba(60, 60, 67, 0.16)',
  fill: 'rgba(118, 118, 128, 0.12)',
};

/* What the three screens share: a centered message (loading, error, empty) and the list rows. */
export const shared = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    color: COLORS.labelSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
  error: {
    color: COLORS.red,
    fontSize: 15,
    textAlign: 'center',
  },
  row: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.separator,
  },
  title: {
    color: COLORS.label,
    fontSize: 17,
  },
  detail: {
    color: COLORS.labelSecondary,
    fontSize: 13,
    marginTop: 2,
  },
});
