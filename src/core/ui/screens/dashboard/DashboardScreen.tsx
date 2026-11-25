import { Link } from "expo-router";
import { Image, Pressable, View } from "react-native";
import { getGreeting } from "./greeting";
import { moduleRegistry } from "../../../module-registry";
import { OWNER_NAME } from "./profile";
import { moduleTheme, radius } from "../../../theme";
import { AppText } from "../../components/AppText";
import { Card } from "../../components/Card";
import { Header } from "./Header";
import { Screen } from "../../components/Screen";

// PNG render of assets/logo-mark.svg (transparent background).
const logoMark = require("../../../../../assets/logo-mark.png");

export function DashboardScreen() {
  return (
    <Screen>
      <Header
        overline={`${getGreeting(new Date())},`}
        title={OWNER_NAME}
        trailing={
          <Image
            source={logoMark}
            accessibilityLabel="Homebase"
            resizeMode="contain"
            style={{ width: 40, height: 40 }}
          />
        }
      />
      {moduleRegistry.length === 0 ? (
        <Card>
          <AppText variant="sectionHeading">No modules yet</AppText>
          <AppText variant="supporting" tone="secondary">
            Modules register themselves in the module registry and appear here.
          </AppText>
        </Card>
      ) : (
        moduleRegistry.map((m) => {
          const theme = moduleTheme(m.theme);
          return (
            <Link key={m.id} href={m.route} asChild>
              <Pressable>
                <Card style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: radius.md,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: theme.container,
                    }}
                  >
                    <View
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: radius.pill,
                        backgroundColor: theme.primary,
                      }}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="sectionHeading">{m.name}</AppText>
                    {!!m.description && (
                      <AppText variant="supporting" tone="secondary">
                        {m.description}
                      </AppText>
                    )}
                  </View>
                </Card>
              </Pressable>
            </Link>
          );
        })
      )}
    </Screen>
  );
}
