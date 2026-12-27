"use client";
export default function Err({ reset }: { reset: () => void }) { return <main className="wrap main narrow"><h1>Something went wrong</h1><p className="lead">Nothing you saved has been lost. Try again in a moment.</p><div className="row"><button className="btn" onClick={reset}>Try again</button><a className="btn s" href="/uk">Home page</a></div></main>; }
