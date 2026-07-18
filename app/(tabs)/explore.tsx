/**
 * Explore / Search Tab
 * 
 * DONE:
 * - Placeholder screen with ScreenContainer wrapper
 * 
 * NEXT:
 * - Add search bar for semantic search (RAG)
 * - Show search results with relevance scores
 * - Add "Ask your notes" AI chat interface
 * - Show suggested questions / recent searches
 */

import { Text, StyleSheet } from "react-native";

import ScreenContainer from "@/components/common/ScreenContainer";
import { theme } from "@/styles";

export default function Explore() {
  return (
    <ScreenContainer>
      <Text style={styles.title}>
        Explore AuraNote
      </Text>

      <Text style={styles.description}>
        Discover AI-powered voice notes, summaries,
        and productivity insights.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.h1.fontSize,
    fontWeight: "700",
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },

  description: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
  },
});