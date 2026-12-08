let locks = 0;
let previousOverflow = "";

/** Keep scrolling locked until every overlapping menu or dialog has closed. */
export function lockPageScroll() {
  if (locks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  locks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks -= 1;
    if (locks === 0) document.body.style.overflow = previousOverflow;
  };
}
