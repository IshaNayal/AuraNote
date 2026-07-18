/**
 * Login Screen
 * 
 * DONE:
 * - Placeholder screen with ScreenContainer wrapper
 * 
 * NEXT:
 * - Add email/password form
 * - Add Google/Apple sign-in buttons
 * - Integrate Clerk auth
 * - Add validation and error states
 * - Navigate to tabs on success
 */

import { Text } from "react-native";
import ScreenContainer from "@/components/common/ScreenContainer";

export default function LoginScreen() {
  return (
    <ScreenContainer>
      <Text>Login Screen</Text>
    </ScreenContainer>
  );
}