/** The longer of the two numbers as text: the box a count from `countFrom` to `value` needs from its first frame. */
export const widestNumber = (value: number, countFrom: number | undefined) => {
  const text = String(value)

  if (countFrom === undefined) {
    return text
  }

  const origin = String(countFrom)

  return origin.length > text.length ? origin : text
}
