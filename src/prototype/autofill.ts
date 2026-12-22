// Только для прототипа: пустое поле само заполняется образцом, когда на него нажимают.
// Так флоу прокликивается мышью, без набора текста. В продукт не входит.

export function fillOnClick(value: string, sample: string, set: (v: string) => void) {
  return {
    onFocus: () => {
      if (!value) set(sample)
    },
  }
}

/** Образцы для полей флоу Emily. Все данные выдуманные. */
export const SAMPLES = {
  code: "481263",
  ssn: "123456789",
  pepSelf: { position: "Member of the New York State Assembly", country: "United States", from: "Jan 2015", to: "Dec 2020" },
  pepFamily: {
    name: "Robert Ross",
    relationship: "Parent",
    position: "Ambassador",
    country: "United States",
    from: "Jun 2010",
    to: "May 2016",
  },
}
