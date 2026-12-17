import { ReactNode, useEffect, useState } from 'react';
import { usesBuiltinEngine, waitForEngine, openGuide } from 'utils/runtime';

/** In the Android app, holds the results page until the built-in server is listening. */
const EngineGate = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<'wait' | 'ready' | 'fail'>(usesBuiltinEngine() ? 'wait' : 'ready');
  useEffect(() => {
    if (state !== 'wait') return;
    let live = true;
    waitForEngine().then(ok => { if (live) setState(ok ? 'ready' : 'fail'); });
    return () => { live = false; };
  }, [state]);

  if (state === 'ready') return <>{children}</>;
  return (
    <div className="w3 w3-engine" role="status">
      <div className="panel">
        <span className="fxn">Built-in engine</span>
        {state === 'wait'
          ? <p>Starting the scan engine on this device…</p>
          : <>
              <p>The built-in scan engine did not start. Retry, or use a w3bch3ck server on your network instead.</p>
              <div className="r">
                <button className="btn p" onClick={() => setState('wait')}>Retry</button>
                <button className="btn m" onClick={() => openGuide()}>Use a server</button>
              </div>
            </>}
      </div>
    </div>
  );
};

export default EngineGate;
