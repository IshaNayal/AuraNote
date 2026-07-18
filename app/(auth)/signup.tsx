/**
 * Signup Screen
 * 
 * DONE:
 * - Placeholder screen with ScreenContainer wrapper
 * 
 * NEXT:
 * - Add name/email/password form
 * - Add Google/Apple sign-in buttons
 * - Integrate Clerk auth
 * - Add validation and error states
 * - Navigate to onboarding on success
 */

import { Text } from "react-native";
import ScreenContainer from "@/components/common/ScreenContainer";

export default function SignupScreen() {
  return (
    <ScreenContainer>
      <Text>Signup Screen</Text>
    </ScreenContainer>
  );
}