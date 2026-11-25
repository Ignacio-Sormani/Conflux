// React 19 resets uncontrolled fields when a form action ends, even on error, so
// the action sends back what was typed and the form restores it with defaultValue.
export function getFormFields(
  formData: FormData,
  names: readonly string[]
): Record<string, string> {
  return Object.fromEntries(
    names.map((name) => {
      const value = formData.get(name);
      return [name, typeof value === "string" ? value : ""];
    })
  );
}
