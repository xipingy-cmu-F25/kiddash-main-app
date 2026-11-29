import { AppHeader, Text, TextLink } from '../../components';

/** Parent header: brand + “PARENT” label, and Sign out back to the start page. */
export function ParentHeader() {
  return (
    <AppHeader
      trailing={
        <>
          <Text as="span" variant="label" uppercase muted>
            Parent
          </Text>
          <TextLink to="/">Sign out</TextLink>
        </>
      }
    />
  );
}
