import { StyleSheet, TextInput, View } from "react-native";

import type { SearchFieldContract } from "../shared/contracts.js";
import { CLEAR_SEARCH } from "../shared/defaults.js";
import { Field } from "./Field.js";
import { Glyph } from "./Glyph.js";
import { IconButton } from "./IconButton.js";
import { useNativeUi } from "./ui.js";

const styles = StyleSheet.create({ sign: { marginLeft: 14 } });

/** A search field with a magnifier and a button that empties it. */
export function SearchField({ id, label, value, onChange, placeholder = label, clearLabel = `${label}: ${CLEAR_SEARCH}` }: SearchFieldContract) {
  const { colors } = useNativeUi();
  return (
    <Field>
      {(input) => (
        <>
          <View style={styles.sign}>
            <Glyph icon="search" size={18} color={colors.labelTertiary} />
          </View>
          <TextInput
            {...input}
            id={id}
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            aria-label={label}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="never"
          />
          {value !== "" && <IconButton icon="clear" label={clearLabel} onClick={() => onChange("")} />}
        </>
      )}
    </Field>
  );
}
