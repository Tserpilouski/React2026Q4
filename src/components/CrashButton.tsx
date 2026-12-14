import { useState } from 'react';

export function CrashButton() {
  const [crash, setCrash] = useState(false);

  if (crash) {
    throw new Error('Test error triggered from the UI');
  }

  return (
    <button type="button" className="secondary" onClick={() => setCrash(true)}>
      Trigger test error
    </button>
  );
}
