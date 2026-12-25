// Backend list responses can be an error object or contain nulls.
export const asList = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);
