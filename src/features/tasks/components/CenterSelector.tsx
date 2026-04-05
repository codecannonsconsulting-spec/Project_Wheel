export const getCenteredValue = (container: HTMLElement | null): string | undefined => {
  if (!container) {
    return undefined;
  }

  const children = Array.from(container.children) as HTMLElement[];
  const centerY = container.scrollTop + container.clientHeight / 2;

  let best: HTMLElement | undefined;
  let minDiff = Infinity;

  for (const el of children) {
    const childCenter = el.offsetTop + el.clientHeight / 2;
    const diff = Math.abs(centerY - childCenter);

    if (diff < minDiff) {
      minDiff = diff;
      best = el;
    }
  }

  return best?.dataset.value;
};

export const snapToCenter = (container: HTMLElement | null) => {
  if (!container) {
    return;
  }

  const children = Array.from(container.children) as HTMLElement[];
  const centerY = container.scrollTop + container.clientHeight / 2;

  let best: HTMLElement | undefined;
  let minDiff = Infinity;

  for (const el of children) {
    const childCenter = el.offsetTop + el.clientHeight / 2;
    const diff = Math.abs(centerY - childCenter);

    if (diff < minDiff) {
      minDiff = diff;
      best = el;
    }
  }

  if (!best) {
    return;
  }

  container.scrollTo({
    top:
      best.offsetTop -
      container.clientHeight / 2 +
      best.clientHeight / 2,
    behavior: "smooth"
  });
};
