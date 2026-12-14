import React from 'react';

/** Splits a plain string into word spans so the motion provider can reveal them one by one on scroll. */
export function Words({text}: {text: string}) {
  return (
    <>
      {text.split(' ').map((w, i, arr) => (
        <React.Fragment key={i}>
          <span className="w" data-w>
            <span className="wi">{w}</span>
          </span>
          {i < arr.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  );
}
