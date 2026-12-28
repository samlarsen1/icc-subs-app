import { Redirect } from 'expo-router';

/** Invite links open this. Only members who are already in get here: see `JoinScreen`. */
export default function JoinPage() {
  return <Redirect href="/" />;
}
