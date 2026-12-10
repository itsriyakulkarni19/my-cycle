import React, { useState } from "react";
import { ActivityIndicator, Text } from "react-native";
import { router } from "expo-router";
import { Screen } from "@/components/Screen";
import { Button, Card, Field, Heading } from "@/components/UI";
import { supabase } from "@/lib/supabase";
import { theme } from "@/constants/theme";

export default function AccountScreen() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);

  const handleAuth = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (isSignUp && !cleanName) {
      setMessageError(true);
      setMessage("Please enter your name.");
      return;
    }

    if (!cleanEmail || !password) {
      setMessageError(true);
      setMessage("Please enter your email and password.");
      return;
    }

    if (password.length < 8) {
      setMessageError(true);
      setMessage("Your password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      if (isSignUp) {
        const { data, error } = await supabase!.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              display_name: cleanName,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessageError(false);
          router.replace("/(tabs)");
        } else {
          setMessageError(false);
          setMessage(
            "Account created! Please check your email for a confirmation link before signing in."
          );
        }
      } else {
        const { error } = await supabase!.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) throw error;

        setMessageError(false);
        router.replace("/(tabs)");
      }
    } catch (error) {
      setMessageError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Heading
        eyebrow="MY CYCLE ACCOUNT"
        title={isSignUp ? "Create your space." : "Welcome back."}
        subtitle={
          isSignUp
            ? "A little introduction before we begin."
            : "Sign in to access your account."
        }
      />

      <Card>
        {isSignUp && (
          <Field
            label="What should we call you?"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoCorrect={false}
          />
        )}

        <Field
          label="Email address"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Field
          label="Password"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        {message ? (
          <Text
            style={{
              color: messageError
                ? theme.colors.danger
                : theme.colors.sage,
              fontSize: 13,
              lineHeight: 20,
            }}
          >
            {message}
          </Text>
        ) : null}

        <Button
          title={
            loading
              ? "Please wait..."
              : isSignUp
                ? "Create account"
                : "Sign in"
          }
          onPress={handleAuth}
        />

        {loading && (
          <ActivityIndicator color={theme.colors.wine} />
        )}

        <Button
          title={
            isSignUp
              ? "Already have an account? Sign in"
              : "New here? Create an account"
          }
          secondary
          onPress={() => {
            setIsSignUp(!isSignUp);
            setMessage("");
          }}
        />

        <Button
          title="Back to My Cycle"
          secondary
          onPress={() => router.back()}
        />
      </Card>

      <Text
        style={{
          color: theme.colors.muted,
          fontSize: 12,
          lineHeight: 19,
          textAlign: "center",
        }}
      >
        Your records remain on this device unless you choose to enable cloud
        sync. Creating an account does not automatically upload your existing
        records.
      </Text>
    </Screen>
  );
}


