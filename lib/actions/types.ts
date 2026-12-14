export type ActionResponse = {
  success: boolean;
  message?: string;
  fields?: Record<string, string>;
  // The message of each invalid field, shown under that field.
  errors?: Record<string, string>;
};
