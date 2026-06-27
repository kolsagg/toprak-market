import {useNavigation} from 'react-router';

/**
 * Thin top progress line shown during route transitions. A short bar sweeps
 * left→right (pulsing thicker mid-sweep) while a navigation is pending.
 */
export function RouteProgress() {
  const navigation = useNavigation();
  if (navigation.state === 'idle') return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden"
    >
      <div className="h-full w-1/4 origin-center animate-[route-progress_1.05s_ease-in-out_infinite] rounded-full bg-folia-teal" />
    </div>
  );
}
