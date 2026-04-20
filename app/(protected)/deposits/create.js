// FILE: app/(protected)/deposits/create.js
import { Redirect } from 'expo-router';

export default function CreateDepositRedirect() {
  return <Redirect href="/(protected)/movement" />;
}