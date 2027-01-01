import React from 'react';

/** Plain conversation glyph. The sparkled ChatBubble is reserved for the Chats navigation tab. */
export function MessageOutline({ plus = false }: { plus?: boolean }) {
  return (
    <>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 5h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-5l-4.5 3V18H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z"
      />
      {plus ? (
        <path strokeLinecap="round" d="M12 8.5v6m-3-3h6" />
      ) : (
        <path strokeLinecap="round" d="M8 10h8m-8 3.5h5" />
      )}
    </>
  );
}
