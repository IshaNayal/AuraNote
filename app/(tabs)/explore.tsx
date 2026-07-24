import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, Pressable, FlatList, ActivityIndicator, Image, Linking } from "react-native";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";
import { useTheme, ThemeColors } from "../../context/ThemeContext";

interface Blog {
  id: number;
  title: string;
  description: string;
  cover_image: string | null;
  url: string;
  user: {
    name: string;
  };
}

export default function ExploreScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch("https://dev.to/api/articles?tag=ai", {
          headers: {
            "api-key": "JvhJJqQoXt4yupp2ZrT7zJqx"
          }
        });
        
        if (!response.ok) {
          throw new Error("Failed to fetch blogs");
        }
        
        const data = await response.json();
        setBlogs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const renderItem = ({ item, index }: { item: Blog; index: number }) => (
    <Animated.View entering={FadeInRight.delay(100 + index * 50).springify().damping(14)}>
      <Pressable 
        style={({ pressed }) => [
          styles.card,
          pressed && { backgroundColor: theme.background }
        ]} 
        onPress={() => Linking.openURL(item.url)}
      >
        {item.cover_image && (
          <Image source={{ uri: item.cover_image }} style={styles.image} />
        )}
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.cardDescription} numberOfLines={2}>{item.description}</Text>
          <Text style={styles.cardAuthor}>By {item.user.name}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Animated.Text entering={FadeInDown.delay(100).springify()} style={styles.title}>
          Explore Tech & AI ✨
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200).springify()} style={styles.subtitle}>
          Discover the latest trends in technology and artificial intelligence.
        </Animated.Text>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : error ? (
        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </Animated.View>
      ) : (
        <FlatList
          data={blogs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const createStyles = (theme: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 60,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: theme.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    color: theme.textSecondary,
    fontWeight: "500",
    lineHeight: 22,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.border,
    elevation: 2,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  image: {
    width: "100%",
    height: 150,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: theme.iconBg,
  },
  cardContent: {
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    color: theme.textPrimary,
    fontWeight: "700",
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: theme.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  cardAuthor: {
    fontSize: 12,
    color: theme.primary,
    fontWeight: "600",
  },
  errorText: {
    color: theme.textSecondary,
    fontSize: 16,
    textAlign: "center",
    fontStyle: "italic",
  },
});