// FILE: app/(protected)/loads/create.js
import { Redirect } from 'expo-router';

export default function CreateLoadRedirect() {
  return <Redirect href="/(protected)/movement" />;
}