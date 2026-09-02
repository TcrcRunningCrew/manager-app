import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageHeader } from "@/components/organisms/PageHeader";
import { CheckoutScreen } from "@/features/checkout/CheckoutScreen";
import { colors } from "@/theme/tokens";

export default function CheckoutTab() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title="출석" />
      <CheckoutScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
});
